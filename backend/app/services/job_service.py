import os
import shutil
import time
import asyncio
import threading
from typing import Dict, Any, Optional
from concurrent.futures import ThreadPoolExecutor

from app.config import settings
from app.utils.logger import logger
from app.utils.file_utils import get_job_paths, get_cleaned_filename, get_media_type
from app.services.ffmpeg_service import ffmpeg_service
from app.services.audio_service import audio_service
from app.services.noise_reduction import noise_reduction_engine

STAGES = {
    "uploading": {"desc": "Uploading your file...", "progress": 10},
    "preparing_audio": {"desc": "Preparing audio stream...", "progress": 25},
    "analyzing": {"desc": "Analyzing background noise...", "progress": 40},
    "removing_noise": {"desc": "Cleaning audio...", "progress": 60},
    "enhancing_voice": {"desc": "Improving speech clarity...", "progress": 75},
    "rebuilding_video": {"desc": "Combining cleaned audio with video...", "progress": 90},
    "exporting_audio": {"desc": "Exporting cleaned audio file...", "progress": 90},
    "finalizing": {"desc": "Preparing your cleaned file...", "progress": 98},
    "complete": {"desc": "Your file is ready.", "progress": 100},
}

class JobState:
    def __init__(self, job_id: str, original_filename: str):
        self.job_id = job_id
        self.original_filename = original_filename
        self.cleaned_filename = get_cleaned_filename(original_filename)
        self.media_type = get_media_type(original_filename)
        self.status = "uploaded"  # uploaded, processing, completed, failed, cancelled
        self.stage = "uploading"
        self.stage_description = STAGES["uploading"]["desc"]
        self.progress = 10
        self.mode = "balanced"
        self.error: Optional[str] = None
        self.created_at = time.time()
        self.updated_at = time.time()
        self.duration_seconds: Optional[float] = None
        self.file_size_bytes: int = 0
        self.has_audio: bool = True
        self.has_video: bool = (self.media_type == "video")
        self.cancel_requested: bool = False

    def update_stage(self, stage_key: str, error: Optional[str] = None):
        self.updated_at = time.time()
        if error:
            self.status = "failed"
            self.stage = "failed"
            self.stage_description = f"Processing failed: {error}"
            self.error = error
            logger.error(f"Job {self.job_id} failed at stage '{self.stage}': {error}")
            return

        if stage_key in STAGES:
            self.stage = stage_key
            self.stage_description = STAGES[stage_key]["desc"]
            self.progress = STAGES[stage_key]["progress"]
        
        if stage_key == "complete":
            self.status = "completed"
        elif stage_key != "uploading":
            self.status = "processing"

    def to_dict(self) -> Dict[str, Any]:
        return {
            "job_id": self.job_id,
            "status": self.status,
            "stage": self.stage,
            "stage_description": self.stage_description,
            "progress": self.progress,
            "mode": self.mode,
            "media_type": self.media_type,
            "has_video": self.has_video,
            "error": self.error,
            "filename": self.original_filename,
            "cleaned_filename": self.cleaned_filename,
            "duration_seconds": self.duration_seconds,
            "file_size_bytes": self.file_size_bytes,
            "has_audio": self.has_audio,
            "created_at": self.created_at
        }


class JobService:
    def __init__(self):
        self._jobs: Dict[str, JobState] = {}
        self._lock = threading.Lock()
        self._executor = ThreadPoolExecutor(max_workers=4)

    def create_job(self, job_id: str, original_filename: str) -> JobState:
        with self._lock:
            state = JobState(job_id, original_filename)
            self._jobs[job_id] = state
            paths = get_job_paths(job_id)
            for p in paths.values():
                os.makedirs(p, exist_ok=True)
            return state

    def get_job(self, job_id: str) -> Optional[JobState]:
        with self._lock:
            return self._jobs.get(job_id)

    def cancel_job(self, job_id: str) -> bool:
        with self._lock:
            job = self._jobs.get(job_id)
            if not job:
                return False
            job.cancel_requested = True
            job.status = "cancelled"
            job.stage_description = "Processing cancelled."
        
        # Cleanup files asynchronously
        self.cleanup_job_files(job_id)
        return True

    def cleanup_job_files(self, job_id: str):
        try:
            paths = get_job_paths(job_id)
            for path in paths.values():
                if os.path.exists(path):
                    shutil.rmtree(path, ignore_errors=True)
            logger.info(f"Cleaned up directories for job {job_id}")
        except Exception as e:
            logger.error(f"Error cleaning up job {job_id}: {e}")

    def cleanup_old_jobs(self):
        """Clean up output/temp files older than retention hours."""
        retention_sec = settings.OUTPUT_RETENTION_HOURS * 3600
        now = time.time()
        with self._lock:
            job_ids = list(self._jobs.keys())
        
        for job_id in job_ids:
            job = self.get_job(job_id)
            if job and (now - job.created_at) > retention_sec:
                logger.info(f"Removing expired job {job_id}")
                self.cleanup_job_files(job_id)
                with self._lock:
                    self._jobs.pop(job_id, None)

    def start_processing_async(self, job_id: str, mode: str):
        job = self.get_job(job_id)
        if not job:
            raise ValueError(f"Job {job_id} not found")
        
        job.mode = mode
        job.status = "processing"
        job.update_stage("preparing_audio")
        
        self._executor.submit(self._run_processing_pipeline, job_id, mode)

    def _run_processing_pipeline(self, job_id: str, mode: str):
        job = self.get_job(job_id)
        if not job:
            return

        try:
            paths = get_job_paths(job_id)
            ext = os.path.splitext(job.original_filename)[1].lower()
            input_media_path = os.path.join(paths["upload_dir"], f"original{ext}")
            raw_wav_path = os.path.join(paths["processing_dir"], "extracted_raw.wav")
            cleaned_wav_path = os.path.join(paths["processing_dir"], "cleaned.wav")
            final_output_path = os.path.join(paths["output_dir"], job.cleaned_filename)

            if job.cancel_requested:
                return

            # Stage 2: Extract/Prepare audio
            logger.info(f"[{job_id}] Stage 2: Preparing audio stream")
            job.update_stage("preparing_audio")
            ffmpeg_service.extract_audio(input_media_path, raw_wav_path)

            if job.cancel_requested:
                return

            # Stage 3: Analyze audio
            logger.info(f"[{job_id}] Stage 3: Analyzing audio")
            job.update_stage("analyzing")
            stats = audio_service.analyze_audio(raw_wav_path)
            logger.info(f"[{job_id}] Audio stats: {stats}")

            if job.cancel_requested:
                return

            # Stage 4: Remove noise
            logger.info(f"[{job_id}] Stage 4: Removing noise (mode={mode})")
            job.update_stage("removing_noise")
            noise_reduction_engine.process_audio(raw_wav_path, cleaned_wav_path, mode=mode)

            if job.cancel_requested:
                return

            # Stage 5: Enhance voice
            logger.info(f"[{job_id}] Stage 5: Enhancing voice")
            job.update_stage("enhancing_voice")
            time.sleep(0.3)  # Smooth UX stage transition

            if job.cancel_requested:
                return

            # Stage 6: Rebuilding video OR Exporting audio
            if job.has_video:
                logger.info(f"[{job_id}] Stage 6: Rebuilding video with original video stream copy")
                job.update_stage("rebuilding_video")
                ffmpeg_service.combine_audio_video(
                    original_video_path=input_media_path,
                    cleaned_audio_path=cleaned_wav_path,
                    output_video_path=final_output_path
                )
            else:
                logger.info(f"[{job_id}] Stage 6: Exporting cleaned audio file")
                job.update_stage("exporting_audio")
                ffmpeg_service.export_audio(
                    cleaned_wav_path=cleaned_wav_path,
                    output_audio_path=final_output_path
                )

            if job.cancel_requested:
                return

            # Stage 7: Finalizing
            logger.info(f"[{job_id}] Stage 7: Finalizing output")
            job.update_stage("finalizing")
            time.sleep(0.2)

            # Stage 8: Complete
            logger.info(f"[{job_id}] Stage 8: Job complete!")
            job.update_stage("complete")

        except Exception as e:
            if not job.cancel_requested:
                logger.error(f"Processing error on job {job_id}: {e}", exc_info=True)
                job.update_stage("failed", error=str(e))
        finally:
            try:
                if os.path.exists(paths["processing_dir"]):
                    shutil.rmtree(paths["processing_dir"], ignore_errors=True)
                if job.cancel_requested or job.status in ["cancelled", "failed"]:
                    self.cleanup_job_files(job_id)
            except Exception as ex:
                logger.error(f"Error cleaning processing dir for job {job_id}: {ex}")


job_service = JobService()
