"""Cut engine: turns (transcript + silence map + AI cut decisions) into an EDL.

Usage:
  python tools/cut_engine.py <project_dir>

Reads from <project_dir>:
  work/transcript.json   word timestamps (tools/transcribe.py)
  work/nonspeech.txt     "start end" per line: silence + breaths (tools/nonspeech.py)
  cut_decisions.json     the cutting agent's judgement calls (see below)
Writes:
  edl.json               keep segments (source in/out) + every cut with a reason

cut_decisions.json format:
{
  "source": "/path/to/raw.mov",
  "fps": 29.97,
  "pace": "tight",                 # tight | natural | relaxed
  "removals": [
    {"words": [128, 131], "type": "false_start", "reason": "..."},
    {"time":  [1057.98, 1059.1], "type": "mumble", "reason": "..."}
  ]
}

Safety rule: the automatic pass ONLY removes acoustic silence. Spoken audio is
removed only when the agent explicitly lists it in "removals". This protects
against words Whisper failed to transcribe.
"""
import json
import sys
from pathlib import Path

PACES = {
    # pad_after: silence kept after speech ends (lets the word decay naturally)
    # pad_before: silence kept before speech starts (avoids clipping first consonant)
    # max_pause: silences shorter than this are left untouched
    # (non-speech map already keeps ~40ms before / ~80ms after each voiced run)
    "tight": {"pad_after": 0.03, "pad_before": 0.02, "max_pause": 0.10},
    "natural": {"pad_after": 0.10, "pad_before": 0.06, "max_pause": 0.30},
    "relaxed": {"pad_after": 0.20, "pad_before": 0.12, "max_pause": 0.60},
}
MIN_KEEP = 0.25  # drop kept slivers shorter than this (breaths, clicks)
MIN_CUT = 0.15  # never make a dead-air cut shorter than this: saves no time, makes the picture jitter
NOISE_ISLAND_MAX = 1.2  # wordless kept islands shorter than this are dropped
SNAP_WINDOW = 0.12  # how far from a word edge we look for a silence to cut inside


def load(project: Path):
    t = json.loads((project / "work/transcript.json").read_text())
    # prefer the voice-based map (silence + breaths); fall back to plain silences
    src = project / "work/nonspeech.txt"
    if not src.exists():
        src = project / "work/silences.txt"
    sil = [tuple(map(float, l.split())) for l in src.read_text().split("\n") if l.strip()]
    dec = json.loads((project / "cut_decisions.json").read_text())
    return t["words"], sil, dec


def silence_near(sil, a, b, anchor=None, side="start"):
    """Silence overlapping [a, b], if any.

    With an anchor, pick the silence hugging that kept word: for side="start"
    the one whose start is closest to the anchor (word that stays before the
    cut), for side="end" the one whose end is closest (word that stays after).
    """
    hits = [s for s in sil if s[1] > a and s[0] < b]
    if not hits:
        return None
    if anchor is None:
        return max(hits, key=lambda s: s[1] - s[0])
    k = 0 if side == "start" else 1
    return min(hits, key=lambda s: abs(s[k] - anchor))


def removal_span(r, words, sil, pace):
    """Convert one agent decision into a [start, end] removal, snapped into silences."""
    if "words" in r:
        i, j = r["words"]
        prev_end = words[i - 1]["e"] if i > 0 else 0.0
        first_s = words[i]["s"]
        last_e = words[j]["e"]
        next_s = words[j + 1]["s"] if j + 1 < len(words) else last_e + 1.0
    else:
        first_s, last_e = r["time"]
        prev_end, next_s = first_s, last_e

    notes = []
    s_in = silence_near(sil, prev_end - SNAP_WINDOW, first_s + SNAP_WINDOW, prev_end, "start")
    if s_in:
        start = s_in[0] + min(pace["pad_after"], (s_in[1] - s_in[0]) / 2)
    else:
        start = first_s - 0.02
        notes.append("hard cut at start (no silence)")
    s_out = silence_near(sil, last_e - SNAP_WINDOW, next_s + SNAP_WINDOW, next_s, "end")
    if s_out:
        end = s_out[1] - min(pace["pad_before"], (s_out[1] - s_out[0]) / 2)
    else:
        end = next_s - 0.02
        notes.append("hard cut at end (no silence)")
    return start, end, notes


def merge(spans):
    spans = sorted(spans, key=lambda x: (x[0], x[1]))
    out = []
    for a, b, meta in spans:
        if out and a <= out[-1][1] + 1e-3:
            out[-1][1] = max(out[-1][1], b)
            out[-1][2].extend(meta)
        else:
            out.append([a, b, list(meta)])
    return out


def main(project: Path):
    words, sil, dec = load(project)
    pace = PACES[dec.get("pace", "tight")]
    fps = dec.get("fps", 29.97)
    duration = dec["duration"]

    # 0. safety: each word-based decision must quote the exact words it removes
    def norm(s):
        return "".join(ch for ch in s.lower() if ch.isalnum())
    bad = []
    for r in dec["removals"]:
        if "words" in r and "text" in r:
            i, j = r["words"]
            actual = " ".join(w["w"] for w in words[i:j + 1])
            if norm(actual) != norm(r["text"]):
                bad.append(f"  words {i}-{j}: expected {r['text']!r} but transcript has {actual!r}")
    if bad:
        sys.exit("cut_decisions.json does not match transcript:\n" + "\n".join(bad))

    removed = []  # (start, end, [meta])
    # 1. agent decisions
    for r in dec["removals"]:
        a, b, notes = removal_span(r, words, sil, pace)
        removed.append((a, b, [{"type": r["type"], "reason": r["reason"], "notes": notes}]))
    # 2. dead air: shrink every long silence
    for s, e in sil:
        if e - s > pace["max_pause"] and (e - s) - pace["pad_after"] - pace["pad_before"] >= MIN_CUT:
            removed.append((s + pace["pad_after"], e - pace["pad_before"],
                            [{"type": "dead_air", "reason": f"{e - s:.1f}s pause"}]))
    # 3. head and tail
    last_word = max(
        (w for k, w in enumerate(words) if not any(
            "words" in r and r["words"][0] <= k <= r["words"][1] for r in dec["removals"])),
        key=lambda w: w["e"])
    head_end = words[0]["s"] - pace["pad_before"]
    s_head = silence_near(sil, 0, words[0]["s"])
    if s_head:
        head_end = s_head[1] - pace["pad_before"]
    removed.append((0.0, max(0.0, head_end), [{"type": "head", "reason": "before first word"}]))
    tail_start = last_word["e"] + 0.35  # small tail so the outro doesn't feel chopped
    removed.append((tail_start, duration, [{"type": "tail", "reason": "after last word"}]))

    removed = merge([(max(0, a), min(duration, b), m) for a, b, m in removed if b > a])

    # complement -> keeps, snapped to frame boundaries
    def snap(t):
        return round(round(t * fps) / fps, 4)

    raw, t = [], 0.0
    for a, b, _ in removed:
        raw.append((t, a))
        t = b
    raw.append((t, duration))

    # Drop islands that hold no transcribed word and are short: breaths,
    # lip smacks, chair creaks left between two long silences. Longer
    # wordless islands are KEPT - they may be speech Whisper missed.
    removed_word_idx = {k for r in dec["removals"] if "words" in r
                        for k in range(r["words"][0], r["words"][1] + 1)}
    kept_words = [w for k, w in enumerate(words) if k not in removed_word_idx]
    keeps, dropped = [], []
    for a, b in raw:
        if b - a < MIN_KEEP:
            continue
        has_word = any(w["s"] < b and w["e"] > a for w in kept_words)
        if not has_word and b - a < NOISE_ISLAND_MAX:
            dropped.append((round(a, 2), round(b, 2)))
            continue
        keeps.append([snap(a), snap(b)])
    if dropped:
        removed.extend([a, b, [{"type": "noise", "reason": "wordless blip (breath/click)"}]] for a, b in dropped)
        removed.sort(key=lambda x: x[0])

    kept = sum(b - a for a, b in keeps)
    cuts = [{"start": round(a, 3), "end": round(b, 3), "dur": round(b - a, 3),
             "items": m} for a, b, m in removed]
    by_type = {}
    for c in cuts:
        for it in c["items"]:
            by_type[it["type"]] = by_type.get(it["type"], 0) + 1
    edl = {
        "source": dec["source"],
        "fps": fps,
        "pace": dec.get("pace", "tight"),
        "source_duration": duration,
        "output_duration": round(kept, 2),
        "keeps": keeps,
        "cuts": cuts,
        "stats": {"segments": len(keeps), "cut_counts": by_type},
    }
    (project / "edl.json").write_text(json.dumps(edl, indent=1))
    print(f"{len(keeps)} segments | {duration/60:.1f} min -> {kept/60:.1f} min "
          f"({100*(1-kept/duration):.0f}% removed) | {by_type}")
    for c in cuts:
        for it in c["items"]:
            if it["type"] not in ("dead_air",):
                print(f"  {c['start']:8.2f}-{c['end']:8.2f} {it['type']:12} {it['reason']} {it.get('notes') or ''}")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
