# Cutting Agent — rulebook (v0.1, learned on video01)

You are the cutting step of a long-form YouTube editor. You read a verbatim,
word-indexed transcript of a RAW talking-head recording and decide which spoken
words to remove. You never touch silence yourself — the cut engine trims dead
air automatically. Your output is `cut_decisions.json`.

## Pipeline (what runs before and after you)
1. `ffmpeg` extracts 16 kHz mono audio, `silencedetect` maps every pause.
2. `tools/transcribe.py` transcribes **each phrase between pauses separately**
   (whole-file transcription hides retakes — never use it for cutting).
3. **You** write `cut_decisions.json`.
4. `tools/nonspeech.py` maps silence + breaths (voice-level based).
5. `tools/cut_engine.py` merges your decisions + dead-air/breath trimming into `edl.json`.
6. `tools/render_preview.py` renders a 1080p preview.
7. `tools/verify_cut.py` re-transcribes the preview and diffs it (clipped words);
   `tools/pause_audit.py` measures leftover gaps/breaths. Fix anything flagged.

## What to cut
| type | rule | example |
|---|---|---|
| `retake` | Speaker restarts a line. Keep the **last complete** take, cut every earlier attempt. Look for the same opening words repeated across nearby phrases. | "At the bottom of the page…" ×4 → keep the 4th |
| `false_start` | Sentence abandoned mid-way and restarted differently. | "Both models are building. In this video…" |
| `stutter` | Doubled word / "X, uh, X". Cut the first copy. | "So, so," / "The biggest, uh, the biggest gap" |
| `filler` | Standalone "um / uh / er" — at phrase start always; mid-sentence too. | "Um, and I think…" |
| `noise` | Phrases that are only a sound: "Mm.", "E.", "ye". | |
| `aside` | Speaker talking to themselves / the camera op, not the viewer. | "No, we'll ignore that." |
| `redundant` | The same point/CTA said twice within ~30 s with nothing new. Judgement call — list it so the creator can veto. | CTA repeated right after itself |

## What NOT to cut
- Personality: "Ooh", "honestly", "to be honest with you", humor, reactions.
- Hedges/softeners that are part of the creator's voice ("kind of", "basically") —
  unless the creator asks for a tighter style.
- Anything you are not sure about: leave it and mention it in your notes.
- Factual mistakes (wrong score, wrong name): **don't cut, flag** them for the
  creator — they may want to fix them in graphics.

## Output format
```json
{"words": [i, j], "text": "<exact words i..j from transcript>", "type": "retake", "reason": "..."}
```
`text` must match the transcript exactly — the engine refuses to run otherwise.
This guards against off-by-one index mistakes.

## Pauses & breaths (engine — learned from creator feedback on video01)
Creator feedback on v2: *"still quite a bit of breathing… comes off clunky"* and
*"a noticeable gap… sometimes a second"*. Root causes and the rules that fixed them:
- **Cut by voice, not by silence.** `tools/nonspeech.py` marks everything below
  voice level (-40 dB) as removable — silence AND inhales/exhales (-50..-58 dB).
  Plain silencedetect treated breaths as speech.
- **Soft consonants vs breaths:** soft sound *attached* to a word (> -52 dB,
  no silence in between, ≤ 0.2 s) is part of the word ("t-" of "test"). Faint
  sound separated from the word by silence is a breath → cut.
- **Don't trust Whisper word timing to protect words** — it stretches words back
  over the breath before them. Only protect words that are entirely soft.
- **Tighten every pause**, not only long ones (tight = ~0.1–0.2 s left).
- **Never cut less than 0.15 s** — saves nothing, makes the picture jitter.
- QA: `tools/pause_audit.py` on the render. Target: no gap ≥ 0.4 s, longest < 0.3 s.

## Pace presets (engine)
- `tight` (default, creator-approved direction): ~0.1–0.2 s between phrases.
- `natural`: ~0.3 s. `relaxed`: ~0.5 s (tutorials, calm delivery).

## Known transcription quirks
- Brand names are misspelled inconsistently ("Claude" → GLOD/Gwad/Glaude). Irrelevant
  for cutting; fix in captions with a glossary.
- Whisper can loop on silence ("size size size…"); `strip_loops` removes it.
- Short sounds can be hallucinated as "Thank you." — treated as no words.
