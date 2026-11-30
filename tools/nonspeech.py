"""Map everything that is NOT the speaker's voice: silence, inhales, exhales, mouth noise.

Replaces plain silencedetect for cutting. silencedetect only finds true silence,
so a faint inhale between sentences counted as "speech" and survived the cut.

speech core  = frames clearly at voice level (> VOICE_DB)
             + small gaps inside it closed (dips inside/between syllables)
             + a short allowance before/after for soft onsets & word endings
             + the interior of every transcribed word (protects soft words)
non-speech   = everything else  -> written as "start end" lines, same format as silences.txt

Usage: python tools/nonspeech.py <audio16k.wav> <transcript.json> <out.txt>
"""
import json
import sys
import wave

import numpy as np

SR, HOP, WIN = 16000, 160, 320   # 10 ms hop, 20 ms window
VOICE_DB = -40        # louder than this = voice (breaths here sit at -50..-58 dB)
FLOOR_DB = -58        # quieter than this = true silence
CLOSE_GAP = 0.15      # dips shorter than this inside voice are part of the word
MIN_CORE = 0.03       # voice blips shorter than this are clicks
EXT_DB = -52          # soft consonants ATTACHED to voice sit above this (breaths sit below,
                      # and are separated from the word by silence)
LEAD = 0.20           # max soft onset kept before voice (t-, s-, h-, f-)
TAIL = 0.20           # max decay kept after voice (-s, -t, trailing vowel)
WORD_MARGIN = 0.05    # protect word interiors [s+margin, e-margin]
MIN_PROB = 0.5        # only trust words Whisper is fairly sure about


def frames_db(path):
    with wave.open(path) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    n = 1 + (len(x) - WIN) // HOP
    idx = np.arange(WIN)[None, :] + HOP * np.arange(n)[:, None]
    fr = x[idx]
    return 10 * np.log10((fr ** 2).mean(axis=1) + 1e-12)


def runs(mask):
    d = np.diff(np.concatenate([[0], mask.astype(int), [0]]))
    return list(zip(np.where(d == 1)[0], np.where(d == -1)[0]))


def main(wav, transcript, out):
    db = frames_db(wav)
    n = len(db)
    f = lambda sec: int(round(sec * SR / HOP))
    voice = db > VOICE_DB
    # close small dips
    for a, b in runs(~voice):
        if 0 < a and b < n and (b - a) < f(CLOSE_GAP):
            voice[a:b] = True
    # drop clicks
    for a, b in runs(voice):
        if (b - a) < f(MIN_CORE):
            voice[a:b] = False
    speech = voice.copy()
    above_floor = db > EXT_DB  # contiguous soft sound attached to voice
    # bridge tiny dips (<=30 ms, not true silence) inside a soft consonant,
    # e.g. the aspirated "t" of a softly spoken "test"
    for a, b in runs(~above_floor):
        if 0 < a and b < n and (b - a) <= 3 and (db[a:b] > FLOOR_DB).all():
            above_floor[a:b] = True
    for a, b in runs(voice):
        s = a
        while s > 0 and a - s < f(LEAD) and above_floor[s - 1]:
            s -= 1
        e = b
        while e < n and e - b < f(TAIL) and above_floor[e]:
            e += 1
        speech[s:e] = True
    # Protect genuinely SOFT words (whole word below voice level) using transcript
    # timing. Words that contain real voice are already covered by the voice
    # core - and Whisper often stretches their timing back over the preceding
    # breath, so protecting them would keep the breath.
    words = json.load(open(transcript))["words"]
    for w in words:
        a, b = f(w["s"] + WORD_MARGIN), f(w["e"] - WORD_MARGIN)
        if w.get("p", 1) >= MIN_PROB and b > a and not voice[a:b].any() and (w["e"] - w["s"]) < 0.6:
            speech[a:b] = True
    regions = [(a * HOP / SR, b * HOP / SR) for a, b in runs(~speech)]
    with open(out, "w") as fh:
        for a, b in regions:
            fh.write(f"{a:.3f} {b:.3f}\n")
    total = sum(b - a for a, b in regions)
    print(f"{len(regions)} non-speech regions, {total/60:.1f} min -> {out}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3])
