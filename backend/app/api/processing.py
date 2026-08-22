import os
from fastapi import APIRouter, HTTPException, status, BackgroundTasks
from fastapi.responses import FileResponse, StreamingResponse
from app.schemas.job import ProcessRequest, ProcessResponse, StatusResponse, CancelResponse
from app.services.job_service import job_service
from app.utils.file_utils import get_job_paths, get_mime_type_for_extension
from app.utils.logger import logger

router = APIRouter()

@router.post("/{job_id}/process", response_model=ProcessResponse)
async def start_processing(job_id: str, req: ProcessRequest):
    job = job_service.get_job(job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Processing job not found."
        )

    if not job.has_audio:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This file does not contain an audio track."
        )

    if mode := req.mode.lower():
        if mode not in ["light", "balanced", "strong"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid processing mode. Choose light, balanced, or strong."
            )

    logger.info(f"Starting job {job_id} in mode '{req.mode}'")
    job_service.start_processing_async(job_id, req.mode.lower())

    return ProcessResponse(
        job_id=job_id,
        status="processing",
        mode=req.mode.lower(),
        message="Background audio cleaning started."
    )

@router.get("/{job_id}/status", response_model=StatusResponse)
async def get_processing_status(job_id: str):
    job = job_service.get_job(job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Processing job not found."
        )

    d = job.to_dict()
    return StatusResponse(
        job_id=d["job_id"],
        status=d["status"],
        stage=d["stage"],
        stage_description=d["stage_description"],
        progress=d["progress"],
        media_type=d.get("media_type", "video"),
        has_video=d.get("has_video", True),
        error=d["error"],
        filename=d["filename"],
        cleaned_filename=d["cleaned_filename"]
    )

@router.post("/{job_id}/cancel", response_model=CancelResponse)
async def cancel_job(job_id: str):
    success = job_service.cancel_job(job_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found or already completed."
        )

    return CancelResponse(
        job_id=job_id,
        status="cancelled",
        message="Job processing cancelled."
    )

@router.get("/{job_id}/download")
async def download_cleaned_video(job_id: str):
    job = job_service.get_job(job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found."
        )

    if job.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cleaned file is not ready yet. Current status: {job.status}"
        )

    paths = get_job_paths(job_id)
    output_path = os.path.join(paths["output_dir"], job.cleaned_filename)

    if not os.path.exists(output_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cleaned file missing from server storage."
        )

    mime_type = get_mime_type_for_extension(job.cleaned_filename)

    return FileResponse(
        path=output_path,
        media_type=mime_type,
        filename=job.cleaned_filename,
        headers={"Content-Disposition": f'attachment; filename="{job.cleaned_filename}"'}
    )

@router.get("/{job_id}/stream/original")
async def stream_original_video(job_id: str):
    """Stream original media file for preview player."""
    job = job_service.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    paths = get_job_paths(job_id)
    ext = os.path.splitext(job.original_filename)[1].lower()
    media_path = os.path.join(paths["upload_dir"], f"original{ext}")

    if not os.path.exists(media_path):
        # Fallback check for original.mp4 for legacy jobs
        legacy_path = os.path.join(paths["upload_dir"], "original.mp4")
        if os.path.exists(legacy_path):
            media_path = legacy_path
        else:
            raise HTTPException(status_code=404, detail="Original media file not found")

    mime_type = get_mime_type_for_extension(media_path)
    return FileResponse(media_path, media_type=mime_type)

@router.get("/{job_id}/stream/cleaned")
async def stream_cleaned_video(job_id: str):
    """Stream cleaned media file for preview player."""
    job = job_service.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    paths = get_job_paths(job_id)
    output_path = os.path.join(paths["output_dir"], job.cleaned_filename)

    if not os.path.exists(output_path):
        raise HTTPException(status_code=404, detail="Cleaned media file not ready")

    mime_type = get_mime_type_for_extension(output_path)
    return FileResponse(output_path, media_type=mime_type)

