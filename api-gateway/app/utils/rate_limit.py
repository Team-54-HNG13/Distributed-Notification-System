import time
from ..clients.redis import redis_client

RATE_LIMIT = 100
WINDOW = 60

def is_rate_limited(user_id: str) -> bool:
    key = f"rate:{user_id}"
    now = int(time.time())
    redis_client.zremrangebyscore(key, 0, now - WINDOW)
    count = redis_client.zcard(key)
    if count >= RATE_LIMIT:
        return True
    redis_client.zadd(key, {now: now})
    redis_client.expire(key, WINDOW)
    return False