import os
import json
import shutil
import subprocess
from typing import Dict, Any, Tuple, Optional
from app.config import settings
from app.utils.logger import logger

class FFmpegService:
    @staticmethod
    def check_ffmpeg_available() -> Tuple[bool, bool]:
        """Check if ffmpeg and ffprobe are installed and executable."""
        ffmpeg_ok = False
        ffprobe_ok = False
        try:
            res = subprocess.run([settings.FFMPEG_PATH, "-version"], capture_output=True, text=True, timeout=5)
            ffmpeg_ok = res.returncode == 0
        except Exception as e:
            logger.error(f"FFmpeg check failed: {e}")

        try:
            res = subprocess.run([settings.FFPROBE_PATH, "-version"], capture_output=True, text=True, timeout=5)
            ffprobe_ok = res.returncode == 0
        except Exception as e:
            logger.error(f"FFprobe check failed: {e}")

        return ffmpeg_ok, ffprobe_ok

    @staticmethod
    def probe_file(file_path: str) -> Dict[str, Any]:
        """Probe media file details using ffprobe with JSON output."""
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")

        cmd = [
            settings.FFPROBE_PATH,
            "-v", "error",
            "-show_entries", "format=duration,size,bit_rate:stream=index,codec_name,codec_type,channels,sample_rate,duration",
            "-of", "json",
            file_path
        ]

        try:
            res = subprocess.run(cmd, capture_output=True, text=True, check=True, timeout=10)
            data = json.loads(res.stdout)
            
            streams = data.get("streams", [])
            audio_streams = [s for s in streams if s.get("codec_type") == "audio"]
            video_streams = [s for s in streams if s.get("codec_type") == "video"]

            format_info = data.get("format", {})
            duration = float(format_info.get("duration", 0.0))
            if duration == 0.0 and audio_streams and "duration" in audio_streams[0]:
                try:
                    duration = float(audio_streams[0]["duration"])
                except (ValueError, TypeError):
                    pass
            if duration == 0.0 and video_streams and "duration" in video_streams[0]:
                try:
                    duration = float(video_streams[0]["duration"])
                except (ValueError, TypeError):
                    pass

            size = int(format_info.get("size", 0))

            has_audio = len(audio_streams) > 0
            has_video = len(video_streams) > 0
            audio_codec = audio_streams[0].get("codec_name") if has_audio else None
            sample_rate = int(audio_streams[0].get("sample_rate", 48000)) if has_audio else None
            channels = int(audio_streams[0].get("channels", 2)) if has_audio else None

            return {
                "duration": duration,
                "file_size": size,
                "has_video": has_video,
                "has_audio": has_audio,
                "audio_codec": audio_codec,
                "sample_rate": sample_rate,
                "channels": channels,
                "streams_count": len(streams)
            }
        except subprocess.TimeoutExpired:
            logger.error(f"FFprobe timed out for file {file_path}")
            raise RuntimeError(f"FFprobe media analysis timed out after 10 seconds.")
        except subprocess.CalledProcessError as e:
            logger.error(f"FFprobe failed for {file_path}: {e.stderr}")
            raise RuntimeError(f"FFprobe analysis failed: {e.stderr}")
        except Exception as e:
            logger.error(f"Error probing file {file_path}: {e}")
            raise RuntimeError(f"Could not probe file: {e}")

    @staticmethod
    def extract_audio(media_path: str, output_wav_path: str) -> str:
        """
        Extract audio from MP4/MOV/WAV/MP3 media file to 48kHz PCM WAV.
        """
        cmd = [
            settings.FFMPEG_PATH,
            "-y",  # overwrite
            "-i", media_path,
            "-vn",  # no video
            "-acodec", "pcm_s16le",
            "-ar", "48000",
            "-ac", "2",
            output_wav_path
        ]

        logger.info(f"Extracting audio: {' '.join(cmd)}")
        try:
            res = subprocess.run(cmd, capture_output=True, text=True, check=True, timeout=60)
            if not os.path.exists(output_wav_path) or os.path.getsize(output_wav_path) == 0:
                raise RuntimeError("Audio extraction produced empty output file.")
            return output_wav_path
        except subprocess.TimeoutExpired:
            logger.error(f"Audio extraction timed out for {media_path}")
            raise RuntimeError("Audio extraction timed out after 60 seconds.")
        except subprocess.CalledProcessError as e:
            logger.error(f"FFmpeg extract audio error: {e.stderr}")
            raise RuntimeError(f"Failed to extract audio stream: {e.stderr}")

    @staticmethod
    def combine_audio_video(
        original_video_path: str,
        cleaned_audio_path: str,
        output_video_path: str,
        audio_bitrate: str = None
    ) -> str:
        """
        Combine original video stream with cleaned audio track.
        First attempts direct video stream copy (-c:v copy).
        If container/codec makes stream copy impossible, falls back to high-quality re-encoding (-c:v libx264 -crf 18).
        """
        if audio_bitrate is None:
            audio_bitrate = settings.AUDIO_BITRATE

        # Attempt 1: Stream copy original video stream
        cmd = [
            settings.FFMPEG_PATH,
            "-y",
            "-i", original_video_path,
            "-i", cleaned_audio_path,
            "-c:v", "copy",  # Stream copy original video!
            "-c:a", "aac",
            "-b:a", audio_bitrate,
            "-map", "0:v:0",
            "-map", "1:a:0",
            "-shortest",
            "-movflags", "+faststart",
            output_video_path
        ]

        logger.info(f"Combining video + audio with stream copy: {' '.join(cmd)}")
        try:
            res = subprocess.run(cmd, capture_output=True, text=True, check=True, timeout=120)
            if os.path.exists(output_video_path) and os.path.getsize(output_video_path) > 0:
                return output_video_path
        except subprocess.TimeoutExpired:
            logger.error(f"Stream copy timed out for {original_video_path}")
            raise RuntimeError("Video rebuilding timed out after 120 seconds.")
        except subprocess.CalledProcessError as e:
            logger.warning(f"Stream copy failed for {original_video_path}: {e.stderr}. Attempting fallback video encode.")

        # Attempt 2: Fallback re-encode video stream preserving quality
        fallback_cmd = [
            settings.FFMPEG_PATH,
            "-y",
            "-i", original_video_path,
            "-i", cleaned_audio_path,
            "-c:v", "libx264",
            "-preset", "fast",
            "-crf", "18",
            "-c:a", "aac",
            "-b:a", audio_bitrate,
            "-map", "0:v:0",
            "-map", "1:a:0",
            "-shortest",
            "-movflags", "+faststart",
            output_video_path
        ]

        logger.info(f"Combining video + audio with fallback encode: {' '.join(fallback_cmd)}")
        try:
            res = subprocess.run(fallback_cmd, capture_output=True, text=True, check=True, timeout=180)
            if not os.path.exists(output_video_path) or os.path.getsize(output_video_path) == 0:
                raise RuntimeError("Rebuilding video produced an empty output file.")
            return output_video_path
        except subprocess.TimeoutExpired:
            logger.error(f"Video fallback encoding timed out for {original_video_path}")
            raise RuntimeError("Video encoding timed out after 180 seconds.")
        except subprocess.CalledProcessError as e:
            logger.error(f"FFmpeg combine video error: {e.stderr}")
            raise RuntimeError(f"Failed to combine video and audio: {e.stderr}")

    @staticmethod
    def export_audio(
        cleaned_wav_path: str,
        output_audio_path: str,
        audio_bitrate: str = None
    ) -> str:
        """
        Export cleaned PCM WAV audio to target output file format (WAV or MP3).
        """
        if audio_bitrate is None:
            audio_bitrate = settings.AUDIO_BITRATE

        ext = os.path.splitext(output_audio_path)[1].lower()

        if ext == ".mp3":
            cmd = [
                settings.FFMPEG_PATH,
                "-y",
                "-i", cleaned_wav_path,
                "-c:a", "libmp3lame",
                "-b:a", audio_bitrate,
                output_audio_path
            ]
            logger.info(f"Exporting MP3 audio: {' '.join(cmd)}")
            try:
                subprocess.run(cmd, capture_output=True, text=True, check=True, timeout=60)
            except subprocess.TimeoutExpired:
                logger.error(f"MP3 export timed out for {cleaned_wav_path}")
                raise RuntimeError("MP3 audio export timed out.")
            except subprocess.CalledProcessError as e:
                logger.error(f"FFmpeg MP3 export error: {e.stderr}")
                raise RuntimeError(f"Failed to export MP3 audio: {e.stderr}")
        else:
            # WAV export
            cmd = [
                settings.FFMPEG_PATH,
                "-y",
                "-i", cleaned_wav_path,
                "-acodec", "pcm_s16le",
                output_audio_path
            ]
            logger.info(f"Exporting WAV audio: {' '.join(cmd)}")
            try:
                subprocess.run(cmd, capture_output=True, text=True, check=True, timeout=60)
            except subprocess.TimeoutExpired:
                logger.error(f"WAV export timed out for {cleaned_wav_path}")
                raise RuntimeError("WAV audio export timed out.")
            except subprocess.CalledProcessError as e:
                logger.error(f"FFmpeg WAV export error: {e.stderr}")
                # Fallback to file copy
                shutil.copyfile(cleaned_wav_path, output_audio_path)

        if not os.path.exists(output_audio_path) or os.path.getsize(output_audio_path) == 0:
            raise RuntimeError("Audio export produced an empty output file.")

        return output_audio_path

    @staticmethod
    def process_audio_pipeline(
        input_wav_path: str,
        output_wav_path: str,
        filter_complex_str: str
    ) -> str:
        """
        Run multi-stage FFmpeg native audio filtergraph on input WAV file.
        """
        cmd = [
            settings.FFMPEG_PATH,
            "-y",
            "-i", input_wav_path,
            "-af", filter_complex_str,
            "-acodec", "pcm_s16le",
            "-ar", "48000",
            output_wav_path
        ]

        logger.info(f"Running FFmpeg audio pipeline: {' '.join(cmd)}")
        try:
            res = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                check=True,
                timeout=120
            )
            if not os.path.exists(output_wav_path) or os.path.getsize(output_wav_path) == 0:
                raise RuntimeError("Audio pipeline produced an empty output file.")
            return output_wav_path
        except subprocess.TimeoutExpired:
            logger.error(f"FFmpeg audio pipeline timed out for {input_wav_path}")
            raise RuntimeError("Audio noise reduction filter timed out after 120 seconds.")
        except subprocess.CalledProcessError as e:
            logger.error(f"FFmpeg audio pipeline execution failed: {e.stderr}")
            raise RuntimeError(f"FFmpeg audio filter execution failed: {e.stderr}")

ffmpeg_service = FFmpegService()
