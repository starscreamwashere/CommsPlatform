# app/core/redis_client.py
import redis
from app.core.config import settings

# decode_responses=True allows us to get strings back instead of bytes
redis_client = redis.Redis(
    host=settings.REDIS_HOST, 
    port=settings.REDIS_PORT, 
    decode_responses=True
    #Crucial. By default, Redis returns data in "bytes" (looks like b'5'). Setting this to True tells Python to automatically turn it into a regular string ('5'), which is much easier to work with.
)