#!/usr/bin/env python3
"""
Human-Perceptual & Objective Audio Quality Validation Suite for ClearVoice.
Processes real_speech_noisy.mp4 across Light, Balanced, and Strong modes,
extracts audio tracks, and computes comprehensive audio metrics & spectral representations.
"""

import os
import sys
import json
import time
import requests
import subprocess
import numpy as np
import soundfile as sf
import pyloudnorm as pyln
from scipy import signal
import matplotlib.pyplot as plt

API_BASE = "http://localhost:8000/api"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
INPUT_MP4 = os.path.join(BASE_DIR, "real_speech_noisy.mp4")

def extract_wav(input_path, output_wav):
    cmd = [
        "ffmpeg", "-y", "-i", input_path,
        "-vn", "-ar", "48000", "-ac", "1", output_wav
    ]
    subprocess.run(cmd, capture_output=True, check=True)

def analyze_audio_track(wav_path):
    data, sr = sf.read(wav_path)
    if data.ndim > 1:
        mono = np.mean(data, axis=1)
    else:
        mono = data

    # Time domain metrics
    duration = round(len(mono) / sr, 2)
    peak = float(np.max(np.abs(mono)))
    rms = float(np.sqrt(np.mean(np.square(mono)) + 1e-12))
    
    peak_db = round(20.0 * np.log10(peak + 1e-12), 2)
    rms_db = round(20.0 * np.log10(rms + 1e-12), 2)
    crest_factor_db = round(peak_db - rms_db, 2)

    # LUFS calculation using pyloudnorm
    meter = pyln.Meter(sr)
    try:
        lufs = round(float(meter.integrated_loudness(mono)), 2)
    except Exception:
        lufs = rms_db

    # Frame-based Noise Floor & Speech Level Estimation (50ms frames)
    frame_len = int(sr * 0.05)
    num_frames = len(mono) // frame_len
    if num_frames > 0:
        frames = mono[:num_frames * frame_len].reshape(num_frames, frame_len)
        frame_rms = np.sqrt(np.mean(np.square(frames), axis=1) + 1e-12)
        frame_rms_db = 20.0 * np.log10(frame_rms + 1e-12)
        
        noise_floor_db = round(float(np.percentile(frame_rms_db, 10)), 2)
        speech_level_db = round(float(np.percentile(frame_rms_db, 90)), 2)
        snr_est_db = round(speech_level_db - noise_floor_db, 2)
    else:
        noise_floor_db = rms_db - 20.0
        speech_level_db = peak_db
        snr_est_db = 20.0

    # Frequency domain / Spectral analysis
    freqs, psd = signal.welch(mono, sr, nperseg=2048)
    total_power = np.sum(psd) + 1e-12
    
    # Spectral Centroid
    spectral_centroid = round(float(np.sum(freqs * psd) / total_power), 1)

    # Energy bands
    # Low band (< 100 Hz) - AC hum / rumble
    low_power = np.sum(psd[freqs < 100])
    low_band_pct = round(float((low_power / total_power) * 100.0), 2)

    # Voice band (300 Hz - 3400 Hz) - Core speech intelligibility
    voice_mask = (freqs >= 300) & (freqs <= 3400)
    voice_power = np.sum(psd[voice_mask])
    voice_band_pct = round(float((voice_power / total_power) * 100.0), 2)

    # High band (> 4000 Hz) - Air, sibilance, crispness vs muffling
    high_mask = freqs > 4000
    high_power = np.sum(psd[high_mask])
    high_band_pct = round(float((high_power / total_power) * 100.0), 2)

    return {
        "duration_sec": duration,
        "sample_rate": sr,
        "channels": 1,
        "peak_db": peak_db,
        "rms_db": rms_db,
        "lufs": lufs,
        "crest_factor_db": crest_factor_db,
        "noise_floor_db": noise_floor_db,
        "speech_level_db": speech_level_db,
        "snr_est_db": snr_est_db,
        "spectral_centroid_hz": spectral_centroid,
        "low_band_pct": low_band_pct,
        "voice_band_pct": voice_band_pct,
        "high_band_pct": high_band_pct,
        "mono_data": mono,
        "sr": sr
    }

def run_perceptual_validation():
    print("=" * 75)
    print("   CLEARVOICE HUMAN-PERCEPTUAL & OBJECTIVE AUDIO QUALITY VALIDATION   ")
    print("=" * 75)

    if not os.path.exists(INPUT_MP4):
        print(f"Error: {INPUT_MP4} not found.")
        sys.exit(1)

    # Step 1: Extract Original Audio
    orig_wav = os.path.join(BASE_DIR, "val_original.wav")
    extract_wav(INPUT_MP4, orig_wav)
    print("\n[1] Extracted Original Audio Track.")

    # Step 2: Process video through Light, Balanced, and Strong modes
    modes = ["light", "balanced", "strong"]
    wav_paths = {"original": orig_wav}

    for m in modes:
        print(f"\n[2] Processing Source Video in '{m.upper()}' Mode via API...")
        with open(INPUT_MP4, "rb") as f:
            up_res = requests.post(f"{API_BASE}/videos/upload", files={"file": (f"val_{m}.mp4", f, "video/mp4")})
        job_id = up_res.json()["job_id"]

        requests.post(f"{API_BASE}/videos/{job_id}/process", json={"mode": m})

        # Wait for completion
        t0 = time.time()
        while time.time() - t0 < 30:
            st = requests.get(f"{API_BASE}/videos/{job_id}/status").json()
            if st["status"] == "completed":
                break
            elif st["status"] == "failed":
                raise RuntimeError(f"Job {job_id} failed: {st.get('error')}")
            time.sleep(0.3)

        # Download clean video
        dl = requests.get(f"{API_BASE}/videos/{job_id}/download")
        out_mp4 = os.path.join(BASE_DIR, f"val_{m}.mp4")
        with open(out_mp4, "wb") as f:
            f.write(dl.content)

        # Extract clean WAV
        out_wav = os.path.join(BASE_DIR, f"val_{m}.wav")
        extract_wav(out_mp4, out_wav)
        wav_paths[m] = out_wav
        print(f"  ✓ Processed & Extracted '{m.upper()}' Audio to {out_wav}")

    # Step 3: Compute Audio Metrics for all 4 tracks
    print("\n[3] Computing Objective Audio Metrics...")
    metrics = {}
    for key, path in wav_paths.items():
        metrics[key] = analyze_audio_track(path)

    # Step 4: Output Comparison Table
    print("\n" + "=" * 90)
    print("                         OBJECTIVE AUDIO METRICS COMPARISON TABLE                      ")
    print("=" * 90)
    header = f"{'Metric':<25} | {'Original':<12} | {'Light':<12} | {'Balanced':<12} | {'Strong':<12}"
    print(header)
    print("-" * 90)

    rows = [
        ("LUFS (Integrated)", "lufs", "LUFS"),
        ("RMS Level (dBFS)", "rms_db", "dB"),
        ("Peak Level (dBFS)", "peak_db", "dB"),
        ("Crest Factor (dB)", "crest_factor_db", "dB"),
        ("Est Noise Floor (dBFS)", "noise_floor_db", "dB"),
        ("Est Speech Level (dBFS)", "speech_level_db", "dB"),
        ("Est SNR (dB)", "snr_est_db", "dB"),
        ("Spectral Centroid (Hz)", "spectral_centroid_hz", "Hz"),
        ("Low Band (<100Hz) Energy", "low_band_pct", "%"),
        ("Voice Band (300-3.4k) Energy", "voice_band_pct", "%"),
        ("High Band (>4kHz) Energy", "high_band_pct", "%"),
    ]

    for label, field, unit in rows:
        val_o = f"{metrics['original'][field]} {unit}"
        val_l = f"{metrics['light'][field]} {unit}"
        val_b = f"{metrics['balanced'][field]} {unit}"
        val_s = f"{metrics['strong'][field]} {unit}"
        print(f"{label:<25} | {val_o:<12} | {val_l:<12} | {val_b:<12} | {val_s:<12}")

    print("=" * 90)

    # Step 5: Plot Spectrograms & Save Visualization Artifact
    plt.figure(figsize=(14, 10))
    fig_keys = ["original", "light", "balanced", "strong"]
    titles = ["1. Original Audio (With Noise)", "2. Light Mode", "3. Balanced Mode", "4. Strong Mode"]

    for idx, (key, title) in enumerate(zip(fig_keys, titles), 1):
        plt.subplot(2, 2, idx)
        mono = metrics[key]["mono_data"]
        sr = metrics[key]["sr"]
        
        # Spectrogram
        plt.specgram(mono, NFFT=1024, Fs=sr, noverlap=512, cmap='magma', vmin=-100, vmax=0)
        plt.title(title, fontsize=12, fontweight='bold')
        plt.ylabel('Frequency (Hz)')
        plt.xlabel('Time (sec)')
        plt.ylim(0, 12000)
        plt.colorbar(format='%+2.0f dB')

    plt.tight_layout()
    spec_path = os.path.join(BASE_DIR, "audio_spectrogram_comparison.png")
    plt.savefig(spec_path, dpi=150)
    print(f"\n[4] Saved Spectrogram Comparison Artifact to {spec_path}")

    # Return structured metrics dictionary for reporting
    json_summary = {
        key: {k: v for k, v in m.items() if k not in ["mono_data", "sr"]}
        for key, m in metrics.items()
    }
    with open(os.path.join(BASE_DIR, "audio_validation_summary.json"), "w") as f:
        json.dump(json_summary, f, indent=2)

if __name__ == "__main__":
    run_perceptual_validation()
