# Section-agent brief — parallel visual edit (Remotion)

> Used when a long video is split into scenes and several agents build them in
> parallel. Replace `<project>` with your project name (e.g. `<project>`).

You are one of several agents building the visual edit of a YouTube video in
parallel. Each agent owns ONE time range (a "scene") and writes ONE scene file.
The creator has approved scene 1 — match its quality and conventions exactly.

Project root: the repo root. Remotion project: `editor/` (on macOS run `export PATH=/opt/homebrew/bin:$PATH` first).

## Read first (in this order)
1. `agents/visual-style-guide.md` — the editing grammar + the creator's rules.
2. `editor/src/projects/<project>/scene1.tsx` — the approved reference scene.
3. Components (APIs are in the code):
   - `editor/src/components/primitives.tsx` — Stage, Title, Kicker, Glass, WhiteCard, Slot, Window, ModelChip, Pill, Logo, Em, Rich (`**word**` = black emphasis chip), Scribble
   - `editor/src/components/graphics.tsx` — TitleReveal, RankCard, StatCard (overlay), BigCaption (overlay), PillStack (overlay), AgendaPanel (pip), TileRow, Checklist, Roadmap (recurring anchor), ElementTiles, FamilyDiagram, VersusTitle, MenuMock
   - `editor/src/components/realmedia.tsx` — PhotoCutIn, ProofShot (real page screenshot, push-in, highlight box), DataChart (animated line chart from published data)
   - `editor/src/components/shoulder.tsx` — ShoulderTile (real app logo tile beside the head), ShoulderCard (tilted real photo beside the head)
   - `editor/src/components/builds.tsx` — BuildCompare (side-by-side test, footage slots, spotlight, captions, verdict on the seam), VerdictBadge, ScoreStrip (recurring scoreboard anchor), PromptCard (real prompt typing)
   - `editor/src/Edit.tsx` — Beat type: `{id, start, end, layer: "full"|"overlay"|"pip", el, camera?, note}`. `camera: {zoom: n | [from,to], x?, y?, ease?}` overrides the automatic punch-in on the speaker.
   - `editor/src/projects/<project>/shared.tsx` — BUILDS, RESULTS, resultsBefore(i), ROADMAP
4. Transcript of the CUT video: `projects/<project>/cut_transcript.txt` (sentences) and
   `editor/src/projects/<project>/cut_transcript.json` (word timings). Anchor every cue with
   `T.at("phrase", after)` / `T.end(...)` — phrases match normalized words (lowercase,
   punctuation dropped, tokens as Whisper wrote them, e.g. "5 .5" → tokens "5" "5").
   ALWAYS pass `after = <your scene start>` so you don't match an earlier occurrence.
5. The creator's own planning docs for the video if they exist (script, notes, visual ideas) —
   the lead agent passes their location in your assignment.

## Creator rules (non-negotiable)
- Look: WHITE stage, BLACK type, BLACK accents (`**word**` chip). Color only from real logos/brand material. Inter 500–600.
- REAL material first: official logos (`editor/public/logos/`), the company's own pages, photos, published numbers. Recreate charts from real numbers so they ANIMATE (never a flat static PNG). Real pages appear as short ProofShot cut-ins with a highlight on the line being said.
- NO sources on screen (no "Source:" tags/eyebrows). Put sources in your report instead.
- Voice never stops (handled by Edit.tsx — don't add audio).
- Cut-ins illustrate what is said AS it is said: every cue lands on its word.
- Never invent numbers: only numbers the speaker says or that a source you cite publishes.
- NEVER fabricate what Neon/Claude built. Build footage = `FootageSlot` placeholders via BuildCompare `footage: { label: "Neon's website" }` (no src). The creator will drop in real recordings later.
- Pacing (style guide §1): plain talking head ≤ ~5 s between beats (opinions/first-person takes may run ≤ 8 s or get a punch-in instead of a graphic); ~10–14 beats/min; mix full-screen cut-ins, overlays on the speaker (StatCard, PillStack, BigCaption), shoulder pop-ins (ShoulderTile/ShoulderCard with REAL logos/photos), camera overrides (punch 1.18–1.25 for emphatic lines/jokes, slow push for build-ups). Don't use the same component more than ~2× in a row.
- Anchors: the Roadmap (steps = ROADMAP) returns at a section change (scene 2 → active 1, scene 3 → active 2, build tests → active 3, final verdict → active 4) for 2–4 s. During the build tests, ScoreStrip returns after each verdict (stamp the new result).
- Scoreboard: show per-build WINNERS (RESULTS in shared.tsx), never running numbers — the creator's spoken totals (1-2, 2-2, 3-2) don't add up; flag it, don't display it. Final totals = Claude 3 wins · Neon 1 win · 1 tie.

## Assets
- Logos: `tools/fetch_logos.sh` puts these in `editor/public/logos/`: gemini-icon.svg, gemini-wordmark.svg, claude-icon.svg, claude-wordmark.svg, chatgpt-icon.svg, openai-icon.svg, google-g.svg, anthropic-wordmark.svg. Need another (e.g. Airbnb, Google AI Studio, Skool)? Download the official one from Wikimedia Commons:
  `curl -sL -A "video-editor-asset-fetch/1.0" -o editor/public/logos/<name>.svg "https://commons.wikimedia.org/wiki/Special:FilePath/<File name.svg>"` (find names via the Commons search API). Check the file is an SVG/PNG, not HTML.
- Put your other assets in `editor/public/<project>/s<N>/` (your scene number only).
- Page screenshots (Google Chrome headless, kill after 45 s — it can hang):
  `( "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="${TMPDIR:-/tmp}/longplay-chrome-s<N>" --window-size=1440,2400 --force-device-scale-factor=1.5 --screenshot="$PWD/editor/public/<project>/s<N>/<name>.png" "<url>" >/dev/null 2>&1 & P=$!; sleep 45; kill $P 2>/dev/null )`
  Screenshot is 2160 px wide at that scale. View it, then pick crop/highlight boxes in screenshot px.
- Already available / verified facts: the lead agent lists the assets already gathered
  (screenshots, official images, data) and the facts already verified for THIS video here.
  Verify anything else you show against an official page.

## How to work
1. Plan your beats against the transcript (write the plan as comments).
2. Edit ONLY `editor/src/projects/<project>/scene<N>.tsx` (export `scene<N>(T): Beat[]`). New components go in a NEW file `editor/src/components/scene<N>.tsx`. Do NOT edit shared files (primitives, graphics, realmedia, shoulder, builds, Edit, theme, shared, index, Root, scene1). If a shared component has a bug, work around it locally and report it.
3. Every beat must lie inside your range: `start >= <scene start>` and `end <= <scene end>`. Full-screen beats must not overlap each other; an overlay may sit on top of A-roll only (not on a full beat).
4. Check: `cd editor && npx tsc --noEmit`, then render 15–25 stills across your range
   `npx remotion still src/index.ts Video01 out/s<N>/f<frame>.png --frame=<frame> --log=error` (frame = seconds × 30),
   combine them into a contact sheet with PIL (`../.venv/bin/python`) and LOOK at it. Fix overlaps, empty stages, text overflow, unreadable sizes (body ≥ 30 px, titles ≥ 70 px), anything off-brand. Iterate.
   Do NOT render the full video (the lead does the final render).
5. Final reply (≤ 300 words): beat list (mm:ss, component, trigger phrase), assets you added + their source URLs, and flags (factual conflicts, missing real material, shared-component bugs).
