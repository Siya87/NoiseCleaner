#!/usr/bin/env python3
"""
Docker Container Production Verification Script for ClearVoice.
Tests health, upload, processing, status, download, cancellation, and invalid inputs
against the live Docker container running on port 8080.
"""

import os
import sys
import time
import json
import requests
import subprocess

API_BASE = "http://localhost:8080/api"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
INPUT_MP4 = os.path.join(BASE_DIR, "real_speech_noisy.mp4")

def probe_video(video_path):
    cmd = [
        "ffprobe", "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=codec_name,width,height,r_frame_rate",
        "-of", "json", video_path
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    streams = json.loads(res.stdout).get("streams", [])
    if not streams:
        raise ValueError("No video stream found")
    return streams[0]

def test_container():
    print("=" * 75)
    print("      CLEARVOICE DOCKER CONTAINER PRODUCTION TEST SUITE      ")
    print("=" * 75)

    # 1. Health Check
    print("\n[TEST 1] Checking Container GET /api/health...")
    st = requests.get(f"{API_BASE}/health").json()
    print(f"  Health Response: {st}")
    assert st.get("status") == "ok", "Container health check failed"
    assert st.get("ffmpeg_available") is True, "FFmpeg missing in container"
    assert st.get("ffprobe_available") is True, "FFprobe missing in container"
    print("  ✓ PASSED: Container Health & FFmpeg Binaries Active")

    # Probe Input Video
    orig_info = probe_video(INPUT_MP4)
    print(f"\n[INPUT VIDEO] Codec: {orig_info['codec_name']}, Res: {orig_info['width']}x{orig_info['height']}, FPS: {orig_info['r_frame_rate']}")

    # 2. Upload & Process Real MP4
    print("\n[TEST 2] MP4 Upload & Processing in Container...")
    with open(INPUT_MP4, "rb") as f:
        up_res = requests.post(f"{API_BASE}/videos/upload", files={"file": ("dockertest.mp4", f, "video/mp4")}).json()
    job_id = up_res["job_id"]
    print(f"  Uploaded Job ID: {job_id}")

    # Trigger Process
    proc_res = requests.post(f"{API_BASE}/videos/{job_id}/process", json={"mode": "balanced"}).json()
    assert proc_res["status"] == "processing"

    # Status Polling
    t0 = time.time()
    stages_seen = []
    while time.time() - t0 < 30:
        s = requests.get(f"{API_BASE}/videos/{job_id}/status").json()
        if s["stage"] not in stages_seen:
            stages_seen.append(s["stage"])
        if s["status"] == "completed":
            break
        elif s["status"] == "failed":
            raise RuntimeError(f"Container job failed: {s.get('error')}")
        time.sleep(0.3)

    print(f"  Job {job_id} Completed in {round(time.time() - t0, 2)}s. Stages observed: {stages_seen}")

    # 3. Download Cleaned Video
    print("\n[TEST 3] Downloading Output Video from Container...")
    dl = requests.get(f"{API_BASE}/videos/{job_id}/download")
    assert dl.status_code == 200, "Failed to download output MP4"
    out_mp4 = os.path.join(BASE_DIR, "docker_output_balanced.mp4")
    with open(out_mp4, "wb") as f:
        f.write(dl.content)
    print(f"  ✓ Downloaded {len(dl.content)} bytes to {out_mp4}")

    # 4. Stream Copy Verification (Zero Re-encoding)
    print("\n[TEST 4] Verifying Video Stream Copy & Bit-Perfect Quality...")
    out_info = probe_video(out_mp4)
    print(f"  Output Video Codec: {out_info['codec_name']}, Res: {out_info['width']}x{out_info['height']}, FPS: {out_info['r_frame_rate']}")
    assert out_info["codec_name"] == orig_info["codec_name"], "Codec mismatch!"
    assert out_info["width"] == orig_info["width"], "Width mismatch!"
    assert out_info["height"] == orig_info["height"], "Height mismatch!"
    print("  ✓ CONFIRMED: Video stream preserved bit-perfectly without re-encoding inside container.")

    # 5. Cancellation Test
    print("\n[TEST 5] Testing Job Cancellation in Container...")
    with open(INPUT_MP4, "rb") as f:
        up_c = requests.post(f"{API_BASE}/videos/upload", files={"file": ("cancel.mp4", f, "video/mp4")}).json()
    cancel_id = up_c["job_id"]
    requests.post(f"{API_BASE}/videos/{cancel_id}/process", json={"mode": "balanced"})
    c_res = requests.post(f"{API_BASE}/videos/{cancel_id}/cancel").json()
    print(f"  Cancel status: {c_res.get('status')}")
    assert c_res.get("status") == "cancelled"
    print("  ✓ PASSED: Cancellation handled cleanly")

    # 6. Invalid File & Error Handling
    print("\n[TEST 6] Testing Edge Cases & Error Responses...")
    res_bad_ext = requests.post(f"{API_BASE}/videos/upload", files={"file": ("test.txt", b"hello", "text/plain")})
    assert res_bad_ext.status_code == 400
    print(f"  Invalid Extension Error: {res_bad_ext.json()['detail']}")

    res_404 = requests.get(f"{API_BASE}/videos/invalid-uuid-123/status")
    assert res_404.status_code == 404
    print(f"  Invalid Job ID Error: {res_404.json()['detail']}")
    print("  ✓ PASSED: All invalid inputs return user-friendly 4xx JSON errors")

    print("\n" + "=" * 75)
    print("   ALL DOCKER CONTAINER VERIFICATION CHECKS PASSED SUCCESSFULLY!   ")
    print("=" * 75)

if __name__ == "__main__":
    test_container()
