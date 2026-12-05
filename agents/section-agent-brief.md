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
3. Components (APIs are in the code; each file starts with a "what it is for" list). See them all in
   motion first: `cd editor && npm run studio` → **Showcase**.
   ON THE PRESENTER (`layer: "overlay"` — the face stays; reach for these first):
   - `editor/src/components/shoulder.tsx` — beside the head: ShoulderTile (real logo), ShoulderSwap (logo swaps per name), ShoulderCard (tilted real photo), ShoulderStack (photo pile), ShoulderWindow (mini browser + highlight), ShoulderStat (hero number; `bare`), ShoulderBars (mini bars), ShoulderList (checklist per phrase)
   - `editor/src/components/overlays.tsx` — FloatingPills (pills around the head), KeywordPop (sticker word), PillStack lives in graphics.tsx (`anchor` moves it), CaptionSwap (pill whose line swaps; `~~strike~~`), WordCaption (word-by-word on real timing via `T.words()`), Punchline, StepPill, LowerThird, SectionChip + MiniScore + HudCounter (HUD), Toast, ChatBubbles, ArrowNote, GlanceCard (card over the blurred presenter), Backdrop
   - `editor/src/components/graphics.tsx` — StatCard, BigCaption, PillStack (overlays) · full-screen: TitleReveal, RankCard, TileRow, Checklist, Roadmap (recurring anchor), ElementTiles, FamilyDiagram, VersusTitle, MenuMock · AgendaPanel (pip)
   WITH A FACE CAM (the cutaway that keeps the face):
   - `editor/src/components/facecam.tsx` — stage layouts (`layer: "pip"` + `cam: "half-left" | "half-right" | "split-left" | "split-right" | "pip-left" | "pip-right" | "card"`): PanelList, PanelStat, PanelShot, PanelPrompt, CardCaption, CamPanel (free area for anything bespoke) · float layouts (`layer: "full"` + `cam: "bubble-br"` etc.): ScreenStage (recording + label + hopping highlight + pills)
   - `editor/src/components/builds.tsx` — BuildCompare (side-by-side test, spotlight, captions, verdict on the seam; add `faceCam` + beat `cam: SEAM_CAM`), VerdictBadge, ScoreStrip (scoreboard anchor), PromptCard, FootageSlot
   FULL SCREEN, REAL MATERIAL:
   - `editor/src/components/realmedia.tsx` — PhotoCutIn, ProofShot (real page screenshot, push-in, highlight box), DataChart (animated line chart from published data)
   - `editor/src/components/primitives.tsx` — Stage, Title, Kicker, Glass, WhiteCard, Slot, Window, ModelChip, Pill, Logo, Em, Rich (`**word**` = black emphasis chip), Scribble
   - `editor/src/Edit.tsx` — Beat type: `{id, start, end, layer: "full"|"overlay"|"pip", el, camera?, cam?, enter?, exit?, note}`.
     `camera: {zoom: n | [from,to], x?, y?, ease?, whip?}` overrides the automatic punch-in on the speaker.
     `cam` = face-cam layout (above). `enter: "rise"` / `exit: "drop"` = slab transition for a section anchor
     (only when the presenter is on screen right before it).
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
- Pacing (style guide §1): plain talking head ≤ ~5 s between beats (opinions/first-person takes may run ≤ 8 s or get a punch-in instead of a graphic); ~10–14 beats/min.
- NOT ONLY CUTAWAYS (style guide §1b, the presence ladder). For every beat pick the highest rung that can carry it: (1) camera move → (2) something ON the presenter (§2b table) → (3) GlanceCard → (4) half / split / pip panel → (5) full graphic WITH a face cam → (6) full graphic, no presenter. In your range the presenter must be hidden for ≤ 45 % of the time and never more than 40 s in a row; at least half of your beats should be rungs 1–5. Never the same on-presenter element 3× in a row; a run of PillStacks is the usual failure (swap one for ShoulderList, FloatingPills, KeywordPop, CaptionSwap).
- A float cam (`cam: "bubble-br"`) only goes where the graphic leaves that corner free: render a still and look. It must never cover a number or a label (use `bubble-mr`/`bubble-bl`, or leave it off).
- If the creator says "on the left / on the right / down here", the picture must match those words.
- An on-presenter card may not sit empty: time its `at` to the phrase that names it (title first, rows/values on their own words).
- Anchors: the Roadmap (steps = ROADMAP) returns at a section change (scene 2 → active 1, scene 3 → active 2, build tests → active 3, final verdict → active 4) for 2–4 s. Alternate its two forms so it doesn't repeat: the full-screen Roadmap (`enter: "rise"`) and the SectionChip HUD on the presenter. During the build tests the scoreboard returns after each verdict: MiniScore HUD on the presenter for most stamps and for each "new build" marker, full-screen ScoreStrip for the first stamp and the finale.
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
2. Edit ONLY `editor/src/projects/<project>/scene<N>.tsx` (export `scene<N>(T): Beat[]`). New components go in a NEW file `editor/src/components/scene<N>.tsx`. Do NOT edit shared files (primitives, graphics, realmedia, shoulder, overlays, facecam, builds, Edit, lib/*, theme, shared, index, Root, scene1). If a shared component has a bug, work around it locally and report it.
3. Every beat must lie inside your range: `start >= <scene start>` and `end <= <scene end>`. Full-screen beats must not overlap each other; an overlay may sit on top of A-roll only (not on a full beat).
4. Check: `cd editor && npx tsc --noEmit`, then render 15–25 stills across your range
   `npx remotion still src/index.ts Video01 out/s<N>/f<frame>.png --frame=<frame> --log=error` (frame = seconds × 30),
   combine them into a contact sheet with PIL (`../.venv/bin/python`; on Windows `..\.venv\Scripts\python.exe`) and LOOK at it. Fix overlaps, empty stages, empty on-presenter cards, a face cam covering content, text overflow, unreadable sizes (body ≥ 30 px, titles ≥ 70 px), anything off-brand. Iterate.
   Run `npm run -s qa -- <project> --list` for the beat list with each beat's rung, the presence split and the variety notes.
   (A whole range fast: `npx remotion render src/index.ts <Composition> out/s<N>/seq --sequence --frames=<from>-<to> --every-nth-frame=60 --scale=0.4 --image-format=jpeg --log=error`.)
   Do NOT render the full video (the lead does the final render).
5. Final reply (≤ 300 words): beat list (mm:ss, rung, component, trigger phrase), your range's presence split (hidden / face cam / overlay), assets you added + their source URLs, and flags (factual conflicts, missing real material, shared-component bugs).
