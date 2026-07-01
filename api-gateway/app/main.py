from fastapi import FastAPI, Request
from datetime import datetime
from .logger import logger, metrics
from .api.v1.notifications import router as notifications_router
from .api.v1.dispatch import router as dispatch_router
from .api.health import router as health_router

app = FastAPI(title="Distributed Notification System API Gateway Service")

app.include_router(notifications_router, tags=["notifications"])
app.include_router(dispatch_router, tags=["dispatch"])
app.include_router(health_router, tags=["monitoring"])

@app.middleware("http")
async def logging_middleware(request: Request, call_next):
    start = datetime.utcnow()
    response = await call_next(request)
    duration = (datetime.utcnow() - start).total_seconds() * 1000
    metrics.response_times.append(duration)
    if len(metrics.response_times) > 1000:
        metrics.response_times = metrics.response_times[-1000:]
    logger.info(
        "request",
        method=request.method,
        path=request.url.path,
        status=response.status_code,
        duration_ms=duration
    )
    return response