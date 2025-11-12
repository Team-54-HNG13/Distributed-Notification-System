import os
from typing import Final

JWT_SECRET: Final[str] = os.getenv("JWT_SECRET", "local_secret_key")
USER_SERVICE_URL: Final[str] = os.getenv("USER_SERVICE_URL", "http://user-service:3001")
TEMPLATE_SERVICE_URL: Final[str] = os.getenv("TEMPLATE_SERVICE_URL", "http://template-service:3004")
REDIS_URL: Final[str] = os.getenv("REDIS_URL", "redis://distsys_redis:6379")
RABBITMQ_URL: Final[str] = os.getenv("RABBITMQ_URL", "amqp://guest:guest@distsys_rabbitmq:5672/")
RABBITMQ_MGMT: Final[str] = os.getenv("RABBITMQ_MGMT", "http://distsys_rabbitmq:15672/api")
RABBITMQ_USER: Final[str] = os.getenv("RABBITMQ_USER", "guest")
RABBITMQ_PASS: Final[str] = os.getenv("RABBITMQ_PASS", "guest")

if not all([JWT_SECRET, USER_SERVICE_URL, TEMPLATE_SERVICE_URL, REDIS_URL, RABBITMQ_URL, RABBITMQ_MGMT, RABBITMQ_USER, RABBITMQ_PASS]):
    raise RuntimeError("Missing required env vars")