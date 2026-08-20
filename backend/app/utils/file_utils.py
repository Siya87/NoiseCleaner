import os
import re
import uuid
from typing import Tuple
from app.config import settings

def sanitize_filename(filename: str) -> str:
    """Sanitize original filename to prevent path traversal and shell injection."""
    if not filename:
        return "video.mp4"
    # Extract basename
    filename = os.path.basename(filename)
    # Remove control characters and non-printable characters
    filename = re.sub(r'[\x00-\x1f\x7f-\x9f]', '', filename)
    # Replace dangerous characters with underscores
    filename = re.sub(r'[^\w\.\-]', '_', filename)
    # Prevent hidden files
    filename = filename.lstrip('.')
    if not filename:
        return "video.mp4"
    return filename

def generate_job_id() -> str:
    """Generate a safe random UUID4 string for job tracking."""
    return str(uuid.uuid4())

def validate_mp4_extension(filename: str) -> bool:
    """Verify that file has an mp4 extension."""
    ext = os.path.splitext(filename)[1].lower()
    return ext in ['.mp4', '.m4v']

def get_job_paths(job_id: str) -> dict:
    """Get absolute directory paths for a job with path traversal safety."""
    # Ensure job_id is valid UUID
    try:
        uuid.UUID(job_id)
    except ValueError:
        raise ValueError("Invalid job ID format")

    upload_dir = os.path.abspath(os.path.join(settings.UPLOADS_DIR, job_id))
    processing_dir = os.path.abspath(os.path.join(settings.PROCESSING_DIR, job_id))
    output_dir = os.path.abspath(os.path.join(settings.OUTPUTS_DIR, job_id))

    # Safety check against path traversal
    for path, parent in [(upload_dir, settings.UPLOADS_DIR), 
                         (processing_dir, settings.PROCESSING_DIR), 
                         (output_dir, settings.OUTPUTS_DIR)]:
        if not path.startswith(os.path.abspath(parent)):
            raise ValueError("Path traversal detected")

    return {
        "upload_dir": upload_dir,
        "processing_dir": processing_dir,
        "output_dir": output_dir,
    }

def get_cleaned_filename(original_filename: str) -> str:
    """Generate clean output filename e.g. my_video_cleaned.mp4."""
    clean_orig = sanitize_filename(original_filename)
    name, ext = os.path.splitext(clean_orig)
    if not ext:
        ext = ".mp4"
    return f"{name}_cleaned{ext}"
