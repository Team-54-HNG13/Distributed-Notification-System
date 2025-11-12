import json
from datetime import datetime
from ..clients.redis import redis_client
from ..logger import logger

async def save_status(notification_id: str, status: str, user_id: str, error: str = None):
    data = {
        "notification_id": notification_id,
        "user_id": user_id,
        "status": status,
        "timestamp": datetime.utcnow().isoformat(),
        "error": error
    }
    redis_client.setex(f"status:{notification_id}", 86400, json.dumps(data))
    logger.info("status_update", **data)