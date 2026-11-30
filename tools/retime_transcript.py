"""Map the raw-video transcript onto the CUT timeline (the input for the visuals step).

Usage: python tools/retime_transcript.py <project_dir>
Writes <project_dir>/cut_transcript.json:
  {"fps", "duration", "words": [{w, s, e}], "sentences": [{s, e, text}], "joints": [t, ...]}
All times are seconds in the cut video. "joints" = where cuts happen (useful:
graphics that land on a joint hide the jump cut).
"""
import json
import re
import sys
from pathlib import Path


def main(project: Path):
    edl = json.loads((project / "edl.json").read_text())
    dec = json.loads((project / "cut_decisions.json").read_text())
    words = json.loads((project / "work/transcript.json").read_text())["words"]
    removed = {k for r in dec["removals"] if "words" in r for k in range(r["words"][0], r["words"][1] + 1)}
    keeps = edl["keeps"]
    offsets, t = [], 0.0
    for a, b in keeps:
        offsets.append(t)
        t += b - a
    duration = t

    def to_cut(x):
        for (a, b), off in zip(keeps, offsets):
            if a <= x < b:
                return off + (x - a)
        return None

    out = []
    for k, w in enumerate(words):
        if k in removed:
            continue
        # pick the keep segment overlapping the word most (Whisper often stretches
        # a word's start back over a cut breath, so the midpoint test fails)
        best = max(keeps, key=lambda k: min(k[1], w["e"]) - max(k[0], w["s"]))
        overlap = min(best[1], w["e"]) - max(best[0], w["s"])
        if overlap < min(0.04, 0.4 * (w["e"] - w["s"])):
            continue
        s = to_cut(max(w["s"], best[0]))
        e = to_cut(min(w["e"], best[1] - 1e-3))
        out.append({"w": w["w"], "s": round(s, 3), "e": round(e, 3)})
    sentences, cur = [], []
    for w in out:
        cur.append(w)
        if re.search(r"[.!?]$", w["w"]):
            sentences.append({"s": cur[0]["s"], "e": cur[-1]["e"], "text": " ".join(x["w"] for x in cur)})
            cur = []
    if cur:
        sentences.append({"s": cur[0]["s"], "e": cur[-1]["e"], "text": " ".join(x["w"] for x in cur)})
    res = {"fps": edl["fps"], "duration": round(duration, 3), "words": out,
           "sentences": sentences, "joints": [round(o, 3) for o in offsets[1:]]}
    (project / "cut_transcript.json").write_text(json.dumps(res, indent=1))
    lines = [f"[{int(s['s']//60):02d}:{s['s']%60:05.2f}] {s['text']}" for s in sentences]
    (project / "cut_transcript.txt").write_text("\n".join(lines))
    print(f"{len(out)} words, {len(sentences)} sentences, {duration/60:.2f} min, {len(offsets)-1} joints")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
