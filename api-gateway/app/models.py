from datetime import datetime
from enum import Enum
from typing import Optional, Dict, Any
from pydantic import BaseModel, Field, validator
import uuid
from redis import Redis
from .config import REDIS_URL

redis_client = Redis.from_url(REDIS_URL)

class UserRegisterRequest(BaseModel):
    name: str
    email: str
    push_token: list[str]
    preferences: dict[str, bool]
    password: str

class UserLoginRequest(BaseModel):
    email: str
    password: str

class NotificationType(str, Enum):
    email = "email"
    push = "push"
    whatsapp = "whatsapp"

class NotificationStatus(str, Enum):
    pending = "pending"
    delivered = "delivered"
    failed = "failed"

class PaginationMeta(BaseModel):
    total: int
    limit: int
    page: int
    total_pages: int
    has_next: bool
    has_previous: bool

class NotificationRequest(BaseModel):
    notification_type: NotificationType
    user_id: uuid.UUID
    template_code: str = Field(..., min_length=1)
    variables: Dict[str, Any]
    request_id: str = Field(..., min_length=1)
    priority: int = Field(..., ge=0, le=2)
    metadata: Optional[Dict[str, Any]] = None

    @validator("request_id")
    def prevent_duplicates(cls, v):
        if redis_client.exists(f"idempotency:{v}"):
            raise HTTPException(status_code=409, detail="Duplicate request_id")
        return v

class StatusUpdate(BaseModel):
    notification_id: str
    status: NotificationStatus
    timestamp: Optional[datetime] = None
    error: Optional[str] = None

class NotificationResponse(BaseModel):
    success: bool
    data: Optional[Dict] = None
    error: Optional[str] = None
    message: str
    meta: Optional[PaginationMeta] = None