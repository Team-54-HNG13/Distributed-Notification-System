import structlog
from datetime import datetime
from typing import List

structlog.configure(processors=[structlog.processors.JSONRenderer()])
logger = structlog.get_logger()

class Metrics:
    publish_count: int = 0
    error_count: int = 0
    start_time = datetime.utcnow()
    response_times: List[float] = []

metrics = Metrics()