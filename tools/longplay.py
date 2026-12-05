#!/usr/bin/env python3
"""Longplay pipeline CLI.

  ./longplay new <name> <raw-video>     create projects/<name> + editor scaffold
  ./longplay prep <name>                audio → silence map → verbatim transcript → breath map
      (then the CUTTING AGENT writes projects/<name>/cut_decisions.json — see agents/cutting-agent.md)
  ./longplay cut <name>                 EDL → 1080p preview → verify words → pause audit → cut-timeline transcript
  ./longplay aroll <name>               1440p A-roll master for the final render (punch-in headroom)
      (then the VISUALS AGENT builds editor/src/projects/<name>/scene*.tsx — see agents/visual-style-guide.md)
  ./longplay qa [name] [--list]         pacing / overlap / presence / variety checks (--list prints every beat)
  ./longplay render <name>              Remotion render → phone-ready audio master (-14 LUFS)
"""
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

if os.name == "nt" and not sys.flags.utf8_mode:
    # Windows defaults to the ANSI code page for files and the console; transcripts and logs are UTF-8.
    # Re-run in UTF-8 mode; the child tools inherit it through PYTHONUTF8.
    os.environ["PYTHONUTF8"] = "1"
    raise SystemExit(subprocess.run([sys.executable, "-X", "utf8", *sys.argv]).returncode)

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ROOT / "tools"
EDITOR = ROOT / "editor"
sys.path.insert(0, str(TOOLS))
from common import FFMPEG, FFPROBE  # noqa: E402

PY = sys.executable


def run(*cmd, cwd=None):
    print("→", " ".join(str(c) for c in cmd), flush=True)
    cmd = [str(c) for c in cmd]
    cmd[0] = shutil.which(cmd[0]) or cmd[0]  # Windows: `npm`/`npx` are npm.cmd/npx.cmd
    subprocess.run(cmd, check=True, cwd=cwd)


def proj(name: str) -> Path:
    p = ROOT / "projects" / name
    if not p.exists():
        raise SystemExit(f"no project '{name}' — create it with: ./longplay new {name} <video>")
    return p


def probe(video: str) -> dict:
    out = subprocess.run([FFPROBE, "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=r_frame_rate:format=duration", "-of", "json", video],
                         capture_output=True, text=True, check=True).stdout
    d = json.loads(out)
    num, den = d["streams"][0]["r_frame_rate"].split("/")
    return {"fps": round(int(num) / int(den), 3), "duration": float(d["format"]["duration"])}


def cmd_new(name: str, video: str):
    video = str(Path(video).expanduser().resolve())
    p = ROOT / "projects" / name
    (p / "work").mkdir(parents=True, exist_ok=True)
    (p / "out").mkdir(exist_ok=True)
    info = probe(video)
    dec = p / "cut_decisions.json"
    if not dec.exists():
        dec.write_text(json.dumps({"source": video, "fps": info["fps"], "duration": info["duration"],
                                   "pace": "tight", "removals": []}, indent=2))
    # editor scaffold
    ep = EDITOR / "src" / "projects" / name
    if not ep.exists():
        ep.mkdir(parents=True)
        ident = re.sub(r"\W", "_", name)
        (ep / "scene1.tsx").write_text(
            '// Scene 1 — the visuals agent fills this in (see agents/visual-style-guide.md).\n'
            'import { Beat } from "../../Edit";\nimport { Timeline } from "../../lib/timeline";\n\n'
            'export const scene1 = (T: Timeline): Beat[] => {\n  void T;\n  return [];\n};\n')
        (ep / "footage.ts").write_text('// Real demo/screen recordings: label → file in editor/public/<project>/footage/\n'
                                       'export const FOOTAGE: Record<string, string | undefined> = {};\n')
        (ep / "index.tsx").write_text(
            f'import transcript from "./cut_transcript.json";\n'
            'import { makeTimeline, Transcript } from "../../lib/timeline";\n'
            'import { registerFootage } from "../../components/builds";\n'
            'import { FOOTAGE } from "./footage";\nimport { scene1 } from "./scene1";\n\n'
            'registerFootage(FOOTAGE);\nexport const T = makeTimeline(transcript as Transcript);\n'
            f'export const {ident} = {{\n  id: "{name}",\n  aroll: "{name}/aroll_master.mp4",\n'
            '  duration: T.duration,\n  beats: [...scene1(T)],\n  joints: T.joints,\n  punchFrom: 0,\n'
            '  face: { x: 0.5, y: 0.3 }, // presenter\'s head as a fraction of the frame (check a still and adjust)\n};\n')
        (ep / "cut_transcript.json").write_text(json.dumps({"fps": info["fps"], "duration": 1, "words": [], "sentences": [], "joints": []}))
        reg = EDITOR / "src" / "projects" / "registry.ts"
        s = reg.read_text()
        s = s.replace("// @longplay:imports", f'import {{ {ident} }} from "./{name}";\n// @longplay:imports')
        s = s.replace("// @longplay:list", f"{ident},\n  // @longplay:list")
        reg.write_text(s)
    print(f"\n✓ project '{name}' ready ({info['duration']/60:.1f} min @ {info['fps']} fps). Next: ./longplay prep {name}")


def cmd_prep(name: str):
    p = proj(name)
    dec = json.loads((p / "cut_decisions.json").read_text())
    w = p / "work"
    run(FFMPEG, "-v", "error", "-y", "-i", dec["source"], "-vn", "-ac", "1", "-ar", "16000", w / "audio16k.wav")
    r = subprocess.run([FFMPEG, "-hide_banner", "-i", w / "audio16k.wav", "-af", "silencedetect=noise=-42dB:d=0.25",
                        "-f", "null", "-"], capture_output=True, text=True)
    pairs = re.findall(r"silence_start: ([0-9.]+).*?silence_end: ([0-9.]+)", r.stderr, re.S)
    (w / "silences.txt").write_text("\n".join(f"{a} {b}" for a, b in pairs))
    run(PY, TOOLS / "transcribe.py", w / "audio16k.wav", w / "silences.txt", w / "transcript.json")
    run(PY, TOOLS / "nonspeech.py", w / "audio16k.wav", w / "transcript.json", w / "nonspeech.txt")
    print(f"\n✓ transcript ready: {w/'transcript.json'}\n  Next: have the cutting agent write {p/'cut_decisions.json'} "
          f"(agents/cutting-agent.md), then ./longplay cut {name}")


def cmd_cut(name: str):
    p = proj(name)
    run(PY, TOOLS / "cut_engine.py", p)
    run(PY, TOOLS / "render_preview.py", p)
    run(PY, TOOLS / "verify_cut.py", p)
    run(FFMPEG, "-v", "error", "-y", "-i", p / "out/cut_preview.mp4", "-vn", "-ac", "1", "-ar", "16000", p / "work/preview16k.wav")
    run(PY, TOOLS / "pause_audit.py", p / "work/preview16k.wav")
    run(PY, TOOLS / "retime_transcript.py", p)
    ep = EDITOR / "src" / "projects" / name
    if ep.exists():
        shutil.copy(p / "cut_transcript.json", ep / "cut_transcript.json")
    pub = EDITOR / "public" / name
    pub.mkdir(parents=True, exist_ok=True)
    proxy = pub / "aroll_master.mp4"
    if not proxy.exists():  # preview doubles as A-roll until `./longplay aroll` makes the master
        os.link(p / "out/cut_preview.mp4", proxy)
    print(f"\n✓ cut preview: {p/'out/cut_preview.mp4'}  (watch it; fix cut_decisions.json and re-run if needed)")


def cmd_aroll(name: str):
    p = proj(name)
    run(PY, TOOLS / "render_preview.py", p, 1440, "30M", "aroll_master_1440.mp4")
    dst = EDITOR / "public" / name / "aroll_master.mp4"
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists():
        dst.unlink()
    os.link(p / "out/aroll_master_1440.mp4", dst)
    print(f"✓ 1440p A-roll master linked into the editor: {dst}")


def cmd_qa(*args):
    run("npm", "run", "-s", "qa", "--", *args, cwd=EDITOR)


def cmd_render(name: str):
    p = proj(name)
    raw = p / "out" / f"{name}_render.mp4"
    # LONGPLAY_BROWSER=<path to chrome.exe> renders with an installed Chrome instead of Remotion's own download.
    browser = [f"--browser-executable={os.environ['LONGPLAY_BROWSER']}"] if os.environ.get("LONGPLAY_BROWSER") else []
    run("npx", "remotion", "render", "src/index.ts", name, raw, "--crf=17", "--log=error", "--timeout=120000",
        *browser, cwd=EDITOR)
    run(PY, TOOLS / "master_audio.py", raw, p / "out" / f"{name}_final.mp4")
    print(f"\n✓ final video: {p/'out'/(name + '_final.mp4')}")


def main():
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help"):
        print(__doc__)
        return
    cmds = {"new": cmd_new, "prep": cmd_prep, "cut": cmd_cut, "aroll": cmd_aroll, "qa": cmd_qa, "render": cmd_render}
    if a[0] not in cmds:
        raise SystemExit(f"unknown command '{a[0]}'\n{__doc__}")
    cmds[a[0]](*a[1:])


if __name__ == "__main__":
    main()
