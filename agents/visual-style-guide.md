# Visuals Agent — style guide (v1)

Derived from a frame-by-frame study of 8 top-performing reference videos (~104 min,
5 formats: comparison, explainer, challenge, ranked list, news) by parallel study
agents (`tools/study_prep.py` builds the contact sheets), then refined through a full
edit with the creator's feedback. This file is the GRAMMAR — when to leave the
talking head, which visual fits which statement, how long things stay. It is not a
template: the look (colors, fonts) comes from the creator's theme, and every
graphic is built fresh from what is actually said.

---------------------------------------------------------------------------------
## 1. The five laws

1. **The talking head is connective tissue, not the show.**
   Reference split: plain speaker ~6–12 % · speaker + overlay ~15–28 % · full
   cutaway ~60–80 %. Clean A-roll runs 2–4 s between beats; ≤ 5 s in the body.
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
  Graphics landing on a cut joint also hide the jump cut.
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
- QA every render: `npm run qa` (pacing/overlaps), audio loudness vs A-roll (no silent
  cut-ins), and a sampled-frame contact sheet every ~15 s.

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
`{id, start, end, type, component, props, trigger_text, layer: "full"|"overlay"|"pip"}`
Validated by tools that check: clean A-roll gaps ≤ 5 s (except tagged opinions),
beats/min ≥ 10, every number in props appears in the transcript.
