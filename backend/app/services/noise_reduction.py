import numpy as np
import soundfile as sf
import scipy.signal as signal
import noisereduce as nr
from app.utils.logger import logger

class NoiseReductionEngine:
    """
    Production-grade Spectral Noise Reduction & Speech Enhancement Engine.
    Processes 16-bit / 32-bit float audio WAV files.
    """

    @staticmethod
    def process_audio(
        input_wav_path: str,
        output_wav_path: str,
        mode: str = "balanced"
    ) -> str:
        """
        Reads input WAV file, applies mode-specific noise reduction, voice enhancement,
        and LUFS/RMS loudness normalization, then writes output WAV file.
        """
        logger.info(f"Starting noise reduction on {input_wav_path} with mode='{mode}'")
        
        data, sr = sf.read(input_wav_path)
        
        # Ensure floating point format for precision processing [-1.0, 1.0]
        if data.dtype != np.float32 and data.dtype != np.float64:
            data = data.astype(np.float32)
            if np.max(np.abs(data)) > 1.0:
                data = data / 32768.0

        is_stereo = data.ndim > 1 and data.shape[1] > 1

        # Configure parameters based on processing mode
        if mode == "light":
            prop_decrease = 0.65
            n_std_thresh_stationary = 1.8
            highpass_cutoff = 60.0
            stationary = True
        elif mode == "strong":
            prop_decrease = 0.95
            n_std_thresh_stationary = 1.1
            highpass_cutoff = 100.0
            stationary = True
        else:  # default: balanced
            prop_decrease = 0.85
            n_std_thresh_stationary = 1.4
            highpass_cutoff = 80.0
            stationary = True

        # Step 1: Highpass Filter for low-frequency rumble (Fan, AC, Electrical hum)
        try:
            nyquist = sr / 2.0
            if highpass_cutoff < nyquist:
                b, a = signal.butter(4, highpass_cutoff / nyquist, btype='high')
                if is_stereo:
                    for ch in range(data.shape[1]):
                        data[:, ch] = signal.filtfilt(b, a, data[:, ch])
                else:
                    data = signal.filtfilt(b, a, data)
        except Exception as e:
            logger.warning(f"Highpass filter failed: {e}")

        # Step 2: Spectral Noise Reduction via stationary noise profiling
        try:
            if is_stereo:
                # Process left and right channels independently
                cleaned = np.zeros_like(data)
                for ch in range(data.shape[1]):
                    cleaned[:, ch] = nr.reduce_noise(
                        y=data[:, ch],
                        sr=sr,
                        prop_decrease=prop_decrease,
                        n_std_thresh_stationary=n_std_thresh_stationary,
                        stationary=stationary,
                        use_torch=False
                    )
            else:
                cleaned = nr.reduce_noise(
                    y=data,
                    sr=sr,
                    prop_decrease=prop_decrease,
                    n_std_thresh_stationary=n_std_thresh_stationary,
                    stationary=stationary,
                    use_torch=False
                )
        except Exception as e:
            logger.error(f"Spectral noise reduction failed: {e}. Falling back to filtered audio.")
            cleaned = data

        # Step 3: Gentle Voice Enhancement (Soft Limiter / Compression)
        cleaned = NoiseReductionEngine._apply_gentle_compression(cleaned)

        # Step 4: Loudness Normalization (~ -16 LUFS / -16 dBFS RMS with -1.5 dB peak ceiling)
        normalized = NoiseReductionEngine._normalize_loudness(cleaned, target_rms_db=-16.0, max_peak_db=-1.5)

        # Write output 16-bit PCM WAV
        sf.write(output_wav_path, normalized, sr, subtype='PCM_16')
        logger.info(f"Successfully saved cleaned audio to {output_wav_path}")
        return output_wav_path

    @staticmethod
    def _apply_gentle_compression(audio: np.ndarray, threshold_db: float = -12.0, ratio: float = 2.0) -> np.ndarray:
        """Applies soft dynamic range compression to keep speech intelligible."""
        amplitude_threshold = 10 ** (threshold_db / 20.0)
        abs_audio = np.abs(audio)
        mask = abs_audio > amplitude_threshold
        
        output = audio.copy()
        if np.any(mask):
            # Soft knee compression
            excess_db = 20.0 * np.log10(np.maximum(abs_audio[mask], 1e-7) / amplitude_threshold)
            compressed_db = excess_db / ratio
            gain_factor = (10 ** (compressed_db / 20.0)) * amplitude_threshold / np.maximum(abs_audio[mask], 1e-7)
            output[mask] = audio[mask] * gain_factor

        return output

    @staticmethod
    def _normalize_loudness(audio: np.ndarray, target_rms_db: float = -16.0, max_peak_db: float = -1.5) -> np.ndarray:
        """
        Normalizes speech audio to target RMS level (~-16 LUFS equivalent)
        while respecting max peak ceiling to prevent clipping.
        """
        rms = np.sqrt(np.mean(np.square(audio)) + 1e-9)
        if rms < 1e-5:  # Audio is essentially silent, avoid amplifying noise
            return audio

        current_rms_db = 20.0 * np.log10(rms)
        gain_db = target_rms_db - current_rms_db
        # Limit max gain boost to +12 dB to prevent amplifying quiet noise floor
        gain_db = min(gain_db, 12.0)
        gain = 10 ** (gain_db / 20.0)

        scaled = audio * gain

        # Peak limiting (-1.5 dB ceiling = 0.841 amplitude)
        max_peak = np.max(np.abs(scaled))
        max_peak_allowed = 10 ** (max_peak_db / 20.0)
        if max_peak > max_peak_allowed:
            scaled = scaled * (max_peak_allowed / max_peak)

        return scaled

noise_reduction_engine = NoiseReductionEngine()
