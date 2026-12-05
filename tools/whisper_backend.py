"""Whisper backend: MLX on Apple Silicon, faster-whisper (CUDA or CPU) everywhere else.

Both return the same shape as mlx_whisper.transcribe:
  {"segments": [{"text": str, "words": [{"word", "start", "end", "probability"}]}]}

Overrides (environment):
  LONGPLAY_WHISPER_BACKEND = mlx | faster-whisper
  LONGPLAY_WHISPER_MODEL   = faster-whisper model name or path (default large-v3-turbo)
  LONGPLAY_WHISPER_DEVICE  = cuda | cpu (default: cuda if it works, else cpu)
"""
import os
import platform
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import FFMPEG  # noqa: E402

SAMPLE_RATE = 16000
MLX_MODEL = "mlx-community/whisper-large-v3-turbo"
FW_MODEL = os.environ.get("LONGPLAY_WHISPER_MODEL", "large-v3-turbo")


def load_audio(path) -> np.ndarray:
    """Decode any audio/video file to mono 16 kHz float32 with ffmpeg."""
    out = subprocess.run([FFMPEG, "-nostdin", "-v", "error", "-i", str(path), "-f", "f32le",
                          "-ac", "1", "-ar", str(SAMPLE_RATE), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()


def _backend() -> str:
    b = os.environ.get("LONGPLAY_WHISPER_BACKEND")
    if b:
        return b
    if sys.platform == "darwin" and platform.machine() == "arm64":
        return "mlx"
    return "faster-whisper"


BACKEND = _backend()
_model = None


def _add_cuda_dlls():
    """Windows: make the pip-installed CUDA libraries (nvidia-cublas-cu12, nvidia-cudnn-cu12) loadable."""
    if os.name != "nt":
        return
    import importlib.util
    spec = importlib.util.find_spec("nvidia")
    for root in (spec.submodule_search_locations or []) if spec else []:
        for lib in ("cublas", "cudnn", "cuda_nvrtc"):
            d = os.path.join(root, lib, "bin")
            if os.path.isdir(d):
                os.add_dll_directory(d)
                os.environ["PATH"] = d + os.pathsep + os.environ.get("PATH", "")


def _fw_model():
    global _model
    if _model is not None:
        return _model
    _add_cuda_dlls()
    from faster_whisper import WhisperModel
    import ctranslate2

    want = os.environ.get("LONGPLAY_WHISPER_DEVICE")
    devices = [want] if want else (["cuda", "cpu"] if ctranslate2.get_cuda_device_count() > 0 else ["cpu"])
    err = None
    for dev in devices:
        try:
            m = WhisperModel(FW_MODEL, device=dev, compute_type="float16" if dev == "cuda" else "int8")
            # CUDA libraries (cuBLAS/cuDNN) load lazily: run a tiny clip so a missing DLL fails here, not mid-file.
            list(m.transcribe(np.zeros(SAMPLE_RATE, dtype=np.float32), language="en")[0])
            print(f"  whisper: faster-whisper {FW_MODEL} on {dev}", flush=True)
            _model = m
            return m
        except Exception as e:  # noqa: BLE001 - fall back to the next device
            err = e
            print(f"  whisper: {dev} unavailable ({str(e).splitlines()[0][:160]})", flush=True)
    raise SystemExit(f"faster-whisper could not start: {err}")


def transcribe(audio: np.ndarray, *, word_timestamps=True, initial_prompt=None, language="en",
               condition_on_previous_text=False) -> dict:
    audio = np.asarray(audio, dtype=np.float32)
    if BACKEND == "mlx":
        import mlx_whisper
        return mlx_whisper.transcribe(audio, path_or_hf_repo=MLX_MODEL, word_timestamps=word_timestamps,
                                      initial_prompt=initial_prompt, language=language,
                                      condition_on_previous_text=condition_on_previous_text, verbose=None)
    segs, _ = _fw_model().transcribe(audio, word_timestamps=word_timestamps, initial_prompt=initial_prompt,
                                     language=language, condition_on_previous_text=condition_on_previous_text)
    return {"segments": [{"text": s.text,
                          "words": [{"word": w.word, "start": w.start, "end": w.end, "probability": w.probability}
                                    for w in (s.words or [])]}
                         for s in segs]}
