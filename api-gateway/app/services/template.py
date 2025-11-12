import httpx
from fastapi import HTTPException
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from ..config import TEMPLATE_SERVICE_URL
from ..cache import template_exists_cache
from ..utils.circuit_breaker import template_service_breaker
from ..logger import logger

@retry(
    stop=stop_after_attempt(2),
    wait=wait_exponential(multiplier=1, min=1, max=5),
    retry=retry_if_exception_type((httpx.NetworkError, httpx.TimeoutException)),
    reraise=True,
)
@template_service_breaker
async def validate_template_exists(template_code: str) -> None:
    if template_code in template_exists_cache:
        return

    async with httpx.AsyncClient(timeout=3.0) as client:
        try:
            resp = await client.get(f"{TEMPLATE_SERVICE_URL}/templates/{template_code}")
            if resp.status_code == 404:
                raise HTTPException(400, f"Template '{template_code}' not found")
            resp.raise_for_status()
            template_exists_cache[template_code] = True
        except httpx.HTTPStatusError as e:
            if e.response.status_code == 404:
                raise
            if e.response.status_code >= 500:
                logger.error("template_service_down", status=e.response.status_code, template_code=template_code)
                raise HTTPException(503, "Template service unavailable")
            raise HTTPException(502, "Template service error")
        except Exception as e:
            logger.error("template_fetch_failed", error=str(e), template_code=template_code)
            raise HTTPException(502, "Failed to validate template")