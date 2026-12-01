// Scene 5 (10:11 - 13:43): Build 2 (3D aquarium → tie) and Build 3 (animated explainer → Neon).
// Built by a section agent per editor/AGENTS_BRIEF.md. Every cue is anchored to a spoken phrase.
//
// Beat plan (absolute cut-timeline seconds, approx.):
//  611.5  ScoreStrip anchor, active = build 2                 "the second build is a 3d scene"
//  614.0  overlay: Gemini tile + pill "3D = the Neon hype"     "because 3d is where…excitement"
//  622.5  PromptCard: REAL aquarium prompt (notes.md #2)       "i basically asked both models"
//  646.6  overlay pills: what it tests (school / react)        "in order to actually pull this off"
//  656.0  A-roll punch-in                                      "so this was the result"
//  657.8  BuildCompare "Test 2: 3D aquarium", Neon side        "here is neon's aquarium"
//  677.9  A-roll punch (opinion)                               "that's pretty much exactly what i asked for"
//  679.9  BuildCompare (cont.), Claude side                    "on the right we can see"
//  704.5  overlay pills (close call: Neon fish vs Claude water) "honestly this one is a pretty close call"
//  715.6  BuildCompare recap + VerdictBadge "Tie"              "call it a tie"
//  718.5  ScoreStrip stamp index 1 = tie                       "one point to neon and one point"
//  722.x  A-roll punch                                         "neck and neck"
//  725.9  ScoreStrip anchor, active = build 3                  "the third build"
//  728.4  overlay pills: timing / movement / not a still page  "test whether the model can properly plan"
//  737.6  PromptCard: REAL rocket prompt (notes.md #3)         "asked both models for a simple 20 second"
//  745.4  RocketBrief: original diagram of the 3 asked steps   "the launch… falling away… orbit"
//  753.9  BuildCompare "Test 3: Animated explainer", Neon side "here's basically neon's animation"
//  772.3  BuildCompare (cont.), Claude side                    "up on the right here"
//  798.5  BuildCompare recap + VerdictBadge "Neon wins"        "give the winner of this one to neon"
//  803.0  A-roll punch (opinion)                               "neon's version really went after"
//  809.7  ScoreStrip stamp index 2 = neon  (replaces the garbled spoken "1-2" running score)
//  814.4  overlay pills: takeaway + caveat                     "for animated explainers"
import React from "react";
import { Fish, MousePointerClick, Sparkles, Type } from "lucide-react";
import { Beat } from "../../Edit";
import { Timeline } from "../../lib/timeline";
import { BuildCompare, PromptCard, ScoreStrip, SEAM_CAM } from "../../components/builds";
import { PillStack } from "../../components/graphics";
import { ShoulderList, ShoulderTile } from "../../components/shoulder";
import { FloatingPills, MiniScore, SectionChip } from "../../components/overlays";
import { PanelPrompt } from "../../components/facecam";
import { RocketBrief } from "../../components/scene5";
import { BUILDS, resultsBefore } from "./shared";

// The real prompts from the creator's notes.md ("2. 3D aquarium", "3. Animation").
const AQUARIUM_PROMPT =
  "Build a 3D aquarium that runs in the browser. Put at least 30 fish of 3 different kinds in it that swim in groups and turn together, sunlight coming down through the water in visible rays, sand, rocks and plants on the bottom, and rising bubbles. Let me drag to look around the tank. When I click inside the tank, fish food should drop from the top and sink slowly, and the nearest fish should leave their group, swim to the food and eat it. Put everything in one file.";
const ROCKET_PROMPT =
  "Make a 20-second animation that plays in the browser and explains to a 10-year-old how a rocket gets into space. Show a countdown, the launch, the bottom part of the rocket separating and falling back toward Earth, and the rocket reaching orbit and circling the Earth. Add a short label for each step and a replay button. Put everything in one file.";

const PI = { size: 24, strokeWidth: 2.6 };

export const scene5 = (T: Timeline): Beat[] => {
  const S = T.at("the second build is a 3d scene", 600);
  const beats: Beat[] = [];
  const add = (b: Beat) => beats.push(b);
  const at = (p: string) => T.at(p, S);
  const r = (start: number) => (abs: number) => abs - start;

  /* ============================== BUILD 2: 3D AQUARIUM ============================== */
  // 1. anchor returns: scoreboard, build 2 active
  {
    const s = S, e = at("because 3d is where");
    add({ id: "s5-score-b2", start: s, end: e, layer: "overlay", note: "new build → build chip + scoreboard HUD on the presenter (the full scoreboard returns only for stamps)",
      el: <>
        <SectionChip index={1} total={BUILDS.length} label="Build 2: 3D aquarium" at={0.15} />
        <MiniScore results={resultsBefore(1)} at={0.5} />
      </> });
  }
  // 2. why 3D: that's where the Neon excitement is
  {
    const s = at("because 3d is where"), e = at("well all i had to do"), R = r(s);
    add({ id: "s5-why3d", start: s, end: e, layer: "overlay",
      el: <>
        <ShoulderTile logo="logos/gemini-icon.svg" label="Gemini 4 Neon" side="right" at={R(at("excitement")) - 0.1} />
        <PillStack items={[{ text: "3D: where the **Neon hype** is", at: R(at("most people on the internet")), tone: "neon", icon: <Sparkles {...PI} /> }]} />
      </> });
  }
  // 3. the real prompt typing in
  {
    const s = at("well all i had to do"), e = at("and in order to actually");
    add({ id: "s5-prompt-aquarium", start: s, end: e, layer: "pip", cam: "half-left", note: "real prompt from notes.md, typed roughly in sync with his paraphrase; 24 s → the presenter keeps half the frame",
      el: <PanelPrompt cam="half-left" kicker="Build 2" title="Same prompt: **3D aquarium**" prompt={AQUARIUM_PROMPT} at={0.8} cps={27} maxChars={600} apps={["neon", "claude"]} /> });
  }
  // 4. what it actually tests
  {
    const s = at("and in order to actually"), e = at("so this was the result"), R = r(s);
    add({ id: "s5-tests-aquarium", start: s, end: e, layer: "overlay",
      el: <FloatingPills items={[
        { text: "Move like a real **school**", at: R(at("move like a real")), icon: <Fish {...PI} />, slot: 1 },
        { text: "**React** to your click", at: R(at("react to something")), icon: <MousePointerClick {...PI} />, slot: 2 },
      ]} /> });
  }
  // 5. "So, this was the result." punch-in
  add({ id: "s5-result-punch", start: at("so this was the result"), end: at("here is neon's aquarium"), layer: "overlay", camera: { zoom: 1.2, ease: 0.2 } });

  // 6. side-by-side: Neon's aquarium (left)
  const aqLeftCaps = (R: (a: number) => number, shown = false) => [
    { side: "left" as const, text: "Swims in proper **schools**", at: shown ? -1 : R(at("proper schools")), mood: "good" as const },
    { side: "left" as const, text: "Fish **turn together**", at: shown ? -1 : R(at("turn together")), mood: "good" as const },
    { side: "left" as const, text: "Food sinks **slowly**", at: shown ? -1 : R(at("sinks very slowly")), mood: "good" as const },
    { side: "left" as const, text: "Fish **break away** to eat", at: shown ? -1 : R(at("break away")), mood: "good" as const },
  ];
  const aqRightCaps = (R: (a: number) => number, shown = false) => [
    { side: "right" as const, text: "Clear **light rays**", at: shown ? -1 : R(at("clear light rays")), mood: "good" as const },
    { side: "right" as const, text: "**Bubbles** rising", at: shown ? -1 : R(at("bubbles rising")), mood: "good" as const },
    { side: "right" as const, text: "Fish swim in a **straight line**", at: shown ? -1 : R(at("it's kind of a straight line")), mood: "bad" as const },
    { side: "right" as const, text: "Less **realism**", at: shown ? -1 : R(at("not a lot of realism")), mood: "bad" as const },
  ];
  const aqFootage = {
    left: { tone: "neon" as const, footage: { label: "Neon's aquarium" } },
    right: { tone: "claude" as const, footage: { label: "Claude's aquarium" } },
  };
  {
    const s = at("here is neon's aquarium"), e = at("and that's pretty much exactly"), R = r(s);
    add({ id: "s5-aq-neon", start: s, end: e, layer: "full", cam: SEAM_CAM, note: "spotlight on Neon; captions land on each observation",
      el: <BuildCompare faceCam title="Test 2: **3D aquarium**" {...aqFootage}
        focus={[{ at: R(at("neon's aquarium")) + 0.2, side: "left" }]} captions={aqLeftCaps(R)} /> });
  }
  // 7. opinion on the face
  add({ id: "s5-aq-asked-punch", start: at("and that's pretty much exactly"), end: at("all right and then on the right"), layer: "overlay", camera: { zoom: 1.18, ease: 0.2 } });
  // 8. Claude's aquarium (right)
  {
    const s = at("all right and then on the right"), e = at("honestly this one is a pretty close"), R = r(s);
    add({ id: "s5-aq-claude", start: s, end: e, layer: "full", cam: SEAM_CAM, note: "spotlight moves to Claude; water good, feeding path straight",
      el: <BuildCompare faceCam title="Test 2: **3D aquarium**" {...aqFootage} at={-1}
        focus={[{ at: -1, side: "left" }, { at: R(at("on the right")), side: "right" }]}
        captions={[...aqLeftCaps(R, true), ...aqRightCaps(R)]} /> });
  }
  // 9. "pretty close call" → the two strengths on the face
  {
    const s = at("honestly this one is a pretty close"), e = at("so for this one i'm gonna go ahead and call it a tie"), R = r(s);
    add({ id: "s5-aq-closecall", start: s, end: e, layer: "overlay", camera: { zoom: 1.12, ease: 0.4 }, note: "each model's strength under its real logo, either side of the head",
      el: <>
        <ShoulderTile logo="logos/gemini-icon.svg" label="More **real** fish" side="left" at={R(at("neon's fish definitely"))} size={200} />
        <ShoulderTile logo="logos/claude-icon.svg" label="Nicer **water**" side="right" at={R(at("water unfortunately"))} size={200} />
      </> });
  }
  // 10. verdict: tie
  {
    const s = at("so for this one i'm gonna go ahead and call it a tie"), e = at("one point to neon"), R = r(s);
    add({ id: "s5-aq-verdict", start: s, end: e, layer: "full", cam: SEAM_CAM,
      el: <BuildCompare faceCam title="Test 2: **3D aquarium**" {...aqFootage} at={-1}
        captions={[...aqLeftCaps(R, true).slice(-2), ...aqRightCaps(R, true).slice(0, 2)]}
        verdict={{ text: "Tie", at: R(T.at("call it a tie", s)) + 0.25 }} /> });
  }
  // 11. scoreboard stamp: build 2 = tie
  {
    const s = at("one point to neon"), e = at("neck and neck");
    add({ id: "s5-score-tie", start: s, end: e, layer: "overlay", note: "stamp the tie on the scoreboard HUD (no running numbers)",
      el: <MiniScore results={resultsBefore(1)} stamp={{ index: 1, result: "tie", at: 0.7 }} at={0.1} /> });
  }
  // 12. "neck and neck" punch
  add({ id: "s5-neck-punch", start: at("neck and neck"), end: at("now the third build"), layer: "overlay", camera: { zoom: 1.2, ease: 0.25 } });

  /* ============================== BUILD 3: ANIMATED EXPLAINER ============================== */
  // 13. anchor: build 3 active
  {
    const s = at("now the third build"), e = at("this is going to test");
    add({ id: "s5-score-b3", start: s, end: e, layer: "overlay", note: "new build → build chip + scoreboard HUD",
      el: <>
        <SectionChip index={2} total={BUILDS.length} label="Build 3: animated explainer" at={0.15} />
        <MiniScore results={resultsBefore(2)} at={0.5} />
      </> });
  }
  // 14. what this tests
  {
    const s = at("this is going to test"), e = at("i went ahead and asked both models"), R = r(s);
    add({ id: "s5-tests-anim", start: s, end: e, layer: "overlay", note: "what it tests → checklist beside the head; the thing to avoid lands red",
      el: <ShoulderList side="right" at={0.7} title="What this tests" items={[
        { text: "Plan the **timing**", at: R(at("with timing")) },
        { text: "Plan the **movement**", at: R(at("and movement")) },
        { text: "A page that **sits still**", at: R(at("sits still")), mood: "bad" },
      ]} /> });
  }
  // 15. real rocket prompt
  {
    const s = at("i went ahead and asked both models"), e = at("i said it should show the launch");
    add({ id: "s5-prompt-rocket", start: s, end: e, layer: "full", note: "real prompt from notes.md",
      el: <PromptCard title="Same prompt: **rocket explainer**" prompt={ROCKET_PROMPT} at={0.3} cps={64} maxChars={600} /> });
  }
  // 16. original diagram of the 3 required steps (the brief, NOT a model's output)
  {
    const s = at("i said it should show the launch"), e = at("here's basically neon's animation"), R = r(s);
    add({ id: "s5-rocket-brief", start: s, end: e, layer: "full", note: "original diagram visualising the prompt's 3 steps; labelled 'What I asked for'",
      el: <RocketBrief steps={{ launch: R(at("the launch")), separate: R(at("the bottom part")), orbit: R(at("settling into orbit")) }}
        labelPill={R(at("short label"))} /> });
  }
  // 17. side-by-side: Neon's animation (left)
  const anLeftCaps = (R: (a: number) => number, shown = false) => [
    { side: "left" as const, text: "**Countdown**, then lift-off", at: shown ? -1 : R(at("simple gun down")), mood: "good" as const },
    { side: "left" as const, text: "**Smoke trail**", at: shown ? -1 : R(at("trail of smoke")), mood: "good" as const },
    { side: "left" as const, text: "Bottom part **breaks off**", at: shown ? -1 : R(at("bottom part breaks off")), mood: "good" as const },
    { side: "left" as const, text: "Pulls back to the **orbit**", at: shown ? -1 : R(at("pulls back")), mood: "good" as const },
    { side: "left" as const, text: "Every step **labelled**", at: shown ? -1 : R(at("every step labeled")), mood: "good" as const },
  ];
  const anRightCaps = (R: (a: number) => number, shown = false) => [
    { side: "right" as const, text: "Clean & **easy to follow**", at: shown ? -1 : R(at("pretty clean")), mood: "good" as const },
    { side: "right" as const, text: "Labels **easier to read**", at: shown ? -1 : R(at("labels are just")), mood: "good" as const },
    { side: "right" as const, text: "**Less** happening", at: shown ? -1 : R(at("a lot less happening")), mood: "bad" as const },
    { side: "right" as const, text: "Orbit = a **small dot**", at: shown ? -1 : R(at("small dot")), mood: "bad" as const },
    { side: "right" as const, text: "More **diagram** than video", at: shown ? -1 : R(at("more like a kind of diagram")), mood: "bad" as const },
  ];
  const anFootage = {
    left: { tone: "neon" as const, footage: { label: "Neon's animation" } },
    right: { tone: "claude" as const, footage: { label: "Claude's animation" } },
  };
  {
    const s = at("here's basically neon's animation"), e = at("and then up on the right"), R = r(s);
    add({ id: "s5-an-neon", start: s, end: e, layer: "full", cam: SEAM_CAM, note: "spotlight on Neon; each story step lands as described",
      el: <BuildCompare faceCam title="Test 3: **Animated explainer**" {...anFootage}
        focus={[{ at: R(at("neon's animation")) + 0.2, side: "left" }]} captions={anLeftCaps(R)} /> });
  }
  // 19. Claude's animation (right)
  {
    const s = at("and then up on the right"), e = at("i'm gonna go ahead and give the winner"), R = r(s);
    add({ id: "s5-an-claude", start: s, end: e, layer: "full", cam: SEAM_CAM, note: "spotlight on Claude; clean but less happening",
      el: <BuildCompare faceCam title="Test 3: **Animated explainer**" {...anFootage} at={-1}
        focus={[{ at: -1, side: "left" }, { at: R(at("on the right here")), side: "right" }]}
        captions={[...anLeftCaps(R, true), ...anRightCaps(R)]} /> });
  }
  // 20. verdict: Neon wins
  {
    const s = at("i'm gonna go ahead and give the winner"), e = at("neon's version really went after"), R = r(s);
    add({ id: "s5-an-verdict", start: s, end: e, layer: "full", cam: SEAM_CAM,
      el: <BuildCompare faceCam title="Test 3: **Animated explainer**" {...anFootage} at={-1}
        focus={[{ at: -1, side: "both" }, { at: R(T.at("to neon", s)), side: "left" }]}
        captions={[...anLeftCaps(R, true).slice(1, 3), ...anRightCaps(R, true).slice(2, 4)]}
        verdict={{ text: "Neon wins", tone: "neon", at: R(T.at("to neon", s)) }} /> });
  }
  // 21. his reasoning stays on the face (opinion)
  add({ id: "s5-an-reason-punch", start: at("neon's version really went after"), end: at("so that brings us to"), layer: "overlay", camera: { zoom: [1.08, 1.16] } });
  // 22. scoreboard stamp: build 3 = Neon. NOTE: he says a garbled running score here
  //     ("1-2… Neon in the lead") — not displayed; scoreboard shows per-build winners only.
  {
    const s = at("so that brings us to"), e = at("now for animated");
    add({ id: "s5-score-neon", start: s, end: e, layer: "full", note: "stamp Neon on build 3; spoken running score is garbled → not shown",
      el: <ScoreStrip builds={BUILDS} results={resultsBefore(2)} active={2} stamp={{ index: 2, result: "neon", at: 0.35 }} at={-1} /> });
  }
  // 23. takeaway + caveat on the speaker
  {
    const s = at("now for animated"), e = Math.min(T.at("and for the fourth", S), T.duration), R = r(s);
    add({ id: "s5-an-takeaway", start: s, end: e, layer: "overlay",
      el: <PillStack items={[
        { text: "Animation: {neon|Neon} = better **first draft**", at: R(at("more interesting")), tone: "neon", icon: <Sparkles {...PI} /> },
        { text: "Labels small? **Ask** for bigger ones", at: R(at("make the labels bigger")), tone: "neutral", icon: <Type {...PI} /> },
      ]} /> });
  }
  return beats;
};
