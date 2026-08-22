import os
from fastapi import APIRouter, UploadFile, File, HTTPException, status
from app.config import settings
from app.utils.logger import logger
from app.utils.file_utils import generate_job_id, sanitize_filename, validate_supported_extension, get_job_paths, get_media_type
from app.schemas.job import UploadResponse
from app.services.ffmpeg_service import ffmpeg_service
from app.services.job_service import job_service

router = APIRouter()

@router.post("/upload", response_model=UploadResponse)
async def upload_video(file: UploadFile = File(...)):
    original_filename = sanitize_filename(file.filename or "media_file")
    
    # 1. Extension validation
    if not validate_supported_extension(original_filename):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a supported file format (.mp4, .mov, .wav, or .mp3)."
        )

    # 2. Content-type validation hint
    if file.content_type and not (
        file.content_type.startswith("video/") or 
        file.content_type.startswith("audio/") or 
        file.content_type == "application/octet-stream"
    ):
        logger.warning(f"Unexpected content type {file.content_type} for file {original_filename}")

    # 3. Create unique Job ID & Directories
    job_id = generate_job_id()
    job = job_service.create_job(job_id, original_filename)
    paths = get_job_paths(job_id)
    ext = os.path.splitext(original_filename)[1].lower()
    input_path = os.path.join(paths["upload_dir"], f"original{ext}")

    # 4. Stream upload file to disk and validate size limit
    max_bytes = settings.MAX_FILE_SIZE_MB * 1024 * 1024
    bytes_written = 0

    try:
        with open(input_path, "wb") as out_file:
            while chunk := await file.read(1024 * 1024):  # 1MB chunks
                bytes_written += len(chunk)
                if bytes_written > max_bytes:
                    out_file.close()
                    job_service.cleanup_job_files(job_id)
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail=f"This file is larger than the allowed size ({settings.MAX_FILE_SIZE_MB}MB)."
                    )
                out_file.write(chunk)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error saving uploaded file for job {job_id}: {e}")
        job_service.cleanup_job_files(job_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save uploaded file."
        )

    job.file_size_bytes = bytes_written

    # 5. Probe media file using FFprobe
    try:
        info = ffmpeg_service.probe_file(input_path)
        job.duration_seconds = info.get("duration")
        job.has_audio = info.get("has_audio", False)
        job.media_type = get_media_type(original_filename)
        job.has_video = (info.get("has_video", False) and job.media_type == "video")

        if not job.has_audio:
            logger.info(f"Uploaded file {job_id} has no audio stream.")
            job_service.cleanup_job_files(job_id)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This file does not contain an audio track."
            )

        logger.info(f"File {job_id} ({job.media_type}) uploaded successfully ({bytes_written} bytes, {job.duration_seconds}s, codec={info.get('audio_codec')})")
        
        return UploadResponse(
            job_id=job_id,
            status="uploaded",
            filename=original_filename,
            file_size_bytes=bytes_written,
            duration_seconds=job.duration_seconds,
            has_audio=job.has_audio,
            has_video=job.has_video,
            media_type=job.media_type,
            audio_codec=info.get("audio_codec"),
            message="File uploaded successfully and validated."
        )
    except HTTPException:
        job_service.cleanup_job_files(job_id)
        raise
    except Exception as e:
        logger.error(f"Probe failed for job {job_id}: {e}")
        job_service.cleanup_job_files(job_id)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="We couldn't process this file. Please upload a valid MP4, MOV, WAV, or MP3 file."
        )


