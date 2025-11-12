import json
from typing import Dict
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from ..config import USER_SERVICE_URL
from ..clients.redis import redis_client
from ..cache import local_pref_cache
from ..utils.circuit_breaker import user_service_breaker
from ..logger import logger

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=1, max=10),
    retry=retry_if_exception_type((httpx.NetworkError, httpx.TimeoutException)),
    reraise=True,
)
@user_service_breaker
async def fetch_user_preferences(user_id: str) -> Dict:
    key = f"pref:{user_id}"

    # 1. Redis
    cached = redis_client.get(key)
    if cached:
        return json.loads(cached)

    # 2. Local cache
    if user_id in local_pref_cache:
        logger.info("using_local_cache_hit", user_id=user_id)
        return local_pref_cache[user_id]

    # 3. User Service
    async with httpx.AsyncClient(timeout=5.0) as client:
        try:
            resp = await client.get(f"{USER_SERVICE_URL}/api/v1/users/preferences/{user_id}")
            if resp.status_code == 404:
                logger.info("user_not_found_defaulting", user_id=user_id)
                return {"email": True, "push": True}
            resp.raise_for_status()
            data = resp.json()
            preferences = data.get("data", {}).get("preferences", {})

            redis_client.setex(key, 300, json.dumps(preferences))
            local_pref_cache[user_id] = preferences
            return preferences

        except httpx.HTTPStatusError as e:
            if e.response.status_code >= 500:
                logger.error("user_service_down", status=e.response.status_code, user_id=user_id)
                raise
            return {"email": True, "push": True}

        except Exception as e:
            logger.warning("pref_fetch_failed_using_default", user_id=user_id, error=str(e))
            return {"email": True, "push": True}