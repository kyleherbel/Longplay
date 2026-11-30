"""Final audio mastering for YouTube, tuned for PHONE playback.

Usage: python tools/master_audio.py <in.mp4> <out.mp4> [--target -14]

Why: YouTube normalizes loud videos DOWN to about -14 LUFS but never turns quiet
ones up. A raw talking-head recording sits around -26 LUFS, so it plays roughly
12 dB quieter than every other video, which is worst on phone speakers.

Chain (voice):
  highpass 80 Hz     rumble/handling noise phones can't reproduce anyway
  -2 dB @ 250 Hz     less "mud" / boxiness
  +3 dB @ 3.5 kHz    presence: consonants cut through small speakers
  compressor 3:1     evens out quiet vs loud words
  loudnorm 2-pass    -14 LUFS integrated, -1 dBTP true peak (no clipping)
Video is stream-copied (no re-encode).
"""
import json
import re
import subprocess
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import FFMPEG  # noqa: E402
VOICE = (
    "highpass=f=80,"
    "equalizer=f=250:t=q:w=1.0:g=-2,"
    "equalizer=f=3500:t=q:w=1.2:g=3,"
    "acompressor=threshold=-24dB:ratio=3:attack=8:release=120:makeup=2"
)


def measure(src: str, chain: str, target: float) -> dict:
    r = subprocess.run(
        [FFMPEG, "-hide_banner", "-i", src, "-vn", "-af",
         f"{chain},loudnorm=I={target}:TP=-1:LRA=7:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True)
    return json.loads(re.findall(r"\{[^{}]*\}", r.stderr)[-1])


def main(src: str, out: str, target: float = -14.0):
    m = measure(src, VOICE, target)
    ln = (f"loudnorm=I={target}:TP=-1:LRA=7:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(
        [FFMPEG, "-v", "error", "-y", "-i", src, "-map", "0:v", "-map", "0:a",
         "-c:v", "copy", "-af", f"{VOICE},{ln},aresample=48000", "-c:a", "aac", "-b:a", "256k",
         "-movflags", "+faststart", out], check=True)
    after = measure(out, "anull", target)
    print(f"before: {m['input_i']} LUFS (after voice chain)  →  after: {after['input_i']} LUFS, "
          f"true peak {after['input_tp']} dBTP  -> {out}")


if __name__ == "__main__":
    args = sys.argv[1:]
    tgt = -14.0
    if "--target" in args:
        i = args.index("--target"); tgt = float(args[i + 1]); del args[i:i + 2]
    main(args[0], args[1], tgt)
