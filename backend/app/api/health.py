from fastapi import APIRouter
from app.schemas.job import HealthResponse
from app.services.ffmpeg_service import ffmpeg_service

router = APIRouter()

@router.get("/health", response_model=HealthResponse)
async def health_check():
    ffmpeg_ok, ffprobe_ok = ffmpeg_service.check_ffmpeg_available()
    status = "ok" if (ffmpeg_ok and ffprobe_ok) else "degraded"
    return HealthResponse(
        status=status,
        ffmpeg_available=ffmpeg_ok,
        ffprobe_available=ffprobe_ok,
        version="1.0.0"
    )
