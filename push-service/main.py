from fastapi import FastAPI

app = FastAPI(
    title="Push Service",
    description="Consumes messages from push.queue and sends mobile/web push notifications via Firebase Cloud Messaging (FCM) or Web Push.",
    version="1.0.0"
)

@app.get("/health")
def health():
    return {"status": "ok"}

# Swagger UI is automatically available at:
# http://localhost:8000/docs
# ReDoc (alternate style): http://localhost:8000/redoc

@app.get("/")
async def root():
    return {"message": "Hello World"}


@app.get("/hello/{name}")
async def say_hello(name: str):
    return {"message": f"Hello {name}"}
