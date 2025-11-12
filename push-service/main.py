import asyncio
import json
import os
from datetime import datetime
from typing import Dict, Any, Optional

import aio_pika
import firebase_admin
from firebase_admin import messaging, credentials
import httpx
import structlog
from fastapi import FastAPI, Response
from prometheus_client import start_http_server, Counter, Histogram, Gauge
import pybreaker
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
import base64

# ==============================
# CONFIGURATION WITH DEFAULTS
# ==============================
RABBITMQ_URL = os.getenv("RABBITMQ_URL", "amqp://guest:guest@rabbitmq:5672/")
GATEWAY_URL = os.getenv("GATEWAY_URL", "http://api-gateway:8000")
USER_SERVICE_URL = os.getenv("USER_SERVICE_URL", "http://user-service:3001")
TEMPLATE_SERVICE_URL = os.getenv("TEMPLATE_SERVICE_URL", "http://template-service:3004")  # ← PORT 3004
FCM_CREDENTIALS_B64 = os.getenv("FCM_CREDENTIALS_B64")
FCM_CREDENTIALS_PATH = os.getenv("FCM_CREDENTIALS", "fcm-credentials.json")

# ==============================
# LOGGING
# ==============================
structlog.configure(processors=[structlog.processors.JSONRenderer()])
log = structlog.get_logger()

# ==============================
# METRICS
# ==============================
start_http_server(8001)  # Prometheus /metrics
PUSH_SENT = Counter("push_sent_total", "Push notifications sent", ["status"])
PUSH_LATENCY = Histogram("push_processing_seconds", "Time to process push message")
QUEUE_LENGTH = Gauge("push_queue_length", "Current length of push.queue")

# ==============================
# FCM INITIALIZATION
# ==============================
def init_fcm():
    if FCM_CREDENTIALS_B64:
        try:
            cred_dict = json.loads(base64.b64decode(FCM_CREDENTIALS_B64))
            cred = credentials.Certificate(cred_dict)
            log.info("fcm_credentials_loaded", source="base64")
        except Exception as e:
            raise RuntimeError(f"Invalid FCM_CREDENTIALS_B64: {e}")
    else:
        if not os.path.exists(FCM_CREDENTIALS_PATH):
            raise RuntimeError(f"FCM credentials file not found: {FCM_CREDENTIALS_PATH}")
        cred = credentials.Certificate(FCM_CREDENTIALS_PATH)
        log.info("fcm_credentials_loaded", source="file", path=FCM_CREDENTIALS_PATH)

    if not firebase_admin._apps:
        firebase_admin.initialize_app(cred)

init_fcm()

# ==============================
# CIRCUIT BREAKER
# ==============================
fcm_breaker = pybreaker.CircuitBreaker(fail_max=5, reset_timeout=60)

# ==============================
# FETCH PUSH TOKEN FROM USER SERVICE
# ==============================
async def get_push_token(user_id: str) -> str:
    async with httpx.AsyncClient(timeout=5.0) as client:
        try:
            resp = await client.get(f"{USER_SERVICE_URL}/api/v1/users/{user_id}")
            if resp.status_code == 404:
                raise ValueError("User not found")
            resp.raise_for_status()
            data = resp.json().get("data", {})
            token = data.get("push_token")
            if not token:
                raise ValueError("Push token not set")
            return token
        except Exception as e:
            log.error("token_fetch_failed", user_id=user_id, error=str(e))
            raise

# ==============================
# TEMPLATE RENDER — YOUR ENDPOINT
# ==============================
async def render_template(template_code: str, variables: Dict, lang: str = "en") -> Dict:
    async with httpx.AsyncClient(timeout=5.0) as client:
        try:
            # Handle both ID and path
            try:
                template_id = int(template_code)
                payload = {"template_id": template_id, "variables": variables}
            except ValueError:
                payload = {"content": template_code, "variables": variables}

            resp = await client.post(f"{TEMPLATE_SERVICE_URL}/templates/render", json=payload)
            resp.raise_for_status()
            data = resp.json()

            return {
                "title": data.get("title", "Notification"),
                "body": data.get("body", "You have a new message"),
                "image": data.get("image")
            }
        except Exception as e:
            log.error("template_render_failed", template_code=template_code, error=str(e))
            raise

# ==============================
# STATUS UPDATE TO GATEWAY
# ==============================
async def update_status(notification_id: str, status: str, error: Optional[str] = None):
    payload = {
        "notification_id": notification_id,
        "status": status,
        "timestamp": datetime.utcnow().isoformat(),
        "error": error
    }
    async with httpx.AsyncClient(timeout=5.0) as client:
        try:
            await client.post(f"{GATEWAY_URL}/api/v1/push/status/", json=payload)
            log.info("status_updated", notification_id=notification_id, status=status)
        except Exception as e:
            log.error("status_update_failed", notification_id=notification_id, error=str(e))

# ==============================
# FCM SEND WITH RETRY + CIRCUIT BREAKER
# ==============================
@fcm_breaker
@retry(
    stop=stop_after_attempt(4),
    wait=wait_exponential(multiplier=1, min=1, max=10),
    retry=retry_if_exception_type((messaging.UnregisteredError, messaging.SenderIdMismatchError)),
    reraise=True
)
async def send_fcm_push(token: str, title: str, body: str, data: Dict, image: Optional[str] = None):
    message = messaging.Message(
        token=token,
        notification=messaging.Notification(title=title, body=body, image=image),
        data={str(k): str(v) for k, v in data.items()}
    )
    with PUSH_LATENCY.time():
        return messaging.send(message)

# ==============================
# DLQ PUBLISH
# ==============================
async def publish_to_dlq(channel, message: aio_pika.IncomingMessage):
    await channel.default_exchange.publish(
        aio_pika.Message(
            body=message.body,
            headers={**message.headers, "retry_count": message.headers.get("retry_count", 0) + 1},
            correlation_id=message.correlation_id,
            timestamp=datetime.utcnow()
        ),
        routing_key="failed"
    )

# ==============================
# PROCESS MESSAGE
# ==============================
async def process_push_message(message: aio_pika.IncomingMessage):
    async with message.process(requeue=True):
        try:
            body = json.loads(message.body.decode())
            log.bind(correlation_id=body.get("request_id", "unknown"))

            notification_id = body["notification_id"]
            user_id = body["user_id"]
            template_code = body["template_code"]
            variables = body["variables"]

            # 1. FETCH PUSH TOKEN
            push_token = await get_push_token(user_id)

            # 2. RENDER TEMPLATE
            rendered = await render_template(template_code, variables)
            title = rendered["title"]
            body_text = rendered["body"]
            image = rendered.get("image")
            link = str(variables.get("link", ""))

            # 3. SEND FCM
            fcm_msg_id = await send_fcm_push(
                token=push_token,
                title=title,
                body=body_text,
                data={"link": link, "request_id": body["request_id"]},
                image=image
            )

            await update_status(notification_id, "delivered")
            PUSH_SENT.labels(status="delivered").inc()
            log.info("push_delivered", fcm_message_id=fcm_msg_id, notification_id=notification_id)

        except (messaging.UnregisteredError, messaging.SenderIdMismatchError):
            await update_status(notification_id, "failed", "Invalid or revoked device token")
            PUSH_SENT.labels(status="failed").inc()
            await message.ack()  # Don't retry invalid tokens
            log.warn("invalid_token", user_id=body.get("user_id"))

        except pybreaker.CircuitBreakerError:
            log.error("fcm_circuit_open")
            await asyncio.sleep(5)
            raise  # Requeue

        except Exception as e:
            await update_status(notification_id, "failed", str(e))
            PUSH_SENT.labels(status="failed").inc()
            retry_count = message.headers.get("retry_count", 0)
            if retry_count >= 3:
                await publish_to_dlq(message.channel, message)
                log.info("moved_to_dlq", notification_id=notification_id)
            else:
                log.warn("retrying", retry_count=retry_count + 1)
            raise  # Requeue

# ==============================
# RABBITMQ CONSUMER
# ==============================
async def consume_push():
    connection = await aio_pika.connect_robust(RABBITMQ_URL)
    async with connection:
        channel = await connection.channel()
        queue = await channel.declare_queue("push.queue", durable=True)

        async with queue.iterator() as queue_iter:
            async for msg in queue_iter:
                QUEUE_LENGTH.set(queue.declared_message_count)
                await process_push_message(msg)

# ==============================
# FASTAPI APP
# ==============================
app = FastAPI(title="Push Service", docs_url="/docs", description="Consumes messages from push.queue and sends mobile/web push notifications via Firebase Cloud Messaging (FCM) or Web Push.", version="1.0.0")

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "push"}

@app.get("/metrics")
async def metrics():
    from prometheus_client import generate_latest
    return Response(generate_latest(), media_type="text/plain")

@app.on_event("startup")
async def startup():
    asyncio.create_task(consume_push())
    log.info("push_service_started")

# ==============================
# GRACEFUL SHUTDOWN
# ==============================
import signal
def shutdown():
    log.info("shutdown_initiated")
    asyncio.get_event_loop().stop()

signal.signal(signal.SIGINT, lambda s, f: shutdown())
signal.signal(signal.SIGTERM, lambda s, f: shutdown())