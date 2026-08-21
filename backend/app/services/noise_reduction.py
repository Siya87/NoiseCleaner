import numpy as np
import soundfile as sf
import scipy.signal as signal
import noisereduce as nr
from typing import Dict, Any, Optional
from app.utils.logger import logger
from app.services.audio_service import audio_service

class NoiseReductionEngine:
    """
    Adaptive Speech-Preserving Background Noise Reduction & Enhancement Engine.
    Combines adaptive spectral denoising, targeted hum notch filtering, speech formant
    preservation, presence EQ, dynamic compression, and loudness normalization.
    """

    @staticmethod
    def process_audio(
        input_wav_path: str,
        output_wav_path: str,
        mode: str = "balanced"
    ) -> str:
        """
        Reads input WAV file, performs adaptive audio analysis, applies targeted noise
        reduction and speech enhancement, and writes normalized output WAV file.
        """
        logger.info(f"Starting adaptive noise reduction on {input_wav_path} with mode='{mode}'")

        try:
            data, sr = sf.read(input_wav_path)
        except Exception as e:
            logger.error(f"Failed to read input audio {input_wav_path}: {e}")
            raise RuntimeError(f"Could not read audio file: {e}")

        # Ensure float32 range [-1.0, 1.0]
        if data.dtype != np.float32 and data.dtype != np.float64:
            data = data.astype(np.float32)
            if np.max(np.abs(data)) > 1.0:
                data = data / 32768.0

        is_stereo = data.ndim > 1 and data.shape[1] > 1

        # Step 1: Analyze Audio Characteristics (SNR, Noise Floor, Hum, Hiss)
        analysis = audio_service.analyze_audio(input_wav_path)
        snr_db = analysis.get("snr_db", 15.0)
        hum_50 = analysis.get("hum_50_detected", False)
        hum_60 = analysis.get("hum_60_detected", False)
        logger.info(f"Audio analysis: SNR={snr_db}dB, 50HzHum={hum_50}, 60HzHum={hum_60}")

        # Step 2: Compute Adaptive Processing Parameters
        prop_decrease, n_std_thresh, highpass_cutoff = NoiseReductionEngine._compute_adaptive_params(mode, snr_db)
        logger.info(f"Adaptive parameters: prop_decrease={prop_decrease:.2f}, n_std_thresh={n_std_thresh:.2f}, highpass_cutoff={highpass_cutoff}Hz")

        # Copy array for processing
        processed = data.copy()

        # Step 3: Low-Frequency Rumble & Electrical Hum Notch Filtering
        processed = NoiseReductionEngine._apply_notch_and_rumble_filters(
            processed, sr, highpass_cutoff, hum_50, hum_60, is_stereo
        )

        # Step 4: Adaptive Spectral Noise Reduction & Speech Preservation
        try:
            cleaned = NoiseReductionEngine._apply_adaptive_spectral_denoise(
                processed, sr, prop_decrease, n_std_thresh, is_stereo
            )
            
            # Step 5: Speech-Band Protection Blend (preserve 300Hz - 3400Hz warmth)
            cleaned = NoiseReductionEngine._apply_speech_band_protection(
                original=processed, cleaned=cleaned, sr=sr, is_stereo=is_stereo, blend_ratio=0.12 if mode != "strong" else 0.05
            )
        except Exception as e:
            logger.error(f"Spectral denoising failed: {e}. Falling back to filtered audio.")
            cleaned = processed

        # Step 6: Speech Presence EQ (Enhance 1.5kHz - 3.5kHz vocal clarity)
        try:
            cleaned = NoiseReductionEngine._apply_speech_presence_eq(cleaned, sr, is_stereo)
        except Exception as e:
            logger.warning(f"Speech presence EQ failed: {e}")

        # Step 7: Gentle Dynamic Range Compression
        cleaned = NoiseReductionEngine._apply_gentle_compression(cleaned)

        # Step 8: Loudness Normalization (-16 LUFS / -16 dBFS RMS, -1.5 dB peak ceiling)
        normalized = NoiseReductionEngine._normalize_loudness(cleaned, target_rms_db=-16.0, max_peak_db=-1.5)

        # Write output 16-bit PCM WAV
        sf.write(output_wav_path, normalized, sr, subtype='PCM_16')
        logger.info(f"Successfully saved clean audio to {output_wav_path}")
        return output_wav_path

    @staticmethod
    def _compute_adaptive_params(mode: str, snr_db: float):
        """
        Dynamically adapts noise reduction strength based on Speech-to-Noise Ratio (SNR).
        Prevents over-processing clean audio and protects speech clarity.
        """
        if mode == "light":
            base_prop = 0.50
            n_std = 2.0
            highpass = 50.0
            if snr_db > 20.0:
                base_prop = 0.35  # Clean audio: minimal denoising to protect speech
            elif snr_db < 10.0:
                base_prop = 0.60
        elif mode == "strong":
            base_prop = 0.88
            n_std = 1.2
            highpass = 85.0
            if snr_db > 20.0:
                base_prop = 0.75
            elif snr_db < 10.0:
                base_prop = 0.92
        else:  # default: balanced
            base_prop = 0.75
            n_std = 1.5
            highpass = 70.0
            if snr_db > 20.0:
                base_prop = 0.58  # Clean audio: reduce strength
            elif snr_db < 10.0:
                base_prop = 0.82  # Noisy audio: adaptively increase strength

        return base_prop, n_std, highpass

    @staticmethod
    def _apply_notch_and_rumble_filters(
        audio: np.ndarray, sr: int, highpass_cutoff: float, hum_50: bool, hum_60: bool, is_stereo: bool
    ) -> np.ndarray:
        """Applies Butterworth highpass filter for rumble and IIR notch filters for electrical hum."""
        nyquist = sr / 2.0
        out = audio.copy()

        # Highpass filter for rumble / AC room noise
        if highpass_cutoff < nyquist:
            b_hp, a_hp = signal.butter(4, highpass_cutoff / nyquist, btype='high')
            if is_stereo:
                for ch in range(out.shape[1]):
                    out[:, ch] = signal.filtfilt(b_hp, a_hp, out[:, ch])
            else:
                out = signal.filtfilt(b_hp, a_hp, out)

        # Targeted notch filters for 50Hz / 60Hz hum harmonics
        notch_freqs = []
        if hum_50:
            notch_freqs.extend([50.0, 100.0])
        if hum_60:
            notch_freqs.extend([60.0, 120.0])

        for freq in notch_freqs:
            if freq < nyquist:
                b_n, a_n = signal.iirnotch(freq, Q=30.0, fs=sr)
                if is_stereo:
                    for ch in range(out.shape[1]):
                        out[:, ch] = signal.filtfilt(b_n, a_n, out[:, ch])
                else:
                    out = signal.filtfilt(b_n, a_n, out)

        return out

    @staticmethod
    def _apply_adaptive_spectral_denoise(
        audio: np.ndarray, sr: int, prop_decrease: float, n_std_thresh: float, is_stereo: bool
    ) -> np.ndarray:
        """Applies adaptive spectral noise reduction per channel."""
        if is_stereo:
            cleaned = np.zeros_like(audio)
            for ch in range(audio.shape[1]):
                cleaned[:, ch] = nr.reduce_noise(
                    y=audio[:, ch],
                    sr=sr,
                    prop_decrease=prop_decrease,
                    n_std_thresh_stationary=n_std_thresh,
                    stationary=True,
                    use_torch=False
                )
            return cleaned
        else:
            return nr.reduce_noise(
                y=audio,
                sr=sr,
                prop_decrease=prop_decrease,
                n_std_thresh_stationary=n_std_thresh,
                stationary=True,
                use_torch=False
            )

    @staticmethod
    def _apply_speech_band_protection(
        original: np.ndarray, cleaned: np.ndarray, sr: int, is_stereo: bool, blend_ratio: float = 0.10
    ) -> np.ndarray:
        """
        Protects speech core frequencies (300 Hz - 3400 Hz) from metallic over-denoising
        by blending back a subtle fraction of natural vocal warmth.
        """
        nyquist = sr / 2.0
        if 3400.0 >= nyquist:
            return cleaned

        b_bp, a_bp = signal.butter(2, [300.0 / nyquist, 3400.0 / nyquist], btype='bandpass')
        
        if is_stereo:
            protected = cleaned.copy()
            for ch in range(original.shape[1]):
                speech_orig = signal.filtfilt(b_bp, a_bp, original[:, ch])
                speech_clean = signal.filtfilt(b_bp, a_bp, cleaned[:, ch])
                diff = speech_orig - speech_clean
                protected[:, ch] += blend_ratio * diff
            return protected
        else:
            speech_orig = signal.filtfilt(b_bp, a_bp, original)
            speech_clean = signal.filtfilt(b_bp, a_bp, cleaned)
            diff = speech_orig - speech_clean
            return cleaned + (blend_ratio * diff)

    @staticmethod
    def _apply_speech_presence_eq(audio: np.ndarray, sr: int, is_stereo: bool, center_freq: float = 2500.0, gain_db: float = 1.5) -> np.ndarray:
        """
        Applies a subtle parametric EQ peak boost in the 1.5kHz - 3.5kHz range to restore speech presence.
        """
        nyquist = sr / 2.0
        if center_freq >= nyquist:
            return audio

        # Bandpass filter around 2.5kHz
        low = 1500.0 / nyquist
        high = 3500.0 / nyquist
        b, a = signal.butter(2, [low, high], btype='bandpass')
        gain_factor = (10 ** (gain_db / 20.0)) - 1.0

        if is_stereo:
            out = audio.copy()
            for ch in range(audio.shape[1]):
                vocal_band = signal.filtfilt(b, a, audio[:, ch])
                out[:, ch] += vocal_band * gain_factor
            return out
        else:
            vocal_band = signal.filtfilt(b, a, audio)
            return audio + (vocal_band * gain_factor)

    @staticmethod
    def _apply_gentle_compression(audio: np.ndarray, threshold_db: float = -14.0, ratio: float = 1.8) -> np.ndarray:
        """Applies soft dynamic range compression to preserve consistent speech clarity."""
        amplitude_threshold = 10 ** (threshold_db / 20.0)
        abs_audio = np.abs(audio)
        mask = abs_audio > amplitude_threshold

        output = audio.copy()
        if np.any(mask):
            excess_db = 20.0 * np.log10(np.maximum(abs_audio[mask], 1e-7) / amplitude_threshold)
            compressed_db = excess_db / ratio
            gain_factor = (10 ** (compressed_db / 20.0)) * amplitude_threshold / np.maximum(abs_audio[mask], 1e-7)
            output[mask] = audio[mask] * gain_factor

        return output

    @staticmethod
    def _normalize_loudness(audio: np.ndarray, target_rms_db: float = -16.0, max_peak_db: float = -1.5) -> np.ndarray:
        """
        Normalizes speech audio to target RMS level (-16 dBFS)
        while enforcing peak ceiling (-1.5 dBFS) to prevent clipping.
        """
        rms = np.sqrt(np.mean(np.square(audio)) + 1e-9)
        if rms < 1e-5:  # Essentially silent audio
            return audio

        current_rms_db = 20.0 * np.log10(rms)
        gain_db = target_rms_db - current_rms_db
        # Limit gain boost to +12 dB max
        gain_db = min(gain_db, 12.0)
        gain = 10 ** (gain_db / 20.0)

        scaled = audio * gain

        # Peak ceiling protection
        max_peak = np.max(np.abs(scaled))
        max_peak_allowed = 10 ** (max_peak_db / 20.0)
        if max_peak > max_peak_allowed:
            scaled = scaled * (max_peak_allowed / max_peak)

        return scaled

noise_reduction_engine = NoiseReductionEngine()
