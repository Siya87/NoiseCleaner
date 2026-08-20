import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_ENV: str = "development"
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    MAX_FILE_SIZE_MB: int = 500
    OUTPUT_RETENTION_HOURS: int = 2
    REDIS_URL: str = "redis://localhost:6379/0"
    FFMPEG_PATH: str = "ffmpeg"
    FFPROBE_PATH: str = "ffprobe"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://localhost:4173,http://localhost:4173"
    PROCESSING_TIMEOUT_SECONDS: int = 1800
    AUDIO_BITRATE: str = "192k"

    # Directory Paths
    BASE_DIR: str = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    UPLOADS_DIR: str = os.getenv("UPLOADS_DIR", os.path.join(BASE_DIR, "uploads"))
    PROCESSING_DIR: str = os.getenv("PROCESSING_DIR", os.path.join(BASE_DIR, "processing"))
    OUTPUTS_DIR: str = os.getenv("OUTPUTS_DIR", os.path.join(BASE_DIR, "outputs"))
    TEMP_DIR: str = os.getenv("TEMP_DIR", os.path.join(BASE_DIR, "temp"))

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()

# Ensure directories exist
for directory in [settings.UPLOADS_DIR, settings.PROCESSING_DIR, settings.OUTPUTS_DIR, settings.TEMP_DIR]:
    os.makedirs(directory, exist_ok=True)
