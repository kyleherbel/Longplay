# Longplay — instructions for Claude Code

Longplay turns a raw talking-head recording into a finished, motion-designed YouTube
video. You (Claude) are the editor: you run the pipeline, make the judgement calls
the rulebooks describe, and build the graphics in Remotion.

## The workflow
1. **Setup (once):** `./setup.sh` (Homebrew, ffmpeg, Node, Python venv, Remotion, logos).
2. **New project:** `./longplay new <name> <raw-video>`.
   Already-cut video? Still run `new` + `prep`, write an empty `removals` list, run `cut` (it only trims dead air), then go to step 6.
3. **Prep:** `./longplay prep <name>` → verbatim, phrase-by-phrase transcript + silence/breath maps.
4. **Cutting agent:** read `agents/cutting-agent.md`, then write `projects/<name>/cut_decisions.json`
   (retakes, false starts, stutters, fillers, asides — each with the exact `text` it removes).
5. **Cut + verify:** `./longplay cut <name>` → preview, clipped-word check, pause audit. Show the
   creator the preview; turn their feedback into rules in `agents/cutting-agent.md`.
6. **A-roll master:** `./longplay aroll <name>` (1440p, headroom for punch-ins).
7. **Visuals agent:** read `agents/visual-style-guide.md` (the editing grammar + creator rules),
   study `editor/src/projects/video01/` (a complete worked example), then build
   `editor/src/projects/<name>/scene*.tsx`. Build scene by scene and review stills with the creator.
   For long videos, split into scenes and brief parallel agents with `agents/section-agent-brief.md`.
8. **QA:** `./longplay qa` (pacing, overlaps, plain-face stretches) + look at sampled frames.
9. **Render:** `./longplay render <name>` → Remotion render → phone-ready audio master at -14 LUFS.

## Non-negotiables
- The speaker's voice never stops — full-screen graphics cover the picture only.
- Never fabricate evidence: demo/build footage must be the creator's real recordings
  (use labelled `FootageSlot` placeholders + `footage.ts` until they exist); every number
  on screen is spoken or comes from a source you can cite. Sources go in the description, not on screen.
- Real material first: official logos (`tools/fetch_logos.sh`), the company's own pages and data —
  recreate charts so they animate; never a flat static screenshot of a chart.
- Every creator correction becomes a rule in the relevant rulebook.

## Useful commands
- Remotion studio (live preview): `cd editor && npm run studio`
- Single still: `cd editor && npx remotion still src/index.ts <name> out/f.png --frame=<n>`
- Components live in `editor/src/components/` — reuse before building new ones.
