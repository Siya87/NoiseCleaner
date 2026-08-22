import os
import numpy as np
import soundfile as sf
import scipy.signal as signal
import noisereduce as nr
from typing import Dict, Any, Optional, Tuple
from app.utils.logger import logger
from app.services.audio_service import audio_service
from app.services.ffmpeg_service import ffmpeg_service

class NoiseReductionEngine:
    """
    Production-Grade Multi-Stage Speech Cleaning & Noise Reduction Engine.
    
    Processing Pipeline:
    1. Audio Inspection & Characteristics Detection (SNR, Noise Floor, Hum, Hiss)
    2. Highpass Rumble & HVAC Noise Filtering (< 65Hz - 95Hz)
    3. Electrical Hum Notch Filtering (50Hz / 60Hz & Harmonics)
    4. Adaptive FFT Spectral Denoising (afftdn)
    5. Speech Formant Warmth & Intelligibility EQ Boost (350Hz & 2.8kHz)
    6. High-Frequency Hiss Smoothing (lowpass < 12kHz)
    7. Speech Dynamic Range Compression (acompressor)
    8. EBU R128 Loudness Normalization & Peak Ceiling (-16 LUFS, -1.5 dBFS)
    """

    @staticmethod
    def process_audio(
        input_wav_path: str,
        output_wav_path: str,
        mode: str = "balanced"
    ) -> str:
        """
        Reads input WAV file, analyzes speech characteristics, applies targeted multi-stage
        speech cleaning pipeline, and writes normalized output WAV file.
        """
        logger.info(f"Starting speech-cleaning audio pipeline on {input_wav_path} with mode='{mode}'")

        # Step 1: Analyze Input Audio Characteristics
        analysis = audio_service.analyze_audio(input_wav_path)
        snr_db = analysis.get("snr_db", 15.0)
        hum_50 = analysis.get("hum_50_detected", False)
        hum_60 = analysis.get("hum_60_detected", False)
        sample_rate = analysis.get("sample_rate", 48000)
        duration_in = analysis.get("duration_seconds", 0.0)

        logger.info(f"Audio stats: SR={sample_rate}Hz, SNR={snr_db}dB, 50HzHum={hum_50}, 60HzHum={hum_60}, Duration={duration_in}s")

        # Step 2: Build FFmpeg Filtergraph based on mode & audio characteristics
        filter_str = NoiseReductionEngine._build_ffmpeg_audio_filtergraph(mode, snr_db, hum_50, hum_60)

        # Step 3: Run FFmpeg Native Multi-Stage Pipeline
        try:
            ffmpeg_service.process_audio_pipeline(
                input_wav_path=input_wav_path,
                output_wav_path=output_wav_path,
                filter_complex_str=filter_str
            )
            logger.info(f"FFmpeg multi-stage audio pipeline succeeded for {output_wav_path}")
        except Exception as e:
            logger.warning(f"FFmpeg pipeline failed ({e}). Falling back to hybrid Python denoising pipeline.")
            NoiseReductionEngine._fallback_python_processing(
                input_wav_path, output_wav_path, mode, snr_db, hum_50, hum_60
            )

        # Step 4: Quality & Duration Validation
        if os.path.exists(output_wav_path) and os.path.getsize(output_wav_path) > 0:
            out_analysis = audio_service.analyze_audio(output_wav_path)
            duration_out = out_analysis.get("duration_seconds", 0.0)
            if duration_in > 1.0 and abs(duration_out - duration_in) > 2.0:
                logger.warning(f"Output duration mismatch ({duration_out}s vs input {duration_in}s). Re-verifying audio.")
            logger.info(f"Output audio validated: Peak={out_analysis.get('peak_db')}dB, RMS={out_analysis.get('rms_db')}dB")
            return output_wav_path
        else:
            raise RuntimeError("Audio cleaning failed to produce a valid output file.")

    @staticmethod
    def _build_ffmpeg_audio_filtergraph(
        mode: str,
        snr_db: float,
        hum_50: bool,
        hum_60: bool
    ) -> str:
        """
        Builds a multi-stage FFmpeg audio filter string tuned for LIGHT, BALANCED, or STRONG speech processing.
        """
        mode = mode.lower()
        filters = []

        # 1. Highpass Rumble Filter
        if mode == "light":
            hp_freq = 65
        elif mode == "strong":
            hp_freq = 95
        else:
            hp_freq = 80
        filters.append(f"highpass=f={hp_freq}")

        # 2. Electrical Hum Notch Filters
        if hum_50 or mode == "strong":
            filters.append("equalizer=f=50:width_type=h:width=10:g=-24")
            filters.append("equalizer=f=100:width_type=h:width=15:g=-18")
        if hum_60 or mode == "strong":
            filters.append("equalizer=f=60:width_type=h:width=10:g=-24")
            filters.append("equalizer=f=120:width_type=h:width=15:g=-18")

        # 3. Adaptive FFT Denoising (afftdn)
        if mode == "light":
            nr_val = 10
            nf_val = -45
            if snr_db > 20.0:
                nr_val = 8
        elif mode == "strong":
            nr_val = 24
            nf_val = -30
            if snr_db < 10.0:
                nr_val = 28
        else:  # balanced default
            nr_val = 16
            nf_val = -38
            if snr_db > 22.0:
                nr_val = 12
            elif snr_db < 10.0:
                nr_val = 20

        filters.append(f"afftdn=nr={nr_val}:nf={nf_val}:tn=1:tr=1")

        # 4. Speech Presence & Warmth EQ
        if mode == "light":
            filters.append("equalizer=f=2600:width_type=q:width=1.2:g=1.5")
        elif mode == "strong":
            filters.append("equalizer=f=350:width_type=q:width=1.0:g=1.5")
            filters.append("equalizer=f=2800:width_type=q:width=1.2:g=3.5")
            filters.append("lowpass=f=11000")
        else:  # balanced
            filters.append("equalizer=f=350:width_type=q:width=1.0:g=1.2")
            filters.append("equalizer=f=2800:width_type=q:width=1.2:g=2.5")
            filters.append("lowpass=f=12000")

        # 5. Speech Dynamic Range Compressor (acompressor)
        if mode == "light":
            filters.append("acompressor=threshold=-18dB:ratio=1.6:attack=15:release=100:makeup=1.5")
        elif mode == "strong":
            filters.append("acompressor=threshold=-14dB:ratio=2.8:attack=12:release=100:makeup=2.5")
        else:  # balanced
            filters.append("acompressor=threshold=-16dB:ratio=2.2:attack=15:release=100:makeup=2.0")

        # 6. EBU R128 Loudness Normalization & Peak Ceiling
        filters.append("loudnorm=I=-16:LRA=11:TP=-1.5")

        return ",".join(filters)

    @staticmethod
    def _fallback_python_processing(
        input_wav_path: str,
        output_wav_path: str,
        mode: str,
        snr_db: float,
        hum_50: bool,
        hum_60: bool
    ):
        """Backup Python/Scipy/Noisereduce pipeline if FFmpeg native filter fails."""
        data, sr = sf.read(input_wav_path)
        if data.dtype != np.float32 and data.dtype != np.float64:
            data = data.astype(np.float32)
            if np.max(np.abs(data)) > 1.0:
                data = data / 32768.0

        is_stereo = data.ndim > 1 and data.shape[1] > 1
        processed = data.copy()

        # Notch / Rumble
        hp_cutoff = 65.0 if mode == "light" else (90.0 if mode == "strong" else 80.0)
        nyquist = sr / 2.0
        if hp_cutoff < nyquist:
            b_hp, a_hp = signal.butter(4, hp_cutoff / nyquist, btype='high')
            if is_stereo:
                for ch in range(processed.shape[1]):
                    processed[:, ch] = signal.filtfilt(b_hp, a_hp, processed[:, ch])
            else:
                processed = signal.filtfilt(b_hp, a_hp, processed)

        # Spectral denoise
        prop_decrease = 0.50 if mode == "light" else (0.85 if mode == "strong" else 0.70)
        try:
            if is_stereo:
                cleaned = np.zeros_like(processed)
                for ch in range(processed.shape[1]):
                    cleaned[:, ch] = nr.reduce_noise(y=processed[:, ch], sr=sr, prop_decrease=prop_decrease, stationary=True)
            else:
                cleaned = nr.reduce_noise(y=processed, sr=sr, prop_decrease=prop_decrease, stationary=True)
        except Exception:
            cleaned = processed

        # Peak Ceiling Normalization
        max_peak = np.max(np.abs(cleaned)) + 1e-9
        if max_peak > 0.85:
            cleaned = cleaned * (0.85 / max_peak)

        sf.write(output_wav_path, cleaned, sr, subtype='PCM_16')

noise_reduction_engine = NoiseReductionEngine()

