import numpy as np
import soundfile as sf
from scipy import signal
from typing import Dict, Any
from app.utils.logger import logger

class AudioService:
    @staticmethod
    def analyze_audio(wav_path: str) -> Dict[str, Any]:
        """
        Analyze WAV audio stats: duration, sample rate, channels, peak level, RMS level,
        estimated noise floor, speech level, estimated SNR, hum detection, and hiss ratio.
        """
        try:
            data, sr = sf.read(wav_path)
            duration = len(data) / float(sr)
            channels = 1 if data.ndim == 1 else data.shape[1]

            if data.ndim > 1:
                mono = np.mean(data, axis=1)
            else:
                mono = data

            peak_amplitude = float(np.max(np.abs(mono)))
            peak_db = 20.0 * np.log10(peak_amplitude + 1e-9)

            rms_amplitude = float(np.sqrt(np.mean(np.square(mono)) + 1e-9))
            rms_db = 20.0 * np.log10(rms_amplitude + 1e-9)

            # Frame-based noise floor & speech level estimation (50ms window)
            frame_len = int(sr * 0.05)
            if len(mono) > frame_len:
                num_frames = len(mono) // frame_len
                frames = mono[:num_frames * frame_len].reshape(num_frames, frame_len)
                frame_rms = np.sqrt(np.mean(np.square(frames), axis=1) + 1e-9)
                frame_rms_db = 20.0 * np.log10(frame_rms + 1e-9)

                # 10th percentile for noise floor, 90th percentile for speech energy
                noise_floor_db = float(np.percentile(frame_rms_db, 10))
                speech_level_db = float(np.percentile(frame_rms_db, 90))
                snr_db = float(speech_level_db - noise_floor_db)
            else:
                noise_floor_db = rms_db - 20.0
                speech_level_db = peak_db
                snr_db = 15.0

            # Frequency spectral analysis for hum & hiss detection
            freqs, psd = signal.welch(mono, sr, nperseg=min(2048, len(mono)))
            total_power = np.sum(psd) + 1e-9

            # 50 Hz & 60 Hz hum power detection
            hum_50_power = np.sum(psd[(freqs >= 48) & (freqs <= 52)]) + np.sum(psd[(freqs >= 98) & (freqs <= 102)])
            hum_60_power = np.sum(psd[(freqs >= 58) & (freqs <= 62)]) + np.sum(psd[(freqs >= 118) & (freqs <= 122)])
            
            hum_50_detected = (hum_50_power / total_power) > 0.03
            hum_60_detected = (hum_60_power / total_power) > 0.03

            # High-frequency hiss ratio (> 4 kHz energy vs total energy)
            hiss_power = np.sum(psd[freqs > 4000])
            hiss_ratio = float(hiss_power / total_power)

            return {
                "sample_rate": sr,
                "channels": channels,
                "duration_seconds": round(duration, 2),
                "peak_db": round(peak_db, 2),
                "rms_db": round(rms_db, 2),
                "estimated_noise_floor_db": round(noise_floor_db, 2),
                "speech_level_db": round(speech_level_db, 2),
                "snr_db": round(snr_db, 2),
                "hum_50_detected": hum_50_detected,
                "hum_60_detected": hum_60_detected,
                "hiss_ratio": round(hiss_ratio, 4)
            }
        except Exception as e:
            logger.error(f"Failed to analyze audio WAV {wav_path}: {e}")
            return {
                "sample_rate": 48000,
                "channels": 2,
                "duration_seconds": 0.0,
                "peak_db": -99.0,
                "rms_db": -99.0,
                "estimated_noise_floor_db": -99.0,
                "speech_level_db": -99.0,
                "snr_db": 15.0,
                "hum_50_detected": False,
                "hum_60_detected": False,
                "hiss_ratio": 0.0
            }

audio_service = AudioService()
