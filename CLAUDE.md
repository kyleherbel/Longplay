# Longplay — instructions for Claude Code

Longplay turns a raw talking-head recording into a finished, motion-designed YouTube
video. You (Claude) are the editor: you run the pipeline, make the judgement calls
the rulebooks describe, and build the graphics in Remotion.

## The workflow
1. **Setup (once):** `./setup.sh` (Homebrew, ffmpeg, Node, Python venv, Remotion, logos).
   On Windows: `.\setup.ps1`, then every `./longplay …` below is `.\longplay …` in PowerShell, and the
   project Python is `.venv\Scripts\python.exe` instead of `.venv/bin/python`.
2. **New project:** `./longplay new <name> <raw-video>`.
   Already-cut video? Still run `new` + `prep`, write an empty `removals` list, run `cut` (it only trims dead air), then go to step 6.
3. **Prep:** `./longplay prep <name>` → verbatim, phrase-by-phrase transcript + silence/breath maps.
4. **Cutting agent:** read `agents/cutting-agent.md`, then write `projects/<name>/cut_decisions.json`
   (retakes, false starts, stutters, fillers, asides — each with the exact `text` it removes).
5. **Cut + verify:** `./longplay cut <name>` → preview, clipped-word check, pause audit. Show the
   creator the preview; turn their feedback into rules in `agents/cutting-agent.md`.
6. **A-roll master:** `./longplay aroll <name>` (1440p, headroom for punch-ins).
7. **Visuals agent:** read `agents/visual-style-guide.md` (the editing grammar + creator rules),
   look at the **Showcase** composition (every component in motion), study
   `editor/src/projects/video01/` (a complete worked example), set the project's `face`
   (head position) from a still, then build `editor/src/projects/<name>/scene*.tsx`.
   Build scene by scene and review stills with the creator.
   For long videos, split into scenes and brief parallel agents with `agents/section-agent-brief.md`.
8. **QA:** `./longplay qa` (pacing, overlaps, presence, variety; `./longplay qa <name> --list` prints
   every beat) + look at sampled frames.
9. **Render:** `./longplay render <name>` → Remotion render → phone-ready audio master at -14 LUFS.

## Non-negotiables
- The speaker's voice never stops — full-screen graphics cover the picture only.
- Not only cutaways: keep the presenter on screen wherever the content allows (style guide §1b,
  the presence ladder) — on-presenter pop-ups and pills first, then face-cam layouts, and a
  graphic with no presenter only when it needs every pixel. QA fails an edit that hides the
  presenter for more than 60 % of the runtime or more than 40 s in a row.
- Never fabricate evidence: demo/build footage must be the creator's real recordings
  (use labelled `FootageSlot` placeholders + `footage.ts` until they exist); every number
  on screen is spoken or comes from a source you can cite. Sources go in the description, not on screen.
- Real material first: official logos (`tools/fetch_logos.sh`), the company's own pages and data —
  recreate charts so they animate; never a flat static screenshot of a chart.
- Every creator correction becomes a rule in the relevant rulebook.

## Useful commands
- Remotion studio (live preview): `cd editor && npm run studio`
- Single still: `cd editor && npx remotion still src/index.ts <name> out/f.png --frame=<n>`
- A frame every 2 s of a whole edit (fast): `cd editor && npx remotion render src/index.ts <name> out/pass --sequence --every-nth-frame=60 --scale=0.4 --image-format=jpeg --log=error`
- Components live in `editor/src/components/` — reuse before building new ones:
  `shoulder.tsx` + `overlays.tsx` (on the presenter), `facecam.tsx` (face-cam layouts),
  `graphics.tsx` / `realmedia.tsx` / `builds.tsx` (full screen). The **Showcase** composition
  demos all of them; `REMOTION_SHOWCASE_AROLL=<name>/aroll_master.mp4` runs it on real footage.
