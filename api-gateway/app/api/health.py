import httpx
from datetime import datetime
from fastapi import APIRouter
from ..config import RABBITMQ_MGMT, RABBITMQ_USER, RABBITMQ_PASS
from ..logger import metrics

router = APIRouter()

async def get_queue_stats():
    stats = {}
    try:
        async with httpx.AsyncClient(auth=(RABBITMQ_USER, RABBITMQ_PASS), timeout=5.0) as client:
            queues = ["email.queue", "push.queue", "failed.queue"]
            for q in queues:
                try:
                    resp = await client.get(f"{RABBITMQ_MGMT}/queues/%2F/{q}")
                    data = resp.json()
                    msg_stats = data.get("message_stats", {})
                    stats[q] = {
                        "queue_length": data.get("messages", 0),
                        "messages_ready": data.get("messages_ready", 0),
                        "consumers": data.get("consumers", 0),
                        "publish_rate": msg_stats.get("publish_details", {}).get("rate", 0),
                        "ack_rate": msg_stats.get("ack_details", {}).get("rate", 0),
                        "lag": data.get("messages", 0) - data.get("messages_ready", 0)
                    }
                except Exception as e:
                    stats[q] = {"error": str(e)}
    except Exception:
        stats["global"] = {"error": "RabbitMQ management unavailable"}
    return stats

@router.get("/health")
async def health():
    return {"status": "healthy", "uptime": (datetime.utcnow() - metrics.start_time).total_seconds()}

@router.get("/metrics")
async def metrics_endpoint():
    queue_stats = await get_queue_stats()
    avg_response_time = sum(metrics.response_times) / len(metrics.response_times) if metrics.response_times else 0
    return {
        "publish_count": metrics.publish_count,
        "error_count": metrics.error_count,
        "error_rate": metrics.error_count / max(metrics.publish_count, 1),
        "avg_response_time_ms": round(avg_response_time, 2),
        "queue_stats": queue_stats,
        "uptime_seconds": (datetime.utcnow() - metrics.start_time).total_seconds()
    }