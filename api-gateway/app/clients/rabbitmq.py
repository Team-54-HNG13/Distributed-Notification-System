import aio_pika
from ..config import RABBITMQ_URL
from ..logger import logger

async def get_rabbitmq_channel():
    logger.info("Connecting to RabbitMQ", url=RABBITMQ_URL)
    connection = await aio_pika.connect_robust(RABBITMQ_URL)
    channel = await connection.channel(publisher_confirms=True)
    exchange = await channel.declare_exchange("notifications.direct", "direct", durable=True)

    dlx_args = {
        "x-dead-letter-exchange": "notifications.direct",
        "x-dead-letter-routing-key": "failed.queue",
        "x-max-priority": 3
    }

    # Declare queues
    await channel.declare_queue("email.queue", durable=True, arguments=dlx_args)
    await channel.declare_queue("push.queue", durable=True, arguments=dlx_args)
    await channel.declare_queue("failed.queue", durable=True)

    # CRITICAL: BIND QUEUES
    await channel.queue_bind("email.queue", "notifications.direct", "email.queue")
    await channel.queue_bind("push.queue", "notifications.direct", "push.queue")
    await channel.queue_bind("failed.queue", "notifications.direct", "failed.queue")

    logger.info("RabbitMQ channel ready")
    return connection, channel, exchange