import uuid
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pybreaker import CircuitBreakerError
from ...models import (
    UserRegisterRequest, UserLoginRequest, NotificationRequest, NotificationResponse, NotificationStatus,
    PaginationMeta, StatusUpdate
)
from ...security import get_current_user
from ...services.user import fetch_user_preferences
from ...services.template import validate_template_exists
from ...services.publisher import publish_notification
from ...services.status import save_status
from ...utils.rate_limit import is_rate_limited
from ...clients.redis import redis_client
from ...logger import logger, metrics
import json

router = APIRouter(prefix="/api/v1")

@router.post("/notifications/register")
async def register_user(request: UserRegisterRequest):
    async with httpx.AsyncClient(timeout=5.0) as client:
        try:
            resp = await client.post(
                f"{USER_SERVICE_URL}/api/v1/user/register",
                json=request.dict()
            )
            resp.raise_for_status()
            return resp.json()
        except httpx.HTTPStatusError as e:
            raise HTTPException(
                status_code=e.response.status_code,
                detail=e.response.json().get("message", "Registration failed")
            )
        except Exception as e:
            logger.error("register_failed", error=str(e))
            raise HTTPException(500, "Internal server error")

@router.post("/notifications/login")
async def login_user(request: UserLoginRequest):
    async with httpx.AsyncClient(timeout=5.0) as client:
        try:
            resp = await client.post(
                f"{USER_SERVICE_URL}/api/v1/user/login",
                json=request.dict()
            )
            resp.raise_for_status()
            return resp.json()
        except httpx.HTTPStatusError as e:
            raise HTTPException(
                status_code=e.response.status_code,
                detail=e.response.json().get("message", "Login failed")
            )
        except Exception as e:
            logger.error("login_failed", error=str(e))
            raise HTTPException(500, "Internal server error")

@router.post("/notifications/", response_model=NotificationResponse)
async def send_notification(
    request: NotificationRequest,
    current_user: str = Depends(get_current_user),
    authorization: str = Header(None)
):
    if str(request.user_id) != current_user:
        raise HTTPException(status_code=403, detail="Unauthorized")

    # Extract raw token
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    
    access_token = authorization.split("Bearer ")[1]

    redis_client.setex(f"idempotency:{request.request_id}", 86400, "1")
    if is_rate_limited(str(request.user_id)):
        return NotificationResponse(success=False, message="Rate limit exceeded", error="rate_limited")

    # Template
    try:
        await validate_template_exists(request.template_code)
    except CircuitBreakerError:
        raise HTTPException(503, "Template service unavailable")
    except HTTPException:
        raise

    # Preferences
    try:
        prefs = await fetch_user_preferences(str(request.user_id), access_token)
    except CircuitBreakerError:
        raise HTTPException(503, "User service unavailable")
    except HTTPException as e:
        if e.status_code == 401:
            raise HTTPException(status_code=401, detail="Token expired or invalid")
        raise
    except Exception:
        prefs = {"email": True, "push": True}

    if request.notification_type == "email" and not prefs.get("email", False):
        return NotificationResponse(success=False, message="Email disabled", error="preference_disabled")
    if request.notification_type == "push" and not prefs.get("push", False):
        return NotificationResponse(success=False, message="Push disabled", error="preference_disabled")

    notif_id = str(uuid.uuid4())
    message = {
        "notification_id": notif_id,
        "notification_type": request.notification_type,
        "user_id": str(request.user_id),
        "template_code": request.template_code,
        "variables": request.variables,
        "request_id": request.request_id,
        "priority": request.priority,
        "metadata": request.metadata or {},
        "timestamp": datetime.utcnow().isoformat()
    }

    try:
        await publish_notification(message)
        await save_status(notif_id, "pending", user_id=str(request.user_id))
        return NotificationResponse(success=True, data={"notification_id": notif_id}, message="Notification queued")
    except Exception as e:
        metrics.error_count += 1
        logger.error("publish_failed", error=str(e), **message)
        raise HTTPException(500, "Failed to queue notification")

@router.post("/email/status/")
async def email_status(update: StatusUpdate):
    raw = redis_client.get(f"status:{update.notification_id}")
    user_id = json.loads(raw).get("user_id", "unknown") if raw else "unknown"
    await save_status(update.notification_id, update.status, user_id=user_id, error=update.error)
    return {"success": True}

@router.post("/push/status/")
async def push_status(update: StatusUpdate):
    raw = redis_client.get(f"status:{update.notification_id}")
    user_id = json.loads(raw).get("user_id", "unknown") if raw else "unknown"
    await save_status(update.notification_id, update.status, user_id=user_id, error=update.error)
    return {"success": True}

@router.get("/notifications/{notification_id}", response_model=NotificationResponse)
async def get_notification_status(notification_id: str):
    raw = redis_client.get(f"status:{notification_id}")
    if not raw:
        raise HTTPException(404, "Notification not found")
    return NotificationResponse(success=True, data=json.loads(raw), message="Status retrieved")

@router.get("/notifications/", response_model=NotificationResponse)
async def list_notifications(
    user_id: Optional[uuid.UUID] = Query(None),
    current_user: str = Depends(get_current_user),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100)
):
    pattern = "status:*"
    keys = redis_client.keys(pattern)
    total = len(keys)
    total_pages = (total + limit - 1) // limit
    start = (page - 1) * limit
    end = start + limit

    notifications = []
    for key in keys[start:end]:
        raw = redis_client.get(key)
        if raw:
            data = json.loads(raw)
            if not user_id or data.get("user_id") == str(user_id):
                notifications.append(data)

    meta = PaginationMeta(
        total=total, limit=limit, page=page, total_pages=total_pages,
        has_next=page < total_pages, has_previous=page > 1
    )

    return NotificationResponse(
        success=True,
        data={"notifications": notifications},
        message="Retrieved",
        meta=meta
    )