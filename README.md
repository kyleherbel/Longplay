<p align="center">
  <img src="docs/images/banner.png" alt="Longplay — the long-form AI video editor for YouTube" width="100%" />
</p>

<p align="center">
  <b>Drop in a raw talking-head recording. Get back a tightly cut, motion-designed, phone-ready YouTube video.</b><br/>
  Longplay is an AI editing pipeline you drive from <a href="https://claude.com/claude-code">Claude Code</a>: it cuts your footage like an editor,
  then builds the graphics in <a href="https://www.remotion.dev">Remotion</a> — timed to every word you say.
</p>

<p align="center">
  <img alt="Built with Remotion" src="https://img.shields.io/badge/graphics-Remotion%204-0B84F3?style=flat-square" />
  <img alt="Claude Code" src="https://img.shields.io/badge/driven%20by-Claude%20Code-D97757?style=flat-square" />
  <img alt="Apple Silicon" src="https://img.shields.io/badge/runs%20on-Apple%20Silicon-000000?style=flat-square&logo=apple" />
  <img alt="Whisper" src="https://img.shields.io/badge/transcription-Whisper%20(MLX)-6B6B73?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-black?style=flat-square" />
</p>

<p align="center">
  <img src="docs/images/demo-hook.gif" alt="Hook: presenter on camera, real launch photo drops in beside the shoulder" width="49%" />
  <img src="docs/images/demo-chart.gif" alt="A chart rebuilt from published data, drawing on as it's spoken" width="49%" />
</p>

---

## What Longplay does

| | Step | What happens |
|---|---|---|
| ✂️ | **Cut** | Silence, breaths, retakes, false starts, stutters and fillers come out. An AI cutting agent reads a *verbatim* transcript and keeps your best take every time. |
| 🔍 | **Verify** | The cut is re-transcribed and diffed word-by-word — clipped words and leftover stutters are caught automatically. A pause audit measures every gap. |
| 🎬 | **Design** | A visuals agent turns what you *say* into what viewers *see*: numbers become animated charts, lists become pills, claims get the real source page, product names get their real logos — each landing on its word. |
| 🎥 | **Camera** | Slow push-ins on the hook, alternating punch-ins that hide jump cuts, After-Effects-style pop-ins beside your shoulder. |
| ✅ | **QA** | Pacing, overlaps, empty stages and long talking-head stretches are checked before every render. |
| 🔊 | **Master** | Voice EQ + compression tuned for phone speakers, loudness normalized to YouTube's −14 LUFS. |

## How it works

```mermaid
flowchart LR
    A[🎙️ Raw recording] --> B[prep<br/>verbatim transcript<br/>silence + breath map]
    B --> C{{Cutting agent<br/>retakes · fillers · stutters}}
    C --> D[cut<br/>EDL → preview<br/>word verify · pause audit]
    D -->|creator feedback → rules| C
    D --> E[aroll<br/>1440p master]
    E --> F{{Visuals agent<br/>style guide + components}}
    F --> G[Remotion edit<br/>scene by scene]
    G -->|creator feedback → rules| F
    G --> H[qa]
    H --> I[render + master<br/>−14 LUFS phone-ready]
    I --> J[📺 YouTube]
```

The two **agents are rulebooks**, not black boxes: [`agents/cutting-agent.md`](agents/cutting-agent.md) and
[`agents/visual-style-guide.md`](agents/visual-style-guide.md). Every correction a creator gives
("still too much breathing", "open on me, not on a graphic", "no sources on screen") becomes a rule,
so the editor gets better with every video.

## Results on the example video

The full edit of a real 24-minute raw recording ([`editor/src/projects/video01`](editor/src/projects/video01)):

| | Before | After |
|---|---|---|
| Runtime | 23:42 raw | **18:52** — 148+ pauses tightened, 27 judgement cuts (retakes, false starts, fillers) |
| Longest pause | 0.93 s with audible breath | **0.41 s**, breaths removed |
| Visuals | static talking head | **124 graphics**, 71 % full cut-ins under the voice, 25 % overlays |
| Clipped words at cut points | — | **0** (verified by re-transcription) |
| Loudness | −26.2 LUFS (too quiet on phones) | **−14.0 LUFS**, true peak −0.9 dBTP |

<p align="center"><img src="docs/images/gallery.jpg" alt="Frames from the example edit" width="100%" /></p>

## Quickstart

> **Requirements:** a Mac with Apple Silicon (M1 or newer), [Homebrew](https://brew.sh), ~10 GB free disk per project, and [Claude Code](https://claude.com/claude-code).

```bash
git clone https://github.com/kyleherbel/Longplay.git
cd Longplay
./setup.sh                                   # ffmpeg, Node, Python env, Remotion, logos
```

Then open the folder in Claude Code and run the slash commands — or drive the pipeline by hand:

```bash
./longplay new my-video ~/Movies/raw.mov     # create the project
./longplay prep my-video                     # transcript + silence/breath maps
#   → cutting agent writes projects/my-video/cut_decisions.json
./longplay cut my-video                      # cut, preview, verify, pause audit
./longplay aroll my-video                    # 1440p A-roll master
#   → visuals agent builds editor/src/projects/my-video/scene*.tsx
./longplay qa                                # pacing + overlap checks
./longplay render my-video                   # final render, phone-ready audio
```

### With Claude Code

| Command | What it does |
|---|---|
| `/longplay-cut my-video ~/Movies/raw.mov` | Prep, make the cut decisions, cut, verify, and show you the preview |
| `/longplay-visuals my-video path/to/script.md` | Gather real material, then build the edit scene by scene with you |
| `/longplay-render my-video` | QA, render, master the audio, report |

[`CLAUDE.md`](CLAUDE.md) gives Claude the whole workflow and its non-negotiables. Live preview while you work:
`cd editor && npm run studio`.

## The cutting engine

- **Verbatim transcription.** Whisper transcribes *each phrase between pauses separately* — run over a whole file it
  quietly "cleans up" retakes and drops the *uh*s you need to see. Hallucination loops are stripped automatically.
- **Cut by voice, not by silence.** [`tools/nonspeech.py`](tools/nonspeech.py) maps everything below voice level — silence
  *and* inhales/exhales — while keeping soft consonants attached to words (the "t" of a quiet "test").
- **Judgement calls are explicit.** Every removal in `cut_decisions.json` quotes the exact words it removes; the engine refuses
  to run if the quote doesn't match. No micro-cuts under 0.15 s (they make the picture jitter).
- **Pace presets:** `tight` (default) · `natural` · `relaxed`.

## The visual system

The editing grammar came from a frame-by-frame study of top-performing long-form channels (parallel agents, 104 min of
footage, 5 formats) and was refined through a real edit with creator feedback:

- The talking head is connective tissue — cut-ins illustrate what's said **as it's said**, while the voice keeps going.
- One recurring **anchor** (roadmap, scoreboard) carries the structure instead of chapter cards.
- **Real material first:** official logos, launch posts, product pages, published numbers — charts are **rebuilt from the
  data** so they animate. Sources go in the description, not on screen.
- **Never fabricate evidence.** Demo footage must be the creator's real recordings; until then a labelled placeholder slot shows.

### Component library (`editor/src/components`)

| File | Components |
|---|---|
| `primitives.tsx` | `Stage`, `Title`, `Glass`, `WhiteCard`, `Window`, `ModelChip`, `Pill`, `Logo`, `Em` (black emphasis chip) |
| `graphics.tsx` | `StatCard`, `BigCaption`, `PillStack`, `AgendaPanel`, `TileRow`, `Checklist`, `Roadmap`, `FamilyDiagram`, `VersusTitle`, `ElementTiles`, `MenuMock` |
| `realmedia.tsx` | `ProofShot` (real page, push-in, highlight on the spoken line), `DataChart` (animated chart from published data), `PhotoCutIn` |
| `shoulder.tsx` | `ShoulderTile` (real app logo beside the head), `ShoulderCard` (tilted real photo drop-in) |
| `builds.tsx` | `BuildCompare` (side-by-side test with spotlight + verdict), `ScoreStrip` (scoreboard anchor), `PromptCard`, `FootageSlot` |
| `scene2–7.tsx` | Example-specific components built by section agents (benchmark tables, cost bars, rules board, timing race…) |

Every graphic is anchored to **words**, not seconds: `T.at("just above")` — re-cut the video and the graphics move with
the speech. The theme (white stage, black type, black emphasis chips, frosted glass) lives in
[`editor/src/theme.ts`](editor/src/theme.ts); swap it for your brand kit.

## Project structure

```
Longplay/
├── longplay                 # CLI (new · prep · cut · aroll · qa · render)
├── setup.sh                 # one-time install
├── CLAUDE.md                # the workflow, for Claude Code
├── .claude/commands/        # /longplay-cut · /longplay-visuals · /longplay-render
├── agents/
│   ├── cutting-agent.md         # cutting rulebook
│   ├── visual-style-guide.md    # editing grammar + creator rules
│   └── section-agent-brief.md   # brief for parallel scene agents
├── tools/                   # transcription, breath map, cut engine, verify, audits, audio master
├── editor/                  # Remotion project
│   ├── src/Edit.tsx             # timeline: A-roll + beats, camera, PiP, voice always on
│   ├── src/components/          # the component library
│   ├── src/projects/            # one folder per video (video01 = worked example)
│   └── src/qa.tsx               # pacing / overlap QA
└── projects/<name>/         # per-video data: transcript, cut decisions, EDL (media is git-ignored)
```

## Notes

- **Remotion licensing:** Remotion is free for individuals and companies with up to 3 employees; larger companies need a
  [company license](https://www.remotion.dev/license).
- **Logos** are trademarks of their owners. They are not stored in this repo — `tools/fetch_logos.sh` downloads them from
  Wikimedia Commons for editorial use.
- **Your media stays local.** Raw footage, renders, A-roll masters and screenshots are git-ignored.
- The example project ships its plan, cut decisions and transcript so you can study a complete edit; its media isn't included,
  so it won't render without the original footage.

## Roadmap

- [ ] Auto-captions burned from the verified transcript (with a brand-name glossary)
- [ ] Sound design layer (subtle whooshes/clicks on cut-ins)
- [ ] Short-form cut-downs from the long-form edit
- [ ] Windows / CUDA transcription backend

## License

[MIT](LICENSE) © 2026 kyleherbel
