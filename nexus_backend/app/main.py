# app/main.py
from fastapi import FastAPI
from app.middleware.rate_limit import RateLimitMiddleware
from app.core.config import settings

app = FastAPI(title=settings.PROJECT_NAME)

# Register our Modular Middleware
app.add_middleware(RateLimitMiddleware)

@app.get("/")
async def root():
    return {"status": "online", "message": "Welcome to the Nexus API"}

@app.get("/api/ping")
async def ping():
    return {"message": "pong"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)