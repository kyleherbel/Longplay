"""Verify a rendered cut: re-transcribe it and diff against the words we meant to keep.

Usage: python tools/verify_cut.py <project_dir>
Flags words that were clipped/lost at a joint, and doubled words that survived.
"""
import difflib
import json
import re
import subprocess
import os
import sys
from pathlib import Path

import mlx_whisper  # noqa: E402

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import FFMPEG  # noqa: E402


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def main(project: Path):
    edl = json.loads((project / "edl.json").read_text())
    dec = json.loads((project / "cut_decisions.json").read_text())
    words = json.loads((project / "work/transcript.json").read_text())["words"]
    removed_idx = {k for r in dec["removals"] if "words" in r
                   for k in range(r["words"][0], r["words"][1] + 1)}

    def in_keep(w):
        mid = (w["s"] + w["e"]) / 2
        return any(a <= mid < b for a, b in edl["keeps"])

    expected = [w for k, w in enumerate(words) if k not in removed_idx and in_keep(w)]

    wav = project / "work/preview16k.wav"
    subprocess.run([FFMPEG, "-v", "error", "-y", "-i", str(project / "out/cut_preview.mp4"),
                    "-vn", "-ac", "1", "-ar", "16000", str(wav)], check=True)
    res = mlx_whisper.transcribe(str(wav), path_or_hf_repo="mlx-community/whisper-large-v3-turbo",
                                 word_timestamps=True, condition_on_previous_text=False,
                                 language="en")
    got = [{"w": w["word"].strip(), "s": w["start"]} for s in res["segments"] for w in s["words"]]

    A = [norm(w["w"]) for w in expected]
    B = [norm(w["w"]) for w in got]
    sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
    print(f"expected {len(A)} words, heard {len(B)} | similarity {sm.ratio():.3f}")
    issues = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            continue
        exp = " ".join(w["w"] for w in expected[i1:i2])
        heard = " ".join(w["w"] for w in got[j1:j2])
        t = got[j1]["s"] if j1 < len(got) else got[-1]["s"]
        issues.append({"preview_time": round(t, 1), "op": op, "expected": exp, "heard": heard})
    # doubled-word check in what we heard (stutters that survived)
    for k in range(1, len(B)):
        if B[k] and B[k] == B[k - 1] and B[k] not in ("that", "had", "very", "really"):
            issues.append({"preview_time": round(got[k]["s"], 1), "op": "double",
                           "expected": "", "heard": f"{got[k-1]['w']} {got[k]['w']}"})
    issues.sort(key=lambda x: x["preview_time"])
    (project / "out/verify.json").write_text(json.dumps(issues, indent=1))
    for it in issues:
        m, s = divmod(it["preview_time"], 60)
        print(f"  {int(m)}:{s:04.1f} {it['op']:8} expected [{it['expected']}] heard [{it['heard']}]")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
