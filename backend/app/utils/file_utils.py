import os
import re
import uuid
from typing import Tuple
from app.config import settings

ALLOWED_EXTENSIONS = {'.mp4', '.m4v', '.mov', '.qt', '.wav', '.mp3'}
VIDEO_EXTENSIONS = {'.mp4', '.m4v', '.mov', '.qt'}
AUDIO_EXTENSIONS = {'.wav', '.mp3'}

def sanitize_filename(filename: str) -> str:
    """Sanitize original filename to prevent path traversal and shell injection."""
    if not filename:
        return "media_file"
    # Extract basename
    filename = os.path.basename(filename)
    # Remove control characters and non-printable characters
    filename = re.sub(r'[\x00-\x1f\x7f-\x9f]', '', filename)
    # Replace dangerous characters with underscores
    filename = re.sub(r'[^\w\.\-]', '_', filename)
    # Prevent hidden files
    filename = filename.lstrip('.')
    if not filename:
        return "media_file"
    return filename

def generate_job_id() -> str:
    """Generate a safe random UUID4 string for job tracking."""
    return str(uuid.uuid4())

def validate_supported_extension(filename: str) -> bool:
    """Verify that file has a supported format extension (.mp4, .m4v, .mov, .qt, .wav, .mp3)."""
    ext = os.path.splitext(filename)[1].lower()
    return ext in ALLOWED_EXTENSIONS

def validate_mp4_extension(filename: str) -> bool:
    """Legacy helper: verify that file has an mp4 extension."""
    ext = os.path.splitext(filename)[1].lower()
    return ext in ['.mp4', '.m4v']

def get_media_type(filename: str) -> str:
    """Return media type: 'video' or 'audio' based on extension."""
    ext = os.path.splitext(filename)[1].lower()
    if ext in VIDEO_EXTENSIONS:
        return "video"
    elif ext in AUDIO_EXTENSIONS:
        return "audio"
    return "unknown"

def get_mime_type_for_extension(filename_or_ext: str) -> str:
    """Get HTTP MIME content-type header for media extension."""
    ext = os.path.splitext(filename_or_ext)[1].lower() if "." in filename_or_ext else filename_or_ext.lower()
    if not ext.startswith("."):
        ext = f".{ext}"
    
    mime_map = {
        ".mp4": "video/mp4",
        ".m4v": "video/mp4",
        ".mov": "video/quicktime",
        ".qt": "video/quicktime",
        ".wav": "audio/wav",
        ".mp3": "audio/mpeg",
    }
    return mime_map.get(ext, "application/octet-stream")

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
    """Generate clean output filename e.g. my_video_cleaned.mp4 or my_audio_cleaned.mp3."""
    clean_orig = sanitize_filename(original_filename)
    name, ext = os.path.splitext(clean_orig)
    ext = ext.lower()
    if not ext or ext not in ALLOWED_EXTENSIONS:
        ext = ".mp4"
    return f"{name}_cleaned{ext}"

