import json
from typing import Dict
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from ..config import USER_SERVICE_URL
from ..clients.redis import redis_client
from ..cache import local_pref_cache
from ..utils.circuit_breaker import user_service_breaker
from ..logger import logger
from fastapi import HTTPException

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=1, max=10),
    retry=retry_if_exception_type((httpx.NetworkError, httpx.TimeoutException)),
    reraise=True,
)
@user_service_breaker
async def fetch_user_preferences(user_id: str, access_token: str) -> Dict:
    """
    Fetch user preferences from User Service using the raw JWT token.
    """
    key = f"pref:{user_id}"

    # 1. Redis cache
    cached = redis_client.get(key)
    if cached:
        return json.loads(cached)

    # 2. Local in-memory cache
    if user_id in local_pref_cache:
        logger.info("local_cache_hit", user_id=user_id)
        return local_pref_cache[user_id]

    # 3. Call User Service with Bearer token
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }

    async with httpx.AsyncClient(timeout=5.0) as client:
        try:
            resp = await client.get(
                f"{USER_SERVICE_URL}/api/v1/user/{user_id}/preferences",
                headers=headers
            )

            if resp.status_code == 404:
                logger.info("user_not_found_defaulting", user_id=user_id)
                default_prefs = {"email": True, "push": True}
                redis_client.setex(key, 300, json.dumps(default_prefs))
                local_pref_cache[user_id] = default_prefs
                return default_prefs

            if resp.status_code == 401:
                logger.warning("unauthorized_user_service", user_id=user_id)
                raise HTTPException(status_code=401, detail="Invalid or expired token")

            resp.raise_for_status()
            data = resp.json()
            preferences = data.get("data", {}).get("preferences", {})

            # Cache for 5 minutes
            redis_client.setex(key, 300, json.dumps(preferences))
            local_pref_cache[user_id] = preferences

            return preferences

        except httpx.HTTPStatusError as e:
            if e.response.status_code == 401:
                raise HTTPException(status_code=401, detail="Invalid or expired token")
            if e.response.status_code >= 500:
                logger.error("user_service_down", status=e.response.status_code)
                raise
            logger.warning("user_service_error_fallback", status=e.response.status_code, user_id=user_id)
            return {"email": True, "push": True}

        except Exception as e:
            logger.warning("pref_fetch_failed", error=str(e), user_id=user_id)
            return {"email": True, "push": True}