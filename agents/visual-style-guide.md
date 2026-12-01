# Visuals Agent — style guide (v2)

Derived from a frame-by-frame study of 11 top-performing reference videos (~147 min,
two channels, 5 formats: comparison, explainer, challenge, ranked list, news) by parallel
study agents (`tools/study_prep.py` builds the contact sheets), then refined through a full
edit with the creator's feedback. This file is the GRAMMAR — when to leave the
talking head, how much of the presenter stays on screen, which visual fits which
statement, how long things stay. It is not a template: the look (colors, fonts) comes
from the creator's theme, and every graphic is built fresh from what is actually said.

v2 (creator feedback, round 3: "instead of only having cutaways… face-cam cutaways,
things that pop up over my shoulder, pills that pop up"): the second study looked only at
what happens WHILE THE PRESENTER IS VISIBLE. Result: §1b (the presence ladder), §2b
(on-presenter triggers), §2c (face-cam layouts), new motion rules in §5, presence +
variety checks in QA. See every component in motion: `cd editor && npm run studio` → **Showcase**.

---------------------------------------------------------------------------------
## 1. The five laws

1. **The talking head is connective tissue, not the show — but the presenter rarely leaves.**
   Plain face is rationed (≈6–20 % of runtime, 2–4 s at a time; ≤ 5 s in the body), yet the
   best-performing references keep the presenter ON SCREEN for most of the video: a corner
   face cam over recordings and data (27–41 % of runtime), side panels (≈8 %), overlays on
   the full-frame presenter (5–28 %). Between 36 % and 80 % is a graphic with no presenter
   at all; this creator wants the low end of that range (round 3). See §1b.
2. **The screen never rests.** ~11–14 major beats/min for the whole video
   (hook: 20–40/min). A graphic held longer than ~3 s must keep building
   (next bar, next pill, next node) in sync with speech.
3. **Show it exactly when it's said.** Every number, list item, name and clause
   lands on its spoken word (word timestamps from `cut_transcript.json`).
   Charts start empty and grow per spoken value.
4. **Color carries meaning, not decoration.** One ACCENT = subject / good /
   winner / keyword. NEGATIVE (red) = loser / failure / caveat. HIGHLIGHT
   (yellow) = marker on quotes and documents. Everything else neutral.
5. **One recurring "anchor" object carries the structure.** A roadmap,
   scoreboard, tier row or tracker that returns at every section with its state
   advanced (past = done/lit, current = glowing, future = blurred/locked).
   Never a standalone "Chapter 3" title card.

Exception that makes it human: **opinions stay on the face.** First-person
takes ("honestly I think…", "I'd rather…") get clean A-roll — up to ~8 s —
or a punch-in. That's where the longest clean stretches live.

---------------------------------------------------------------------------------
## 1b. The presence ladder (creator rule: not only cutaways)

For every beat, pick the HIGHEST rung that can carry the content. Step down only when
the content needs more room. A cut-in that hides the presenter is the last resort, not
the default.

| Rung | The presenter is… | How (Edit.tsx) | Use it for |
|---|---|---|---|
| 1 | full frame, camera moves | `camera` only: punch 1.18–1.25, slow push, `whip` | opinions, jokes, a re-anchor between two graphics |
| 2 | full frame with something on them | `layer: "overlay"` — shoulder pop-ins, pills, captions, HUD (§2b) | a name, a number, a short list, a label of the claim |
| 3 | blurred behind one card | `GlanceCard` (overlay) | one detail that needs 2–4 s of reading |
| 4 | half the frame / a framed tile | `layer: "pip"` + `cam: "half-left"`, `"split-left"`, `"pip-left"`, `"card"` (§2c) | 8–16 s of structured detail: rules, agenda, a prompt typing, a hero stat, a page |
| 5 | a face cam on the graphic | `layer: "full"` + `cam: "bubble-br"` (or `tile-*`, `SEAM_CAM`) (§2c) | screen recordings, side-by-side demos, proof pages, charts with a free corner, the CTA |
| 6 | gone (voice only) | `layer: "full"` | dense graphics that need every pixel: tables, full charts, bespoke diagrams, the anchor |

Targets, checked by `./longplay qa` (reference range → our rule):
- Presenter hidden (rung 6): **≤ 45 % of runtime** (QA fails above 60 %), never more than
  **40 s in a row** — add a face cam to one of those cut-ins or return to the presenter.
- Face-cam layouts (rungs 4–5): 20–50 %. On-presenter overlays (rungs 2–3): 15–35 %.
- Plain face: ≤ 12 %, in 2–5 s stretches (a 0.6–3 s "re-anchor" on the plain presenter
  between two graphics is a feature: one linking sentence, then away again).
- video01 after this rule: hidden 16 % · face-cam layouts 50 % · overlays 31 % · plain 1 %
  (before: 71 % / 1 % / 25 % / 1 %).

---------------------------------------------------------------------------------
## 2. Speech → visual trigger rules

| When the speaker… | Show | Typical hold |
|---|---|---|
| says a single important number | **StatCard** docked bottom-left/right over A-roll (label, count-up, tick bar, subline) | 4–7 s |
| compares 2 numbers / 2 options ("X vs Y") | **VersusCards** full-screen, huge numbers count up, ✕ badge on loser | 4–8 s |
| gives 3+ comparable numbers (scores, prices, times) | **BarChart** / **RevealTable**, empty first, each value grows on its word; subject in accent, others neutral, worse = red | 10–20 s |
| describes change over time | **LineChart** that adds a point per spoken value, delta bracket at end | 6–12 s |
| lists features / attributes / conditions (2–4 items) | **PillStack** appended one per phrase, over A-roll or footage; positive = accent dot, caveat = red dot | 3–10 s |
| explains a process / "how it works" / cause → effect | **FlowDiagram** — nodes light per clause, edges draw, failure path turns red | 8–20 s |
| uses an analogy ("think of it like…") | **bespoke analogy visual** that makes it literal (and plays both outcomes) | 6–12 s |
| defines a term | **DefinitionCard** (term, word-by-word definition) | 3–5 s |
| states a takeaway / moral / rule of thumb | **TakeawayCaption** — big lower-centre line, paraphrased tighter than speech, ONE accent keyword | 3–6 s |
| quotes a tweet / doc / article / filing | **ProofCard** — screenshot framed, slow push-in, yellow marker sweep across the key clause, source tag | 4–9 s |
| names a product / model / company | **LogoPop** beside the head or **ModelChip** (logo + name) | 2–4 s |
| introduces a person | **LowerThird** (name + role) | 5–8 s |
| "as you can see / here's what it built" | **ScreenFrame** — footage in a window mock, slow push-in, label chip, zoom/box on the detail being described | 1–3 s per feature in montages, 7–14 s for a walk-through |
| compares two outputs side by side | **SideBySide** — "Test N: name" title, two framed panels with ModelChips, spotlight follows narration, descriptor caption under each, **verdict badge on the seam** | 5–20 s |
| reveals a result / verdict | anchor object returns with the new state + **VerdictBadge** / stamp | 2–5 s |
| moves to a new section | **anchor object** returns (2–4 s) with handwritten-style note on the active item | 2–4 s |
| speculates abstractly with nothing concrete to show | captioned **B-roll** (never B-roll without a caption) | 2–4 s |
| jokes / absurd detail | big unboxed **Punchline** text + punch-in on the face | 1–3 s |
| shares an opinion | **clean A-roll** or punch-in — do NOT cover it | ≤ 8 s |

Caveats are always small (pill with red dot), never a full card.
Numbers about the creator/audience can use a "You" marker on the chart.

---------------------------------------------------------------------------------
## 2b. On-presenter triggers (`layer: "overlay"` — the face stays)

Before reaching for a full-screen component from the table above, check this one.

| When the speaker… | Put ON the presenter | Hold |
|---|---|---|
| names a product / company | **ShoulderTile** (real logo beside the head) | 2–6 s |
| names 3+ products in one breath | **ShoulderSwap** (one tile, the logo swaps per name) | 1 s per name |
| sets up "X vs Y" | two **ShoulderTile**s flanking the head (+ a `KeywordPop` "vs") | 5–7 s |
| mentions a launch / a person / a place there is a real photo of | **ShoulderCard** (tilted photo drop-in) · several → **ShoulderStack** | 4–8 s |
| quotes a page in passing | **ShoulderWindow** (mini browser, marker highlight on the line) | 4–6 s |
| says ONE number in passing | **ShoulderStat** (card) · the biggest number of the video → `bare` + whip zoom · detail matters → **StatCard** docked at the bottom | 4–7 s |
| compares 2–3 numbers quickly | **ShoulderBars** (mini bars grow on each spoken value) | 8–14 s |
| lists 2–4 conditions / criteria / what a test checks | **ShoulderList** (rows fill per phrase; `mood: "bad"` = red cross) | 6–14 s |
| lists 3–6 short items fast | **FloatingPills** (pop around the head, one per item) | 4–8 s |
| lists features with a caveat | **PillStack** (row along the bottom; `anchor="left"/"right"/"top"` to move it) | 3–10 s |
| lands on the one word the sentence turns on | **KeywordPop** (tilted sticker word; two = a pair like "Smarter" / "Cheaper") | 2–5 s |
| states a claim, then turns it ("not this… but this", "easy… hard", a retired thing) | **CaptionSwap** (one pill; the line swaps in place; `~~word~~` gets struck through) | 3–8 s per line, ≤ 3 lines |
| asks THE question / says an emphatic sentence | **WordCaption** fed by `T.words()` (lands word by word on the real timing; `ghost`, `boxed={false}` for hook lines) | the sentence |
| states a takeaway | **BigCaption** (paraphrased tighter than speech, ONE keyword) | 3–6 s |
| jokes / gives a one-line answer | **Punchline** (huge unboxed line) + punch-in or whip | 1–3 s |
| walks through steps / numbered rules | **StepPill** (`label="Rule"`, `"Fix"`, `"Mistake"`) | per step |
| introduces a person | **LowerThird** | 5–8 s |
| moves to a new section | **SectionChip** ("02 · The numbers" + progress) — alternate with the full-screen anchor | 2–4 s |
| reaches a verdict / starts a new round | **MiniScore** (the scoreboard as a HUD; the new result stamps in) | 3–5 s |
| tracks a running quantity (time, money, count) | **HudCounter** at each checkpoint | ~3 s |
| reports news ("X just released…") | **Toast** (notification card with the real logo) | 3–5 s |
| voices the viewer's question | **ChatBubbles** | 3–6 s |
| points at something in frame | **ArrowNote** | 2–4 s |
| needs one detail read (a small table, two prices) | **GlanceCard** over the blurred presenter | 2–4 s |

Rules for this layer (from the second study):
- **Captions label the claim; they never transcribe it.** 2–7 words, one keyword. Not a subtitle track.
- **One idea on the presenter at a time.** Two elements may share the frame only when they are
  one idea (two logos for "X vs Y", a logo + its caveat pill).
- **Never the same element three times in a row**, and no single element above ~40 % of the
  on-presenter beats (QA lists the counts and flags runs). A run of pills is the commonest failure:
  swap one for a ShoulderList, FloatingPills, KeywordPop or CaptionSwap.
- Keep the head clear: shoulder elements sit beside it (they read the project's `face`), captions
  and pills below the chin, HUD in the top corners.
- Entrances are animated; exits are a quiet 6-frame fade in place. Nothing slides out.
- With an offset punch (`camera: { zoom: 1.3, x: -170 }`) the presenter moves aside and a larger
  card fits: pass `x`/`y` to the shoulder element, since it no longer sits at the default slot.
- Not possible without a subject matte: anything BEHIND the presenter (giant glyphs behind the
  head, a card tucked behind the shoulder). Don't fake it.

---------------------------------------------------------------------------------
## 2c. Face-cam layouts (the cutaway that keeps the face)

**Stage layouts** — `layer: "pip"` + `cam`. The presenter glides into a frame; the element
fills the free area (`components/facecam.tsx`: PanelList, PanelStat, PanelShot, PanelPrompt,
CardCaption, or anything inside `CamPanel`).
- `half-left` / `half-right`: the presenter keeps half the frame at full height and a panel
  slides in over the other half. The default for structured detail: rules, criteria, "my take",
  a prompt typing. Hold 8–16 s; when the same list returns later, bring the same panel back
  with the earlier rows already lit (`at={-1}`).
- `split-left` / `split-right`: tall portrait tile + wide graphic (hero stat with bars, a page).
- `pip-left` / `pip-right`: 16:9 frame + list (the agenda with its last item locked).
- `card`: framed presenter centred, one takeaway line underneath (`CardCaption`).

**Float layouts** — `layer: "full"` + `cam`. A small face cam sits on the graphic.
- `bubble-br` is the house position (bottom-right). Keep it there for the whole video; use
  `bubble-bl` only when the graphic's content sits in that corner. `tile-*` = rounded window.
- `SEAM_CAM` (builds.tsx): the cam sits on the seam under a `BuildCompare`. Use it for every
  side-by-side walk-through — the narration says "on the left… on the right", so the picture
  must stay side by side (never swap it for a single-screen view the words don't match).
- `ScreenStage` is built for a single recording + bubble: label chip, a highlight box that hops
  to what is being described, feature pills on the side away from the cam.
- Only add a float cam where the graphic leaves that corner free. Render a still and look:
  a face cam covering a number or a label is worse than no face cam.
- The engine picks the move: coming from the presenter, the full frame **shrinks and tumbles into
  its corner** while the graphic is already underneath, and grows back out at the end; coming
  from another graphic it hard-cuts and pops; between two float beats it stays put (or glides if
  the corner changes). You only write `cam`.

Sequencing that keeps it from feeling repetitive: presenter → corner cam over a demo →
presenter punch for the opinion → half-panel for the structured part → full graphic for the
dense chart → back. Roughly every 20–60 s the WAY the presenter is shown should change.

---------------------------------------------------------------------------------
## 3. Video structure

**Hook (first 20–60 s)** — OPEN ON THE PRESENTER (creator rule; most talking-head
videos start on the person and get right into it). Make those first seconds alive:
slow camera push-in (1.00→1.12) + real material popping in beside the shoulders as
it is named (`ShoulderCard` tilted official photo, `ShoulderTile` real app logo).
Then cut to the first data cut-in.
1. Put the headline claim on screen as data within the first ~10 s.
2. The viewer's question as pills ("Paying for X?", "Switch to Y?").
3. "In this video" agenda (speaker shrinks to PiP beside a list) with the LAST
   item locked/blurred as a curiosity gap.
4. First appearance of the anchor object → straight into section 1.

**Each section** runs the same internal loop (vary the medium, not the order):
anchor return → setup (definition / test title / posting) → evidence (screen,
proof doc, demo footage) → numbers (stat chips, chart) → verdict / takeaway.

**Outro**: final anchor state (full scoreboard / all cards lit) → verdict card
("My take": two options, ✕ on the rejected) → recommendation panels → one
takeaway caption → CTA (subscribe/like mock or community link) → clean sign-off.

**Callbacks**: re-use earlier charts/diagrams with a new caption to land a
conclusion instead of drawing new ones. Repetition of the same component with
a new state reads as structure, not as laziness.

---------------------------------------------------------------------------------
## 4. Format playbooks

- **A vs B comparison** (our video01): give each contender a fixed color +
  ModelChip for the whole video and say it once. Anchor = round tracker / tally
  strip (one tile per test, filled with the winner's color or "Tie"). Per round:
  "Test N" title → prompt shown (typed into a chat mock) → output A → output B →
  SideBySide with spotlight → receipts (time/cost table) → verdict badge →
  tally update. Finale: full scoreboard count-up.
- **Explainer**: anchor = roadmap of concepts. Per concept: roadmap hop →
  definition → mechanism diagram or analogy → proof → status chips (availability,
  price, caveats). Vary the stage color per part to avoid sameness.
- **Challenge / experiment**: anchor = tracker/board with a running counter
  (money, score, jobs) that rolls up; per item: setup (highlighted requirement) →
  evidence (terminal/screen with colored line highlights) → result stamp → counter.
- **Ranked list**: anchor = leaderboard whose rows start LOCKED and unlock with
  their score as each item is judged; thresholds as reference lines.
- **News**: backbone = ProofCards of the source with one highlighted sentence
  at a time; hero stat card for the headline number; opinion section = clean A-roll.

---------------------------------------------------------------------------------
## 5. Motion language

- **Between beats: hard cuts.** No whooshes, glitches, spins or flashy wipes.
  Graphics landing on a cut joint also hide the jump cut. Two exceptions, both built in:
  the face cam tumbling into / out of its corner (§2c), and the **slab** — a full graphic
  rising from below over the presenter (`enter: "rise"`, `exit: "drop"`) for section
  handoffs, at most ~3 per video and only when the presenter is on screen before it.
- **Camera on the presenter.** Slow pushes (1.0 → 1.1) only while something is on the
  presenter; plain shots stay locked off. Punch-in cuts (1.18–1.25) on emphatic lines.
  **Whip zoom** (`camera: { zoom: 1.25, whip: true }`) 2–3 times per video, on THE number,
  THE question, THE answer.
- **Inside graphics: everything builds** — springs for entrances (scale 0.9→1 +
  fade, 6–12 frames @30fps), count-ups (~18–20 frames, ease-out), bars grow from
  baseline, strokes draw on (strokeDashoffset), text types or reveals
  word-by-word, highlighter wipes left→right, inactive items dim to ~35–40 %.
- **"Camera" moves inside a scene** (title moves to header, cards shrink to a
  corner, speaker scales into a PiP) instead of cutting to a new layout.
- Footage and documents get a slow push-in (1.0 → 1.08 over the shot).
- Exits are quick (fade 6 frames). Nothing lingers after its sentence ends.

---------------------------------------------------------------------------------
## 5b. Lessons from the full video01 edit
- **Never an empty stage.** A cut-in shows its structure immediately (title, rows,
  labels, axes); only the VALUES wait for their spoken word. Caught by review at 3:07
  (empty card for 7 s) and 15:18 (blank title stage for 2 s).
- **Scoreboards show per-round winners, not spoken running totals** when the speaker's
  arithmetic is off — never put a wrong number on screen.
- **Build/demo footage is the creator's real recordings only.** Until delivered, use
  labelled placeholder slots registered by label (`projects/<video>/footage.ts`), so one
  line swaps every appearance.
- Show exact published values (95.2 %, $6.44) even when the speaker rounds.
- QA every render: `npm run qa` (pacing, overlaps, presence, variety; add `-- <project> --list`
  for the beat list), audio loudness vs A-roll (no silent cut-ins), and a sampled-frame
  contact sheet every ~15 s.
- **The picture must match the words about the picture.** If the creator says "on the left",
  the thing is on the left. Layout changes that break a spoken reference are not allowed
  (round 3: single-screen walk-throughs were rejected for video01 because every test is
  narrated left/right → side by side with the seam face cam instead).
- Set the project's `face` (head position, `projects/<name>/index.tsx`) from a still before
  building: shoulder elements, floating pills and every face-cam crop are placed from it.

## 6. Design system rules (the look comes from the creator's theme)

Theme tokens (per creator, `editor/src/theme.ts`): background, surface, accent,
negative, highlight, text, muted, fonts (sans / display-number / handwritten).

**Default look = white stage, black type, black accents, frosted glass** (creator
feedback on video01, round 2: dark navy "horrible"; the blue liquid-glass version was
"too close" to its inspiration → white + black). Rules of that look:
- Stage: warm white (#F6F6F4) with a faint dot grid and a soft white center light.
- Surfaces: frosted white glass (1.5px hairline border, inset top highlight, soft
  neutral shadow) and solid white cards. Empty slots = dashed faint outlines.
- Type: Inter 500–600, black. Emphasis = **inverted chip** (white text on a black
  rounded block) — the signature accent. No colored keyword text.
- Color comes ONLY from real brand material: logos, brand colors for chart lines,
  real photos/screenshots.

**Real material first (creator rule).** Use the real logos (Gemini, Claude, ChatGPT,
Google… in `editor/public/logos`), the company's own launch post, model card, charts
and photos. Charts/graphs are RECREATED from the published numbers so they animate
(lines draw, bars grow, callouts land on the spoken word) — never a flat static
PNG. Real pages appear as short "proof" cut-ins (browser frame, push-in, highlight
on the exact line being said) with a source tag. Every number cites its source.

**No sources on screen** (creator rule: "clunky"). Keep each asset's source as
metadata in the plan for the video description — never as an on-screen tag/eyebrow.

**Camera on the A-roll.** Every other cut segment is framed ~10% tighter (automatic
alternating punch-in, anchored on the face) so jump cuts read as camera changes.
Beats can override: slow push-ins for hooks, tight punch (≈1.2) for questions,
jokes and emphatic lines.

**Cutaways are cut-ins under the voice.** The speaker's audio NEVER stops: full-screen
graphics cover the picture only (QA: measure loudness during graphics — must match
A-roll, not -91 dB silence).

Rules that hold for any theme:
- Dark-glass cards: ~16–20 px radius, 1 px subtle border, soft shadow; active =
  accent border + glow; inactive = dimmed, future = blurred.
- Titles: sentence case, bold sans, **last clause in accent** ("The **receipts**").
- Big numbers: very large, heavy, italic — the hero of their card.
- Micro-labels: UPPERCASE, wide tracking, small.
- A handwritten/serif-italic annotation font with drawn arrows for editorial
  asides ("the verdict", "way bigger") — adds a human voice.
- Many graphics sit inside the same window-chrome frame → feels like one app.
- One cohesive system for the whole video; one deliberate variation (e.g. a
  different stage color for the hook or for a part) at most.

---------------------------------------------------------------------------------
## 7. Anti-sameness (members' videos must not look cloned)

- Vary the evidence medium section to section (screen → doc → chart → analogy).
- Vary HOW the presenter is shown (the rungs of §1b) at least as often as the graphics.
- Build bespoke visuals for analogies and mechanisms — never a generic icon grid.
- Never reuse another creator's assets, branding, mascot or exact palette.
- Each video gets its own anchor object designed around its structure.
- Default theme ≠ reference palette; the creator's brand kit overrides it.

---------------------------------------------------------------------------------
## 8. What the visuals agent needs as input

- `cut_transcript.json` (word timings on the cut timeline) + the cut A-roll.
- Creator assets: screen recordings / outputs of anything they demo, screenshots
  of sources they cite, logos, brand kit (colors, fonts, logo).
- When an asset is missing: rebuild it as a motion graphic (charts, tables,
  prompts typed in a chat mock) or flag it in `assets_needed.md`. Never invent
  data — every number shown must be one the speaker said or a cited source.

## 9. Output: `visual_plan.json`
A list of beats on the cut timeline:
`{id, start, end, type, component, props, trigger_text, layer: "full"|"overlay"|"pip", cam?, camera?, enter?, exit?}`
Validated by tools that check: clean A-roll gaps ≤ 5 s (except tagged opinions),
beats/min ≥ 10, presenter hidden ≤ 45 % and ≤ 40 s in a row, ≥ 5 kinds of on-presenter
element, every number in props appears in the transcript.
