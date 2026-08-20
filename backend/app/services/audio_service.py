import numpy as np
import soundfile as sf
from typing import Dict, Any
from app.utils.logger import logger

class AudioService:
    @staticmethod
    def analyze_audio(wav_path: str) -> Dict[str, Any]:
        """
        Analyze WAV audio stats: duration, sample rate, channels, peak level, RMS level, approximate noise floor.
        """
        try:
            data, sr = sf.read(wav_path)
            duration = len(data) / float(sr)
            channels = 1 if data.ndim == 1 else data.shape[1]

            peak_amplitude = float(np.max(np.abs(data)))
            peak_db = 20.0 * np.log10(peak_amplitude + 1e-9)

            rms_amplitude = float(np.sqrt(np.mean(np.square(data)) + 1e-9))
            rms_db = 20.0 * np.log10(rms_amplitude + 1e-9)

            # Approximate noise floor using lowest 10% percentile of 50ms window energy
            frame_len = int(sr * 0.05)
            if len(data) > frame_len:
                if data.ndim > 1:
                    mono_data = np.mean(data, axis=1)
                else:
                    mono_data = data
                
                num_frames = len(mono_data) // frame_len
                frames = mono_data[:num_frames * frame_len].reshape(num_frames, frame_len)
                frame_rms = np.sqrt(np.mean(np.square(frames), axis=1) + 1e-9)
                noise_floor_rms = np.percentile(frame_rms, 10)
                noise_floor_db = float(20.0 * np.log10(noise_floor_rms + 1e-9))
            else:
                noise_floor_db = rms_db - 20.0

            return {
                "sample_rate": sr,
                "channels": channels,
                "duration_seconds": round(duration, 2),
                "peak_db": round(peak_db, 2),
                "rms_db": round(rms_db, 2),
                "estimated_noise_floor_db": round(noise_floor_db, 2)
            }
        except Exception as e:
            logger.error(f"Failed to analyze audio WAV {wav_path}: {e}")
            return {
                "sample_rate": 48000,
                "channels": 2,
                "duration_seconds": 0.0,
                "peak_db": -99.0,
                "rms_db": -99.0,
                "estimated_noise_floor_db": -99.0
            }

audio_service = AudioService()
