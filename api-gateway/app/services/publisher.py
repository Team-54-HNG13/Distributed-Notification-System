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
    connection, channel, exchange = await get_rabbitmq_channel()
    routing_key = f"{message['notification_type']}.queue"

    msg = aio_pika.Message(
        body=json.dumps(message).encode(),
        delivery_mode=aio_pika.DeliveryMode.PERSISTENT,
        message_id=message['notification_id'],
        timestamp=datetime.utcnow(),
        priority=message['priority'],
        headers={"retry_count": 0, "correlation_id": message['request_id']}
    )

    try:
        result = await exchange.publish(
            msg,
            routing_key,
            mandatory=True,
            timeout=10
        )
        if not result:
            raise aio_pika.exceptions.AMQPError("Message not routed")

        logger.info("Message published", routing_key=routing_key, notification_id=message['notification_id'])
        metrics.publish_count += 1

    except Exception as e:
        logger.error("Publish failed", error=str(e), **message)
        raise
    finally:
        await channel.close()
        await connection.close()
