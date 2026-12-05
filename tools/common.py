"""Shared helpers: locate ffmpeg/ffprobe on any machine."""
import os
import shutil


def _find(name: str) -> str:
    env = os.environ.get(f"LONGPLAY_{name.upper()}")
    if env:
        return env
    found = shutil.which(name)
    if found:
        return found
    for d in ("/opt/homebrew/bin", "/usr/local/bin", "/usr/bin"):
        p = os.path.join(d, name)
        if os.path.exists(p):
            return p
    hint = "winget install Gyan.FFmpeg" if os.name == "nt" else "brew install ffmpeg"
    raise SystemExit(f"{name} not found — run setup (or `{hint}`), or set LONGPLAY_{name.upper()}.")


FFMPEG = _find("ffmpeg")
FFPROBE = _find("ffprobe")

# Child tools call plain `ffmpeg`; make sure it's on PATH for child processes.
os.environ["PATH"] = os.path.dirname(FFMPEG) + os.pathsep + os.environ.get("PATH", "")
