import os
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.ffmpeg_service import ffmpeg_service
from app.services.noise_reduction import noise_reduction_engine
from app.services.audio_service import audio_service

client = TestClient(app)

SAMPLE_VIDEO_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "sample.mp4"))

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["ffmpeg_available"] is True
    assert data["ffprobe_available"] is True

def test_upload_invalid_file_type():
    response = client.post(
        "/api/videos/upload",
        files={"file": ("test.txt", b"dummy content", "text/plain")}
    )
    assert response.status_code == 400
    assert "Please upload an MP4 video" in response.json()["detail"]

def test_upload_and_process_workflow():
    if not os.path.exists(SAMPLE_VIDEO_PATH):
        pytest.skip("Sample video file not generated yet")

    # 1. Upload
    with open(SAMPLE_VIDEO_PATH, "rb") as f:
        response = client.post(
            "/api/videos/upload",
            files={"file": ("test_sample.mp4", f, "video/mp4")}
        )
    assert response.status_code == 200
    data = response.json()
    job_id = data["job_id"]
    assert data["status"] == "uploaded"
    assert data["has_audio"] is True
    assert data["duration_seconds"] > 0

    # 2. Start processing with 'balanced' mode
    proc_res = client.post(f"/api/videos/{job_id}/process", json={"mode": "balanced"})
    assert proc_res.status_code == 200
    assert proc_res.json()["status"] == "processing"

    # 3. Poll status until completed (wait max 15 seconds)
    import time
    completed = False
    for _ in range(30):
        status_res = client.get(f"/api/videos/{job_id}/status")
        assert status_res.status_code == 200
        sdata = status_res.json()
        if sdata["status"] == "completed":
            completed = True
            break
        elif sdata["status"] == "failed":
            pytest.fail(f"Job failed with error: {sdata.get('error')}")
        time.sleep(0.5)

    assert completed is True

    # 4. Test download endpoint
    dl_res = client.get(f"/api/videos/{job_id}/download")
    assert dl_res.status_code == 200
    assert dl_res.headers["content-type"] == "video/mp4"
    assert len(dl_res.content) > 0
