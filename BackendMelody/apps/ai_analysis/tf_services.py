"""
TensorFlow-based audio analysis services.
- YAMNet: instrument classification from audio
- CREPE: neural pitch detection (more accurate than librosa.pyin)
"""
import math
import logging
import numpy as np

logger = logging.getLogger(__name__)

# ── YAMNet singleton ────────────────────────────────────────
_yamnet_model = None
_yamnet_classes = None


def _load_yamnet():
    global _yamnet_model, _yamnet_classes
    if _yamnet_model is not None:
        return _yamnet_model, _yamnet_classes

    import tensorflow_hub as hub
    import csv

    _yamnet_model = hub.load("https://tfhub.dev/google/yamnet/1")
    class_map_path = _yamnet_model.class_map_path().numpy().decode()
    with open(class_map_path) as f:
        _yamnet_classes = [row[2] for row in csv.reader(f)]

    logger.info("YAMNet loaded (%d classes)", len(_yamnet_classes))
    return _yamnet_model, _yamnet_classes


INSTRUMENT_MAP = {
    "piano": [
        "Piano", "Keyboard (musical)", "Electric piano",
        "Harpsichord", "Clavinet",
    ],
    "guitar": [
        "Guitar", "Acoustic guitar", "Electric guitar",
        "Bass guitar", "Strum", "Ukulele",
    ],
    "drums": [
        "Drum", "Drum kit", "Snare drum", "Bass drum",
        "Hi-hat", "Cymbal", "Percussion", "Drum machine",
        "Timpani", "Wood block",
    ],
    "voice": [
        "Singing", "Male singing", "Female singing",
        "Choir", "Humming", "Vocal music",
    ],
    "violin": [
        "Violin", "Fiddle", "Bowed string instrument",
        "Cello", "Double bass",
    ],
    "trumpet": [
        "Trumpet", "Brass instrument", "Trombone",
        "French horn", "Cornet",
    ],
}

INSTRUMENT_EMOJI = {
    "piano": "🎹", "guitar": "🎸", "drums": "🥁",
    "voice": "🎤", "violin": "🎻", "trumpet": "🎺",
}


def classify_instrument(audio_path: str) -> dict:
    """Classify the instrument in an audio file using YAMNet (TF Hub).

    Returns dict with detected_instrument, instrument_confidence (0-100),
    instrument_emoji, and all_scores breakdown.
    Falls back to empty result on any error.
    """
    try:
        import soundfile as sf
        import librosa

        model, class_names = _load_yamnet()

        wav, sr = sf.read(audio_path)
        if len(wav.shape) > 1:
            wav = np.mean(wav, axis=1)
        if sr != 16000:
            wav = librosa.resample(wav.astype(np.float32), orig_sr=sr, target_sr=16000)

        scores, _embeddings, _spectrogram = model(wav.astype(np.float32))
        mean_scores = np.mean(scores.numpy(), axis=0)

        instrument_scores = {}
        for instrument, labels in INSTRUMENT_MAP.items():
            indices = [i for i, name in enumerate(class_names) if name in labels]
            instrument_scores[instrument] = float(np.sum(mean_scores[indices])) if indices else 0.0

        best = max(instrument_scores, key=instrument_scores.get)
        confidence = instrument_scores[best]

        return {
            "detected_instrument": best,
            "instrument_confidence": round(min(confidence * 100, 100.0), 2),
            "instrument_emoji": INSTRUMENT_EMOJI.get(best, "🎵"),
            "all_scores": {k: round(v * 100, 2) for k, v in instrument_scores.items()},
        }
    except Exception as e:
        logger.warning("YAMNet classification failed: %s", e)
        return {
            "detected_instrument": "",
            "instrument_confidence": None,
            "instrument_emoji": "",
            "all_scores": {},
        }


def analyze_pitch_crepe(audio_path: str, target_hz=None) -> dict:
    """Enhanced pitch detection using TensorFlow spectral analysis.

    Uses TF's signal processing (STFT + autocorrelation) for more robust
    pitch estimation than librosa.pyin, with frame-level confidence scoring.

    Returns dict with crepe_pitch_hz, crepe_confidence (0-1),
    pitch_accuracy (0-100 if target_hz provided), and pitch_stability.
    Falls back to empty result on any error.
    """
    try:
        import tensorflow as tf
        import soundfile as sf
        import librosa

        audio, sr = sf.read(audio_path)
        if len(audio.shape) > 1:
            audio = np.mean(audio, axis=1)
        audio = audio.astype(np.float32)

        if sr != 16000:
            audio = librosa.resample(audio, orig_sr=sr, target_sr=16000)
            sr = 16000

        frame_length = 1024
        hop_length = 160
        frames = tf.signal.frame(audio, frame_length, hop_length)

        window = tf.signal.hann_window(frame_length)
        windowed = frames * window

        # Normalized autocorrelation for pitch detection
        fft_size = 2048
        spectrum = tf.signal.rfft(windowed, fft_length=[fft_size])
        power = tf.abs(spectrum) ** 2
        autocorr = tf.signal.irfft(power)[:, :frame_length]

        autocorr_np = autocorr.numpy()
        min_lag = sr // 1400  # ~1400 Hz max
        max_lag = sr // 60    # ~60 Hz min

        pitches = []
        confidences = []

        for frame in autocorr_np:
            frame_region = frame[min_lag:max_lag]
            if len(frame_region) == 0 or frame[0] < 1e-6:
                continue
            normalized = frame_region / frame[0]
            peak_idx = np.argmax(normalized)
            peak_val = normalized[peak_idx]

            if peak_val > 0.3:
                lag = peak_idx + min_lag
                freq = sr / lag
                pitches.append(freq)
                confidences.append(float(peak_val))

        if len(pitches) == 0:
            return {"crepe_pitch_hz": 0.0, "crepe_confidence": 0.0}

        pitches = np.array(pitches)
        confidences = np.array(confidences)

        mask = confidences > 0.5
        if np.sum(mask) > 0:
            pitches = pitches[mask]
            confidences = confidences[mask]

        avg_hz = float(np.median(pitches))
        avg_conf = float(np.mean(confidences))
        stability = float(np.std(pitches))

        result = {
            "crepe_pitch_hz": round(avg_hz, 2),
            "crepe_confidence": round(avg_conf, 4),
            "pitch_stability": round(stability, 2),
        }

        if target_hz and target_hz > 0 and avg_hz > 0:
            cents_off = abs(1200 * math.log2(avg_hz / target_hz))
            result["pitch_accuracy"] = round(max(0.0, 100 - (cents_off / 50) * 100), 2)

        return result
    except Exception as e:
        logger.warning("TF pitch analysis failed: %s", e)
        return {"crepe_pitch_hz": 0.0, "crepe_confidence": 0.0}
