"""Pause audit for a rendered cut: how long are the gaps between phrases, and is
there any breath left in them?

Usage: python tools/pause_audit.py <audio16k.wav>
A "gap" = stretch below voice level (-40 dB) longer than 80 ms.
A "breath" = a gap containing >= 100 ms of faint sound (-58..-40 dB).
"""
import sys

import numpy as np

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from nonspeech import VOICE_DB, FLOOR_DB, frames_db, runs  # noqa: E402


def main(wav):
    db = frames_db(wav)
    quiet = db < VOICE_DB
    gaps = [(a, b) for a, b in runs(quiet) if (b - a) >= 8 and a > 0 and b < len(db)]
    dur = np.array([(b - a) / 100 for a, b in gaps])
    breaths = [(a, b) for a, b in gaps if ((db[a:b] > FLOOR_DB).sum()) >= 10]
    print(f"{len(gaps)} gaps between phrases")
    for lo, hi in [(0.08, 0.15), (0.15, 0.25), (0.25, 0.4), (0.4, 0.7), (0.7, 99)]:
        print(f"  {lo:.2f}-{hi:.2f}s: {((dur >= lo) & (dur < hi)).sum()}")
    print(f"  median {np.median(dur):.2f}s, longest {dur.max():.2f}s")
    print(f"{len(breaths)} gaps still contain faint sound (breath/exhale):")
    for a, b in sorted(breaths, key=lambda g: -(g[1] - g[0]))[:10]:
        print(f"  at {a//6000}:{(a/100)%60:04.1f}  gap {(b-a)/100:.2f}s, faint sound {(db[a:b] > FLOOR_DB).sum()*10}ms")


if __name__ == "__main__":
    main(sys.argv[1])
