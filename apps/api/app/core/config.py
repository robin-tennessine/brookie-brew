import sys
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./brookie-brew.db"
    DIRECT_URL: str = ""
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 8
    DEBUG: bool = True
    STRIPE_WEBHOOK_SECRET: str = ""

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()

if not settings.DEBUG and settings.SECRET_KEY == "change-me-in-production":
    print("FATAL: SECRET_KEY must be set in production. Set DEBUG=false only after setting a real SECRET_KEY.", file=sys.stderr)
    sys.exit(1)
