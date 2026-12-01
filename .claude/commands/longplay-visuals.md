---
description: Build the motion-graphics edit for a cut project, scene by scene, in Remotion
argument-hint: <project-name> [path to the creator's script/notes]
---
Build the visual edit for project `$ARGUMENTS`.

1. Make sure `./longplay aroll <name>` has run.
2. Read `agents/visual-style-guide.md` (especially §1b the presence ladder, §2b on-presenter triggers,
   §2c face-cam layouts), look at the `Showcase` composition, and study the worked example in
   `editor/src/projects/video01/`. Render one plain still of the A-roll and set `face` in
   `editor/src/projects/<name>/index.tsx` to the presenter's head position.
3. Read `projects/<name>/cut_transcript.txt` and any script/notes the creator pointed to.
   Gather REAL material (official logos, launch posts, published data, product pages).
4. Plan scene 1 (hook) beat by beat, build it in `editor/src/projects/<name>/scene1.tsx`, render stills,
   review them yourself, then render the scene and show the creator. Apply feedback, record new rules.
5. Build the remaining scenes (parallel section agents with `agents/section-agent-brief.md` for long videos).
6. Run `./longplay qa <name> --list`: no problems, presenter hidden ≤ 45 %, no run of the same
   on-presenter element. Render a frame every 2 s of the whole edit, look at every contact sheet
   (empty cards, a face cam covering content, overlaps), fix, then tell the creator it's ready for
   `/longplay-render`.
