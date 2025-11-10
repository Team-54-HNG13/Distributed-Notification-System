from fastapi import FastAPI

app = FastAPI(
    title="API Gateway Service",
    description="Routes requests to Email/Push queues and tracks notification status",
    version="1.0.0"
)

@app.get("/health")
def health():
    return {"status": "ok"}

# Swagger UI is automatically available at:
# http://localhost:8000/docs
# ReDoc (alternate style): http://localhost:8000/redoc


app = FastAPI()


@app.get("/")
async def root():
    return {"message": "Hello World"}


@app.get("/hello/{name}")
async def say_hello(name: str):
    return {"message": f"Hello {name}"}
