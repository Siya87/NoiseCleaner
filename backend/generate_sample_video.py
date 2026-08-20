#!/usr/bin/env python3
"""
Generate a 5-second sample test MP4 video containing synthesized speech tones
and artificial background fan/room noise using FFmpeg.
Usage: python generate_sample_video.py [output_path]
"""

import sys
import os
import subprocess

def generate_sample(output_mp4: str = "sample_test_video.mp4"):
    output_path = os.path.abspath(output_mp4)
    print(f"Generating sample test video at: {output_path}")

    # FFmpeg filter pipeline:
    # 1. Synthesize 5 seconds of 1280x720 video with a dark blue background and text overlay
    # 2. Synthesize audio: 440Hz sine wave (voice) mixed with brown noise (background hum)
    cmd = [
        "ffmpeg",
        "-y",
        "-f", "lavfi",
        "-i", "color=c=0x0f172a:s=1280x720:r=30",  # Dark slate background
        "-f", "lavfi",
        "-i", "anoisesrc=c=brown:r=48000:a=0.15",  # Background room noise
        "-f", "lavfi",
        "-i", "sine=f=440:r=48000",  # Synthesized voice tone
        "-filter_complex",
        "[0:v]drawtext=text='ClearVoice Test Video':fontcolor=white:fontsize=36:x=(w-text_w)/2:y=(h-text_h)/2[v];"
        "[1:a][2:a]amix=inputs=2:weights=1.0 0.8[a]",
        "-map", "[v]",
        "-map", "[a]",
        "-t", "5.0",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        output_path
    ]

    try:
        subprocess.run(cmd, check=True, capture_output=True)
        print(f"Successfully created sample video: {output_path} ({os.path.getsize(output_path)} bytes)")
        return output_path
    except subprocess.CalledProcessError as e:
        print(f"Failed to generate sample video: {e.stderr.decode()}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    out_file = sys.argv[1] if len(sys.argv) > 1 else "sample_test_video.mp4"
    generate_sample(out_file)
