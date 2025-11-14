import json
from datetime import datetime
import aio_pika
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from ..clients.rabbitmq import get_rabbitmq_channel
from ..logger import logger, metrics

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=1, max=10),
    retry=retry_if_exception_type(aio_pika.exceptions.AMQPError),
    reraise=True,
)
async def publish_notification(message: dict):
    channel, exchange = await get_rabbitmq_channel()
    routing_key = f"{message['notification_type']}.queue"

    msg = aio_pika.Message(
        body=json.dumps(message).encode(),
        delivery_mode=aio_pika.DeliveryMode.PERSISTENT,
        message_id=message['notification_id'],
        timestamp=datetime.utcnow(),
        priority=message['priority'],
        headers={"retry_count": 0, "correlation_id": message['request_id']}
    )
    await exchange.publish(msg, routing_key)
    await channel.close()
    metrics.publish_count += 1
#    logger.info("published", routing_key=routing_key, priority=message['priority'], **message)