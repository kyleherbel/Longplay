"""Render a fast 1080p preview of an EDL (for reviewing cuts, not the final export).

Usage: python tools/render_preview.py <project_dir> [height] [bitrate] [out_name]
Writes <project_dir>/out/<out_name> (default cut_preview.mp4). For the final A-roll master
use e.g. `1440 30M aroll_master.mp4` (headroom for punch-ins).
"""
import json
import subprocess
import os
import sys
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import FFMPEG  # noqa: E402
FADE = 0.012  # 12ms audio fade at every joint -> no clicks/pops


def main(project: Path, height: int = 1080, bitrate: str = "8M", out_name: str = "cut_preview.mp4"):
    edl = json.loads((project / "edl.json").read_text())
    keeps = edl["keeps"]
    parts, labels = [], []
    for i, (a, b) in enumerate(keeps):
        d = b - a
        parts.append(f"[0:v]trim=start={a}:end={b},setpts=PTS-STARTPTS,scale=-2:{height}[v{i}]")
        parts.append(
            f"[0:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,"
            f"afade=t=in:d={FADE},afade=t=out:st={max(0, d - FADE):.4f}:d={FADE}[a{i}]"
        )
        labels.append(f"[v{i}][a{i}]")
    parts.append("".join(labels) + f"concat=n={len(keeps)}:v=1:a=1[v][a]")
    out_dir = project / "out"
    out_dir.mkdir(exist_ok=True)
    graph = out_dir / f"graph_{height}.txt"
    graph.write_text(";\n".join(parts))
    out = out_dir / out_name
    cmd = [
        FFMPEG, "-v", "error", "-stats", "-y", "-hwaccel", "videotoolbox",
        "-i", edl["source"],
        "-/filter_complex", str(graph),
        "-map", "[v]", "-map", "[a]",
        "-c:v", "h264_videotoolbox", "-b:v", bitrate,
        "-c:a", "aac", "-b:a", "192k",
        "-movflags", "+faststart",
        str(out),
    ]
    subprocess.run(cmd, check=True)
    print(f"wrote {out}")


if __name__ == "__main__":
    a = sys.argv
    main(Path(a[1]), int(a[2]) if len(a) > 2 else 1080, a[3] if len(a) > 3 else "8M", a[4] if len(a) > 4 else "cut_preview.mp4")
