"""Step 1 of the cutting pipeline: VERBATIM word-level transcript.

Usage: python tools/transcribe.py <audio16k.wav> <silences.txt> <out.json>

Why chunked: run over a whole file, Whisper "cleans up" speech - it merges a
botched take and its retake into one tidy sentence and drops "uh"s. That hides
exactly the mistakes we need to cut. So we split the audio at every silence
and transcribe each phrase on its own: Whisper then writes down what was
actually said, including false starts.
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import whisper_backend  # noqa: E402  (MLX on Apple Silicon, faster-whisper elsewhere)
from whisper_backend import SAMPLE_RATE, load_audio  # noqa: E402

VERBATIM_PROMPT = "Um, so, uh, I- I was gonna, like, you know, um... let me, let me start that again. Uh, okay."
PAD = 0.15          # seconds of context around each phrase
MIN_CHUNK = 0.30    # ignore blips shorter than this (breaths, clicks)
MAX_CHUNK = 28.0    # Whisper's window is 30s
HALLUCINATIONS = {"thank you.", "thanks for watching!", "you", "bye.", "thank you for watching."}


def strip_loops(words, max_repeat=4):
    """Whisper sometimes loops on silence ("size size size size ...").
    Cut the chunk at the loop, plus the zero-length lead-in words before it."""
    norm = [w["w"].lower().strip(".,!?") for w in words]
    for i in range(len(norm) - max_repeat + 1):
        if len(set(norm[i:i + max_repeat])) == 1:
            j = i
            while j > 0 and words[j - 1]["e"] - words[j - 1]["s"] < 0.03:
                j -= 1
            dropped = " ".join(w["w"] for w in words[j:j + 8]) + " ..."
            return words[:j], dropped
    return words, None


def clean_file(path):
    """Apply strip_loops to an existing transcript.json in place."""
    d = json.load(open(path))
    out = []
    for n in sorted({w["chunk"] for w in d["words"]}):
        kept, dropped = strip_loops([w for w in d["words"] if w["chunk"] == n])
        if dropped:
            print(f"chunk {n}: dropped {dropped}")
        out.extend(kept)
    d["words"] = out
    json.dump(d, open(path, "w"), indent=1)


def speech_chunks(silences, duration):
    chunks, t = [], 0.0
    for s, e in silences:
        if s - t >= MIN_CHUNK:
            chunks.append((t, s))
        t = e
    if duration - t >= MIN_CHUNK:
        chunks.append((t, duration))
    out = []  # split anything longer than Whisper's window
    for a, b in chunks:
        while b - a > MAX_CHUNK:
            out.append((a, a + MAX_CHUNK))
            a += MAX_CHUNK
        out.append((a, b))
    return out


def main(audio_path, silences_path, out_path):
    audio = np.array(load_audio(audio_path), dtype=np.float32)
    duration = len(audio) / SAMPLE_RATE
    silences = [tuple(map(float, l.split())) for l in open(silences_path) if l.strip()]
    chunks = speech_chunks(silences, duration)
    words, segments = [], []
    for n, (a, b) in enumerate(chunks):
        lo, hi = max(0.0, a - PAD), min(duration, b + PAD)
        clip = audio[int(lo * SAMPLE_RATE): int(hi * SAMPLE_RATE)].astype(np.float32)
        r = whisper_backend.transcribe(clip, word_timestamps=True, initial_prompt=VERBATIM_PROMPT,
                                       language="en", condition_on_previous_text=False)
        text = " ".join(s["text"].strip() for s in r["segments"]).strip()
        if not text or text.lower() in HALLUCINATIONS:
            segments.append({"s": round(a, 3), "e": round(b, 3), "text": "", "chunk": n,
                             "note": f"unclear sound: {text!r}" if text else "no words"})
            continue
        chunk_words = [{"w": w["word"].strip(), "s": round(lo + w["start"], 3),
                        "e": round(lo + w["end"], 3), "p": round(w.get("probability", 0), 3),
                        "chunk": n}
                       for s in r["segments"] for w in s.get("words", [])]
        chunk_words, dropped = strip_loops(chunk_words)
        note = {"note": f"dropped hallucinated loop: {dropped!r}"} if dropped else {}
        segments.append({"s": round(a, 3), "e": round(b, 3),
                         "text": " ".join(w["w"] for w in chunk_words), "chunk": n, **note})
        words.extend(chunk_words)
        if n % 25 == 0:
            print(f"  {n}/{len(chunks)} chunks", flush=True)
    with open(out_path, "w") as f:
        json.dump({"mode": "chunked_verbatim", "segments": segments, "words": words}, f, indent=1)
    print(f"wrote {len(segments)} phrases, {len(words)} words -> {out_path}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3])
