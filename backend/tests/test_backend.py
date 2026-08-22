import os
import time
import tempfile
import subprocess
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.ffmpeg_service import ffmpeg_service
from app.services.noise_reduction import noise_reduction_engine
from app.services.audio_service import audio_service

client = TestClient(app)

@pytest.fixture(scope="module")
def media_samples():
    """Generates synthetic test media files (WAV, MP3, MP4, MOV) with speech tone + background noise."""
    temp_dir = tempfile.mkdtemp()
    
    wav_path = os.path.join(temp_dir, "test_noise.wav")
    mp3_path = os.path.join(temp_dir, "test_noise.mp3")
    mp4_path = os.path.join(temp_dir, "test_noise.mp4")
    mov_path = os.path.join(temp_dir, "test_noise.mov")
    corrupt_path = os.path.join(temp_dir, "corrupt.mp4")

    # Generate synthetic noisy audio
    cmd_wav = [
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "sine=frequency=1000:duration=3",
        "-f", "lavfi", "-i", "anoisesrc=color=white:amplitude=0.08:duration=3",
        "-filter_complex", "[0:a][1:a]amix=inputs=2:duration=first",
        "-acodec", "pcm_s16le", wav_path
    ]
    subprocess.run(cmd_wav, capture_output=True, check=True)

    # Convert to MP3
    cmd_mp3 = ["ffmpeg", "-y", "-i", wav_path, "-c:a", "libmp3lame", "-b:a", "192k", mp3_path]
    subprocess.run(cmd_mp3, capture_output=True, check=True)

    # Generate MP4 video with noisy audio
    cmd_mp4 = [
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "color=c=blue:s=320x240:d=3",
        "-i", wav_path,
        "-c:v", "libx264", "-c:a", "aac", mp4_path
    ]
    subprocess.run(cmd_mp4, capture_output=True, check=True)

    # Generate MOV video with noisy audio
    cmd_mov = [
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "color=c=red:s=320x240:d=3",
        "-i", wav_path,
        "-c:v", "qtrle", "-c:a", "pcm_s16le", mov_path
    ]
    subprocess.run(cmd_mov, capture_output=True, check=True)

    # Corrupt file
    with open(corrupt_path, "wb") as f:
        f.write(b"NOT_A_MEDIA_FILE_HEADER_CORRUPT_DATA_12345")

    yield {
        "wav": wav_path,
        "mp3": mp3_path,
        "mp4": mp4_path,
        "mov": mov_path,
        "corrupt": corrupt_path
    }

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["ffmpeg_available"] is True
    assert data["ffprobe_available"] is True

def test_upload_invalid_file_extension():
    response = client.post(
        "/api/videos/upload",
        files={"file": ("test.txt", b"dummy content", "text/plain")}
    )
    assert response.status_code == 400
    assert "supported file format" in response.json()["detail"]

def test_upload_corrupt_media_file(media_samples):
    with open(media_samples["corrupt"], "rb") as f:
        response = client.post(
            "/api/videos/upload",
            files={"file": ("corrupt.mp4", f, "video/mp4")}
        )
    assert response.status_code in [400, 422]

def _run_full_job_test(file_path: str, filename: str, mime_type: str, mode: str = "balanced"):
    with open(file_path, "rb") as f:
        upload_res = client.post(
            "/api/videos/upload",
            files={"file": (filename, f, mime_type)}
        )
    assert upload_res.status_code == 200
    udata = upload_res.json()
    job_id = udata["job_id"]
    assert udata["has_audio"] is True

    proc_res = client.post(f"/api/videos/{job_id}/process", json={"mode": mode})
    assert proc_res.status_code == 200

    completed = False
    for _ in range(30):
        status_res = client.get(f"/api/videos/{job_id}/status")
        assert status_res.status_code == 200
        sdata = status_res.json()
        if sdata["status"] == "completed":
            completed = True
            break
        elif sdata["status"] == "failed":
            pytest.fail(f"Job failed for {filename} ({mode}): {sdata.get('error')}")
        time.sleep(0.5)

    assert completed is True

    dl_res = client.get(f"/api/videos/{job_id}/download")
    assert dl_res.status_code == 200
    assert len(dl_res.content) > 0

    return udata, sdata

def test_wav_audio_processing(media_samples):
    udata, sdata = _run_full_job_test(media_samples["wav"], "test.wav", "audio/wav", mode="balanced")
    assert udata["has_video"] is False
    assert udata["media_type"] == "audio"
    assert sdata["cleaned_filename"].endswith(".wav")

def test_mp3_audio_processing(media_samples):
    udata, sdata = _run_full_job_test(media_samples["mp3"], "test.mp3", "audio/mpeg", mode="light")
    assert udata["has_video"] is False
    assert udata["media_type"] == "audio"
    assert sdata["cleaned_filename"].endswith(".mp3")

def test_mp4_video_processing_strong(media_samples):
    udata, sdata = _run_full_job_test(media_samples["mp4"], "test.mp4", "video/mp4", mode="strong")
    assert udata["has_video"] is True
    assert udata["media_type"] == "video"
    assert sdata["cleaned_filename"].endswith(".mp4")

def test_mov_video_processing(media_samples):
    udata, sdata = _run_full_job_test(media_samples["mov"], "test.mov", "video/quicktime", mode="balanced")
    assert udata["has_video"] is True
    assert udata["media_type"] == "video"
    assert sdata["cleaned_filename"].endswith(".mov")

