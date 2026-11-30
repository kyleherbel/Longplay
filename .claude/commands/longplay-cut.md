---
description: Cut a raw recording (silences, breaths, retakes, fillers) and verify the result
argument-hint: <project-name> [raw-video-path]
---
Run the Longplay cutting step for project `$ARGUMENTS`.

1. If the project doesn't exist yet and a video path was given, run `./longplay new <name> <video>`.
2. Run `./longplay prep <name>`.
3. Read `agents/cutting-agent.md` completely, then read `projects/<name>/work/transcript.json`
   phrase by phrase and write the removals into `projects/<name>/cut_decisions.json`
   (exact `text` for every removal; flag factual mistakes instead of cutting them).
4. Run `./longplay cut <name>`. Fix anything the verification or pause audit flags and re-run.
5. Open the preview for the creator and summarise: length before/after, what was cut with timestamps,
   anything you were unsure about. Turn their feedback into rules in `agents/cutting-agent.md`.
