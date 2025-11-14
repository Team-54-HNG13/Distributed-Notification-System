import aio_pika
from ..config import RABBITMQ_URL

async def get_rabbitmq_channel():
    connection = await aio_pika.connect_robust(RABBITMQ_URL)
    channel = await connection.channel()
    exchange = await channel.declare_exchange("notifications.direct", "direct", durable=True)

    dlx_args = {
        "x-dead-letter-exchange": "notifications.direct",
        "x-dead-letter-routing-key": "failed.queue",
        "x-max-priority": 3
    }

    await channel.declare_queue("email.queue", durable=True, arguments=dlx_args)
    await channel.declare_queue("push.queue", durable=True, arguments=dlx_args)
    await channel.declare_queue("failed.queue", durable=True)

    return channel, exchange