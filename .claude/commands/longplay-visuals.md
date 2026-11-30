---
description: Build the motion-graphics edit for a cut project, scene by scene, in Remotion
argument-hint: <project-name> [path to the creator's script/notes]
---
Build the visual edit for project `$ARGUMENTS`.

1. Make sure `./longplay aroll <name>` has run.
2. Read `agents/visual-style-guide.md` and study the worked example in `editor/src/projects/video01/`.
3. Read `projects/<name>/cut_transcript.txt` and any script/notes the creator pointed to.
   Gather REAL material (official logos, launch posts, published data, product pages).
4. Plan scene 1 (hook) beat by beat, build it in `editor/src/projects/<name>/scene1.tsx`, render stills,
   review them yourself, then render the scene and show the creator. Apply feedback, record new rules.
5. Build the remaining scenes (parallel section agents with `agents/section-agent-brief.md` for long videos).
6. Run `./longplay qa`, review sampled frames, fix, then tell the creator it's ready for `/longplay-render`.
