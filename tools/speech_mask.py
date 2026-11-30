"""Frame-level voice activity: tells real speech apart from breaths and silence.

silencedetect only knows loud vs quiet. A breath is quiet-ish but NOT silent, so
it survives as "speech". Here we use pitch: voiced speech has a periodic
waveform (vocal cords vibrating), breaths/clicks/room noise don't.

speech = voiced frames
       + unvoiced consonants touching them (s, f, h, t...) - limited to
         CONSONANT_LEAD before / CONSONANT_TAIL after a voiced run, and only
         while energy stays above the floor (no gap)
Everything else = removable (silence, inhale, exhale, mouth clicks).

Usage: python tools/speech_mask.py <audio16k.wav> <out.json>   -> list of speech regions
"""
import json
import sys
import wave

import numpy as np

SR = 16000
HOP = 160          # 10 ms
WIN = 480          # 30 ms
VOICING_MIN = 0.45 # normalized autocorrelation peak to call a frame voiced
VOICED_DB_MIN = -45  # voiced frames must also be at least this loud
FLOOR_DB = -55     # below this = silence
CONSONANT_LEAD = 0.12  # max unvoiced sound kept before a voiced run (s-, f-, h-)
CONSONANT_TAIL = 0.15  # max unvoiced sound kept after a voiced run (-s, -t, -ch)
MERGE_GAP = 0.06   # voiced runs closer than this are one run
MIN_VOICED = 0.06  # voiced runs shorter than this are noise (clicks)


def load_wav(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR and w.getnchannels() == 1
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
    return x.astype(np.float32) / 32768.0


def frame_features(x):
    n = 1 + (len(x) - WIN) // HOP
    idx = np.arange(WIN)[None, :] + HOP * np.arange(n)[:, None]
    fr = x[idx] * np.hanning(WIN)[None, :]
    rms = np.sqrt((fr ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms + 1e-12)
    # pitch periodicity via FFT autocorrelation, lags 2.5-15 ms (66-400 Hz)
    fr0 = fr - fr.mean(axis=1, keepdims=True)
    spec = np.fft.rfft(fr0, n=2 * WIN, axis=1)
    ac = np.fft.irfft(np.abs(spec) ** 2, axis=1)[:, :WIN]
    ac = ac / (ac[:, :1] + 1e-12)
    lo, hi = int(0.0025 * SR), int(0.015 * SR)
    voicing = ac[:, lo:hi].max(axis=1)
    return db, voicing


def runs(mask):
    out, start = [], None
    for i, m in enumerate(mask):
        if m and start is None:
            start = i
        elif not m and start is not None:
            out.append([start, i])
            start = None
    if start is not None:
        out.append([start, len(mask)])
    return out


def speech_regions(path):
    x = load_wav(path)
    db, voicing = frame_features(x)
    t = lambda i: i * HOP / SR + WIN / 2 / SR  # frame center time
    voiced = (voicing > VOICING_MIN) & (db > VOICED_DB_MIN)
    vr = runs(voiced)
    # merge close voiced runs, drop tiny ones
    merged = []
    for a, b in vr:
        if merged and (a - merged[-1][1]) * HOP / SR < MERGE_GAP:
            merged[-1][1] = b
        else:
            merged.append([a, b])
    merged = [r for r in merged if (r[1] - r[0]) * HOP / SR >= MIN_VOICED]
    above = db > FLOOR_DB
    lead, tail = int(CONSONANT_LEAD * SR / HOP), int(CONSONANT_TAIL * SR / HOP)
    regions = []
    for a, b in merged:
        s = a
        while s > 0 and a - s < lead and above[s - 1]:
            s -= 1
        e = b
        while e < len(above) and e - b < tail and above[e]:
            e += 1
        regions.append([round(t(s) - WIN / 2 / SR, 3), round(t(e) + WIN / 2 / SR - HOP / SR, 3)])
    # merge overlapping
    out = []
    for a, b in regions:
        if out and a <= out[-1][1]:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return out, db, voicing


def main(path, out_path):
    regions, _, _ = speech_regions(path)
    json.dump(regions, open(out_path, "w"))
    total = sum(b - a for a, b in regions)
    print(f"{len(regions)} speech regions, {total/60:.1f} min of voice -> {out_path}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
