"""Turn a reference video into material an agent can study visually.

Usage: python tools/study_prep.py <video.mp4> <out_dir>

Writes to <out_dir>:
  frames/      1 frame per second (320 px wide)
  sheets/      contact sheets, 6x5 = 30 seconds each, every tile labelled mm:ss,
               tiles where a hard cut / big visual change happens get a red border
  cuts.txt     timestamps of detected visual changes (scene score > 0.25)
  stats.json   cut count, average shot length
"""
import json
import re
import subprocess
import os
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import FFMPEG  # noqa: E402
COLS, ROWS, TW = 6, 5, 320


def main(video, out):
    out = Path(out)
    (out / "frames").mkdir(parents=True, exist_ok=True)
    (out / "sheets").mkdir(exist_ok=True)
    subprocess.run([FFMPEG, "-v", "error", "-y", "-i", video, "-vf", f"fps=1,scale={TW}:-2",
                    "-q:v", "4", str(out / "frames/f%05d.jpg")], check=True)
    r = subprocess.run([FFMPEG, "-hide_banner", "-i", video, "-vf",
                        "select='gt(scene,0.25)',showinfo", "-an", "-f", "null", "-"],
                       capture_output=True, text=True)
    cuts = [float(x) for x in re.findall(r"pts_time:([0-9.]+)", r.stderr)]
    (out / "cuts.txt").write_text("\n".join(f"{int(c//60):02d}:{c%60:05.2f}" for c in cuts))
    cut_secs = {int(c) for c in cuts}
    frames = sorted((out / "frames").glob("f*.jpg"))
    th = Image.open(frames[0]).size[1]
    per = COLS * ROWS
    for si in range(0, len(frames), per):
        sheet = Image.new("RGB", (COLS * TW, ROWS * (th + 18)), "black")
        d = ImageDraw.Draw(sheet)
        for k, fp in enumerate(frames[si:si + per]):
            sec = si + k  # frame n (0-based) ~ second n
            x, y = (k % COLS) * TW, (k // COLS) * (th + 18)
            sheet.paste(Image.open(fp), (x, y + 18))
            label = f"{sec//60:02d}:{sec%60:02d}" + ("  CUT" if sec in cut_secs else "")
            d.text((x + 4, y + 3), label, fill="red" if sec in cut_secs else "white")
            if sec in cut_secs:
                d.rectangle([x, y + 18, x + TW - 1, y + 18 + th - 1], outline="red", width=3)
        a, b = si, min(si + per, len(frames)) - 1
        sheet.save(out / f"sheets/sheet_{a//60:02d}m{a%60:02d}s-{b//60:02d}m{b%60:02d}s.jpg", quality=80)
    dur = len(frames)
    stats = {"duration_s": dur, "visual_changes": len(cuts),
             "avg_seconds_between_changes": round(dur / max(1, len(cuts)), 2)}
    (out / "stats.json").write_text(json.dumps(stats))
    print(Path(video).stem, stats)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
