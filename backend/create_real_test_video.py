#!/usr/bin/env python3
import os
import subprocess
import numpy as np
import soundfile as sf

def make_test_files():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    
    # 1. Synthesize speech WAV via flite
    speech_wav = os.path.join(base_dir, "speech_temp.wav")
    subprocess.run([
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "flite=text='Welcome to ClearVoice production verification. This recording contains human speech mixed with air conditioning fan noise and room hum.'",
        "-ar", "48000", "-ac", "2",
        speech_wav
    ], check=True, capture_output=True)

    # 2. Read speech WAV and mix artificial brown noise + 50Hz hum in Python
    speech_data, sr = sf.read(speech_wav)
    if speech_data.ndim == 1:
        speech_data = np.column_stack((speech_data, speech_data))

    n_samples = len(speech_data)
    
    # Brown noise (integrated white noise)
    white = np.random.normal(0, 1, (n_samples, 2))
    brown = np.cumsum(white, axis=0)
    brown = brown / np.max(np.abs(brown)) * 0.18  # AC/Fan hum amplitude

    # 50Hz electrical hum
    t = np.linspace(0, n_samples / sr, n_samples, endpoint=False)
    hum_50hz = 0.08 * np.sin(2 * np.pi * 50 * t)[:, None]

    noisy_speech = speech_data + brown + hum_50hz
    
    # Normalize peak to avoid clipping
    max_val = np.max(np.abs(noisy_speech))
    if max_val > 0.95:
        noisy_speech = noisy_speech * (0.95 / max_val)

    noisy_wav = os.path.join(base_dir, "noisy_temp.wav")
    sf.write(noisy_wav, noisy_speech, sr, subtype='PCM_16')

    # 3. Combine blue video frame + noisy WAV into real_speech_noisy.mp4
    speech_noisy_path = os.path.join(base_dir, "real_speech_noisy.mp4")
    print(f"Creating {speech_noisy_path}...")
    cmd1 = [
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "color=c=0x0284c7:s=1280x720:r=30",
        "-i", noisy_wav,
        "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k",
        "-shortest",
        speech_noisy_path
    ]
    subprocess.run(cmd1, check=True, capture_output=True)

    for f in [speech_wav, noisy_wav]:
        if os.path.exists(f):
            os.remove(f)
    print(f"Created {speech_noisy_path} ({os.path.getsize(speech_noisy_path)} bytes)")

    # 4. MP4 Video with NO Audio Track
    no_audio_path = os.path.join(base_dir, "video_no_audio.mp4")
    print(f"Creating {no_audio_path}...")
    cmd2 = [
        "ffmpeg", "-y",
        "-f", "lavfi", "-i", "color=c=0x0f172a:s=640x360:r=30",
        "-t", "3.0",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-an",
        no_audio_path
    ]
    subprocess.run(cmd2, check=True, capture_output=True)
    print(f"Created {no_audio_path} ({os.path.getsize(no_audio_path)} bytes)")

    # 5. Corrupted File
    corrupted_path = os.path.join(base_dir, "corrupted.mp4")
    with open(corrupted_path, "wb") as f:
        f.write(b"ftypisom" + b"\x00" * 500)
    print(f"Created {corrupted_path}")

    # 6. Non-MP4 file
    txt_path = os.path.join(base_dir, "invalid_file.txt")
    with open(txt_path, "w") as f:
        f.write("This is a plain text file, not a video.")
    print(f"Created {txt_path}")

if __name__ == "__main__":
    make_test_files()
