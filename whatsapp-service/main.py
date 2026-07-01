"""
WhatsApp Service — consumes from whatsapp.queue and sends messages via BotSailor.

Required env vars:
  RABBITMQ_URL           — amqp://user:pass@host:5672/
  BOTSAILOR_API_KEY      — BotSailor API key
  BOTSAILOR_SENDER_NO    — WhatsApp sender number registered on BotSailor
  GATEWAY_URL            — http://api-gateway:8000 (for status updates)

WhatsApp template IDs (set once Providence creates them on BotSailor):
  BOTSAILOR_TPL_APPOINTMENT_REQUEST      — template name on BotSailor
  BOTSAILOR_TPL_APPOINTMENT_CONFIRMATION — template name on BotSailor
  BOTSAILOR_TPL_APPOINTMENT_CANCELLED    — template name on BotSailor
  BOTSAILOR_TPL_APPOINTMENT_REMINDER     — template name on BotSailor
  BOTSAILOR_TPL_WHATSAPP_OTP             — template name on BotSailor
"""
import asyncio
import json
import os
from datetime import datetime
from typing import Optional
import aio_pika
import httpx
import structlog

# ──────────────────────────────────────────────────────────────────────────────
# Config
# ──────────────────────────────────────────────────────────────────────────────
RABBITMQ_URL     = os.getenv("RABBITMQ_URL", "amqp://guest:guest@rabbitmq:5672/")
GATEWAY_URL      = os.getenv("GATEWAY_URL", "http://api-gateway:8000")
BOTSAILOR_API_KEY    = os.getenv("BOTSAILOR_API_KEY", "")
BOTSAILOR_SENDER_NO  = os.getenv("BOTSAILOR_SENDER_NO", "")
BOTSAILOR_BASE_URL   = "https://app.botsailor.com/api/whatsapp-business"

# BotSailor template names (fill these in once Providence creates them)
TEMPLATE_NAMES = {
    "appointment-request":      os.getenv("BOTSAILOR_TPL_APPOINTMENT_REQUEST", ""),
    "appointment-confirmation": os.getenv("BOTSAILOR_TPL_APPOINTMENT_CONFIRMATION", ""),
    "appointment-cancelled":    os.getenv("BOTSAILOR_TPL_APPOINTMENT_CANCELLED", ""),
    "appointment-reminder":     os.getenv("BOTSAILOR_TPL_APPOINTMENT_REMINDER", ""),
    "whatsapp-otp":             os.getenv("BOTSAILOR_TPL_WHATSAPP_OTP", ""),
}

# Variable builders — maps each template_code to a function that extracts
# the ordered body variables the BotSailor template expects.
VARIABLE_BUILDERS = {
    "appointment-request": lambda v: [
        v.get("agent_name", ""),
        v.get("prospect_name", ""),
        v.get("appointment_type", ""),
        v.get("appointment_date", ""),
        v.get("appointment_time", ""),
    ],
    "appointment-confirmation": lambda v: [
        v.get("prospect_name", ""),
        v.get("agent_name", ""),
        v.get("appointment_type", ""),
        v.get("appointment_date", ""),
        v.get("appointment_time", ""),
        v.get("meet_link", ""),
    ],
    "appointment-cancelled": lambda v: [
        v.get("prospect_name", ""),
        v.get("agent_name", ""),
        v.get("appointment_type", ""),
    ],
    "appointment-reminder": lambda v: [
        v.get("prospect_name", ""),
        v.get("agent_name", ""),
        v.get("appointment_type", ""),
        v.get("appointment_date", ""),
        v.get("appointment_time", ""),
        v.get("meet_link", ""),
    ],
    "whatsapp-otp": lambda v: [
        v.get("otp", ""),
    ],
}

structlog.configure(processors=[structlog.processors.JSONRenderer()])
log = structlog.get_logger()

# ──────────────────────────────────────────────────────────────────────────────
# BotSailor
# ──────────────────────────────────────────────────────────────────────────────
async def send_whatsapp(phone: str, template_code: str, variables: dict) -> bool:
    template_name = TEMPLATE_NAMES.get(template_code)
    if not template_name:
        log.warning("whatsapp_no_template_name", template_code=template_code)
        return False

    if not BOTSAILOR_API_KEY or not BOTSAILOR_SENDER_NO:
        log.warning("whatsapp_no_credentials", template_code=template_code)
        return False

    body_vars = VARIABLE_BUILDERS.get(template_code, lambda _: [])(variables)

    payload = {
        "phone":           phone,
        "whatsapp_no":     BOTSAILOR_SENDER_NO,
        "template_name":   template_name,
        "header_variables": [],
        "body_variables":  body_vars,
    }

    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.post(
            f"{BOTSAILOR_BASE_URL}/template_message/send",
            json=payload,
            headers={
                "Authorization": f"Bearer {BOTSAILOR_API_KEY}",
                "Content-Type":  "application/json",
            },
        )
        if resp.status_code in (200, 201):
            log.info("whatsapp_sent", phone=phone, template_code=template_code)
            return True
        else:
            log.error("whatsapp_failed", phone=phone, template_code=template_code,
                      status=resp.status_code, body=resp.text)
            return False


# ──────────────────────────────────────────────────────────────────────────────
# Status update
# ──────────────────────────────────────────────────────────────────────────────
async def update_status(notification_id: str, status: str, error: Optional[str] = None):
    payload = {
        "notification_id": notification_id,
        "status": status,
        "timestamp": datetime.utcnow().isoformat(),
        "error": error,
    }
    async with httpx.AsyncClient(timeout=5.0) as client:
        try:
            await client.post(f"{GATEWAY_URL}/api/v1/push/status/", json=payload)
        except Exception as e:
            log.error("status_update_failed", notification_id=notification_id, error=str(e))


# ──────────────────────────────────────────────────────────────────────────────
# Message processor
# ──────────────────────────────────────────────────────────────────────────────
async def process_message(message: aio_pika.IncomingMessage):
    async with message.process(requeue=True):
        body = json.loads(message.body.decode())
        notification_id = body.get("notification_id", "unknown")
        template_code   = body.get("template_code", "")
        variables       = body.get("variables", {})
        phone           = variables.get("phone_number", "")

        if not phone:
            log.warning("whatsapp_no_phone", notification_id=notification_id)
            await message.ack()
            return

        try:
            success = await send_whatsapp(phone, template_code, variables)
            if success:
                await update_status(notification_id, "delivered")
            else:
                await update_status(notification_id, "failed", "BotSailor delivery failed")
        except Exception as e:
            log.error("whatsapp_error", notification_id=notification_id, error=str(e))
            await update_status(notification_id, "failed", str(e))
            raise


# ──────────────────────────────────────────────────────────────────────────────
# Consumer
# ──────────────────────────────────────────────────────────────────────────────
async def consume():
    connection = await aio_pika.connect_robust(RABBITMQ_URL)
    async with connection:
        channel = await connection.channel()
        queue = await channel.declare_queue("whatsapp.queue", durable=True)
        log.info("whatsapp_service_started", queue="whatsapp.queue")
        async with queue.iterator() as queue_iter:
            async for msg in queue_iter:
                await process_message(msg)


from fastapi import FastAPI
app = FastAPI(title="WhatsApp Service")

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "whatsapp"}

@app.on_event("startup")
async def startup():
    asyncio.create_task(consume())

import signal
def shutdown():
    asyncio.get_event_loop().stop()

signal.signal(signal.SIGINT, lambda s, f: shutdown())
signal.signal(signal.SIGTERM, lambda s, f: shutdown())
