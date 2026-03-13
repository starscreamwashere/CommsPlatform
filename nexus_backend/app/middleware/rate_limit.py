# app/middleware/rate_limit.py
import time
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from app.core.redis_client import redis_client
from app.core.config import settings
import json

class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host
        key = f"rate_limit:{client_ip}"
        
        # 1. Get current count
        current_count = redis_client.get(key)
        
        # 2. Check if limit exceeded
        if current_count and int(current_count) >= settings.RATE_LIMIT_MAX_REQUESTS:
            ttl = redis_client.ttl(key)
            return Response(
                content=json.dumps({"error": "Rate limit exceeded", "retry_after": f"{ttl}s"}),
                status_code=429,
                media_type="application/json"
            )

        # 3. Increment and set expiry if new window
        pipe = redis_client.pipeline()
        pipe.incr(key)
        if not current_count:
            pipe.expire(key, settings.RATE_LIMIT_WINDOW)
        
        # Get the new count to send back in headers
        results = pipe.execute()
        new_count = results[0]
        
        # 4. Proceed with request
        response = await call_next(request)
        
        # 5. Add Professional Headers (Good for UX/DX)
        response.headers["X-RateLimit-Limit"] = str(settings.RATE_LIMIT_MAX_REQUESTS)
        response.headers["X-RateLimit-Remaining"] = str(max(0, settings.RATE_LIMIT_MAX_REQUESTS - new_count))
        response.headers["X-RateLimit-Reset"] = str(redis_client.ttl(key))
        
        return response