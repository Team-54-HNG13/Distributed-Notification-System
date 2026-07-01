"""
Internal dispatch router.
Accepts payloads from the agent API in the existing format and publishes
to the appropriate RabbitMQ queue(s).

Auth: X-Service-Key header (set DISPATCH_SERVICE_KEY env var).
All endpoints: POST /notification/dispatch/{template_code}
"""
import uuid
import os
from fastapi import APIRouter, HTTPException, Header, Request
from ...services.publisher import publish_notification
from ...logger import logger

router = APIRouter(prefix="/notification")

SERVICE_KEY = os.getenv("DISPATCH_SERVICE_KEY", "")

# Maps each template code to which channels it fires on.
# "email" = email.queue (requires `email` in payload)
# "whatsapp" = whatsapp.queue (requires `phone_number` in payload)
CHANNEL_MAP: dict[str, list[str]] = {
    "email-otp":                ["email"],
    "sms-otp":                  [],          # handled by Core notification service
    "whatsapp-otp":             ["whatsapp"],
    "agent-welcome":            ["email"],
    "kyc-approved":             ["email"],
    "kyc-rejected":             ["email"],
    "lead-reminder":            ["email"],
    "trial-expiring":           ["email"],
    "payment-received":         ["email"],
    "commission-earned":        ["email"],
    "ticket-created":           ["email"],
    "ticket-reply":             ["email"],
    "quiz-passed":              ["email"],
    "appointment-confirmation": ["email", "whatsapp"],
    "appointment-request":      ["whatsapp"],
    "appointment-cancelled":    ["whatsapp"],
    "appointment-reminder":     ["whatsapp"],
}


def _auth(x_service_key: str | None):
    if SERVICE_KEY and x_service_key != SERVICE_KEY:
        raise HTTPException(status_code=401, detail="Invalid service key")


@router.post("/dispatch/{template_code}")
async def dispatch(
    template_code: str,
    request: Request,
    x_service_key: str | None = Header(default=None),
):
    _auth(x_service_key)

    channels = CHANNEL_MAP.get(template_code)
    if channels is None:
        raise HTTPException(status_code=404, detail=f"Unknown template code: {template_code}")

    payload: dict = await request.json()
    request_id = str(uuid.uuid4())

    queued = []

    for channel in channels:
        if channel == "email" and not payload.get("email"):
            logger.warning("dispatch_skipped_no_email", template_code=template_code)
            continue

        if channel == "whatsapp" and not payload.get("phone_number"):
            logger.warning("dispatch_skipped_no_phone", template_code=template_code)
            continue

        message = {
            "notification_id":  str(uuid.uuid4()),
            "notification_type": channel,
            "user_id":          payload.get("user_id", str(uuid.uuid4())),
            "template_code":    template_code,
            "variables":        payload,
            "request_id":       request_id,
            "priority":         1,
            "metadata":         {"source": "agent-api"},
        }

        await publish_notification(message)
        queued.append(channel)
        logger.info("dispatch_queued", template_code=template_code, channel=channel)

    return {"success": True, "message": f"Queued via {queued}" if queued else "No channels matched"}
