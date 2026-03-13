# app/core/config.py
class Settings:
    PROJECT_NAME: str = "Nexus Scalable Backend"
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    #These are constants. We use capital letters by convention to show they shouldn't change while the app is running.
    
    # Rate Limit Settings
    RATE_LIMIT_MAX_REQUESTS: int = 5
    RATE_LIMIT_WINDOW: int = 60  # seconds

settings = Settings()
#We create one "instance" (an object) of this class. Now, any other file can just import settings and access the values easily.