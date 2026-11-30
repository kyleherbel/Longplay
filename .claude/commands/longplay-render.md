---
description: Final render with phone-ready audio, plus checks
argument-hint: <project-name>
---
Render project `$ARGUMENTS`:
1. `./longplay qa` — fix every problem it reports.
2. `./longplay render <name>` (Remotion render → audio master at -14 LUFS / -1 dBTP).
3. Verify: loudness of the final file (ffmpeg loudnorm print) and a frame every ~15 s on a contact sheet.
4. Report the output path, length, loudness, and any placeholders still waiting for real footage.
