from pydantic import BaseModel, Field
from typing import Optional, Dict, Any

class UploadResponse(BaseModel):
    job_id: str
    status: str
    filename: str
    file_size_bytes: int
    duration_seconds: Optional[float] = None
    has_audio: bool
    has_video: bool = True
    media_type: str = "video"
    audio_codec: Optional[str] = None
    message: Optional[str] = None

class ProcessRequest(BaseModel):
    mode: str = Field(default="balanced", description="Processing mode: light, balanced, strong")

class ProcessResponse(BaseModel):
    job_id: str
    status: str
    mode: str
    message: str

class StatusResponse(BaseModel):
    job_id: str
    status: str  # uploaded, processing, completed, failed, cancelled
    stage: str   # stage key e.g. "noise_reduction"
    stage_description: str
    progress: int  # 0 to 100
    media_type: Optional[str] = "video"
    has_video: Optional[bool] = True
    error: Optional[str] = None
    filename: Optional[str] = None
    cleaned_filename: Optional[str] = None

class CancelResponse(BaseModel):
    job_id: str
    status: str
    message: str

class HealthResponse(BaseModel):
    status: str
    ffmpeg_available: bool
    ffprobe_available: bool
    version: str = "1.0.0"
