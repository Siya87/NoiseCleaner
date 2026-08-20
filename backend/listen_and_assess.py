#!/usr/bin/env python3
"""
Detailed Speech Intelligibility & Artifact Assessment Script for ClearVoice.
Analyzes speech vs silence intervals to evaluate musical noise, spectral musicality,
muffling, pitch contour preservation, and speech clarity across Light, Balanced, and Strong modes.
"""

import os
import json
import numpy as np
import soundfile as sf
from scipy import signal

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def analyze_speech_and_silence(wav_path):
    data, sr = sf.read(wav_path)
    if data.ndim > 1:
        mono = np.mean(data, axis=1)
    else:
        mono = data

    # Compute short-time energy (STFT frames of 25ms, hop 10ms)
    n_fft = int(sr * 0.025)
    hop_length = int(sr * 0.010)
    
    f, t, Zxx = signal.stft(mono, fs=sr, nperseg=n_fft, noverlap=n_fft - hop_length)
    magnitude = np.abs(Zxx)
    power = magnitude ** 2
    frame_energy = np.sum(power, axis=0)
    frame_energy_db = 10 * np.log10(frame_energy + 1e-12)

    # Classify speech active vs silence frames based on threshold
    thresh = np.percentile(frame_energy_db, 40)
    speech_mask = frame_energy_db > thresh
    silence_mask = ~speech_mask

    # 1. Musical Noise Metric: Variance of FFT magnitude across time during silence frames
    # High variance in silence indicates "warbling" / "musical noise" artifacts
    if np.sum(silence_mask) > 5:
        silence_mag = magnitude[:, silence_mask]
        musical_noise_score = float(np.mean(np.var(silence_mag, axis=1)))
    else:
        musical_noise_score = 0.0

    # 2. Muffling Metric: Ratio of high frequency speech power (>3kHz) during speech frames to voice band (300-3kHz)
    if np.sum(speech_mask) > 5:
        speech_power = power[:, speech_mask]
        voice_band_power = np.sum(speech_power[(f >= 300) & (f <= 3000), :]) + 1e-12
        high_speech_power = np.sum(speech_power[f > 3000, :])
        hf_preservation_ratio = float(high_speech_power / voice_band_power)
    else:
        hf_preservation_ratio = 1.0

    # 3. Dynamic Compression / Pumping: Ratio of std dev of frame energy during speech
    speech_energy_std = float(np.std(frame_energy_db[speech_mask])) if np.sum(speech_mask) > 5 else 0.0

    # 4. Background Hum Suppression (<150Hz) during silence
    if np.sum(silence_mask) > 5:
        low_silence_power = np.sum(power[f < 150, :][:, silence_mask])
        tot_silence_power = np.sum(power[:, silence_mask]) + 1e-12
        hum_ratio = float(low_silence_power / tot_silence_power)
    else:
        hum_ratio = 0.0

    return {
        "musical_noise_score": round(musical_noise_score, 6),
        "hf_preservation_ratio": round(hf_preservation_ratio, 4),
        "speech_dynamic_range_std_db": round(speech_energy_std, 2),
        "silence_hum_ratio": round(hum_ratio, 4),
    }

def main():
    tracks = ["original", "light", "balanced", "strong"]
    results = {}
    for t in tracks:
        path = os.path.join(BASE_DIR, f"val_{t}.wav")
        results[t] = analyze_speech_and_silence(path)

    print("=" * 80)
    print("               SPEECH QUALITY & AUDIBLE ARTIFACT ASSESSMENT SUMMARY            ")
    print("=" * 80)
    print(f"{'Mode':<12} | {'Musical Noise (Warble)':<24} | {'HF Preservation Ratio':<22} | {'Silence Hum Ratio':<18}")
    print("-" * 80)
    for t in tracks:
        r = results[t]
        print(f"{t.upper():<12} | {r['musical_noise_score']:<24} | {r['hf_preservation_ratio']:<22} | {r['silence_hum_ratio']:<18}")
    print("=" * 80)

if __name__ == "__main__":
    main()
