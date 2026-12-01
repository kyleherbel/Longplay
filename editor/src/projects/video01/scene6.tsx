// Scene 6 (13:43 - 17:27): Build 4 (copy a real website from a screenshot) + Build 5 (3D kart racer).
// Every cue is anchored to a spoken phrase from cut_transcript.json (after = scene start).
//
// Beat plan
//  13:43 ScoreStrip anchor, build 4 active           "and for the fourth build"
//  13:46 overlay: input/output pills + Airbnb tile    "screenshot of a real website" / "airbnb"
//  13:56 ReferenceShot: real airbnb.com screenshot    "search bar" / "category icons" / "grid of homes" / "prices"
//  14:02 PromptCard (real prompt, notes.md #4)        "the prompt then asked"
//  14:12 overlay: easy vs hard pills                  "general layout" / "spacing"
//  14:20 BuildCompare Test 4, Neon focus + captions   "up first on the left"
//  14:43 punch-in + BigCaption                        "you can definitely tell it's a copy"
//  14:48 BuildCompare Test 4, Claude focus → verdict  "up on the right" / "give this one to"
//  15:10 ScoreStrip stamp #4 = Claude (no "2-2")      "so that brings"
//  15:16 punch-in (A-roll)                            "very final test"
//  15:18 TitleReveal build 5                          "for this very final test"
//  15:23 overlay pill "Think Mario Kart" (text only)  "just like mario kart"
//  15:27 PromptCard (real prompt, notes.md #5)        "basically each of these models"
//  15:37 overlay pills: not a paid game / experiment  "doesn't have to be"
//  15:44 BuildCompare Test 5, Neon focus + captions   "up first on the left"
//  16:21 punch-in + BigCaption "how it looks"         "one of the problems"
//  16:26 BuildCompare Test 5: Neon caveats → Claude   "the track and the karts" / "glad version"
//  16:29 punch-in (opinion)                           "it's not really as bland"
//  16:34 BuildCompare Test 5 both → verdict           "which of these games" / "rather play"
//  17:21 ScoreStrip stamp #5 = Claude + final totals  "claude is gonna" / "take the w"
import React from "react";
import { ArrowRight, Check, Gamepad2, Image as ImageIcon, X } from "lucide-react";
import { Beat } from "../../Edit";
import { Timeline } from "../../lib/timeline";
import { BigCaption, PillStack, TitleReveal } from "../../components/graphics";
import { BuildCompare, PromptCard, ScoreStrip, SEAM_CAM } from "../../components/builds";
import { ShoulderTile } from "../../components/shoulder";
import { CaptionSwap, KeywordPop, MiniScore, SectionChip } from "../../components/overlays";
import { PanelPrompt } from "../../components/facecam";
import { ReferenceShot } from "../../components/scene6";
import { BUILDS, resultsBefore } from "./shared";

// Real prompts, word for word from the creator's notes.md ("The prompts").
const PROMPT_4 =
  "Rebuild this home page as a working web page that looks as close to the screenshot as you can: the same layout, spacing, sizes and colors. Use placeholder pictures for the homes. Make the buttons and category icons clickable, and make the search bar filter the homes by city as I type. Put everything in one file.";
const PROMPT_5 =
  "Build a 3D kart racing game that runs in the browser. The track is a beach circuit with palm trees and waves along one side. I race against 3 computer drivers over 3 laps. Arrow keys drive and the space bar drifts around corners. Put boost boxes on the track that give a short speed boost. Show a countdown at the start, my lap and position during the race, and the finishing order at the end, with a button to race again. Put everything in one file.";

export const scene6 = (T: Timeline): Beat[] => {
  const beats: Beat[] = [];
  const add = (b: Beat) => beats.push(b);
  const r = (start: number) => (abs: number) => abs - start;
  const S = T.at("and for the fourth build");
  const at = (p: string, after = S) => T.at(p, after);
  const ic = { size: 24, strokeWidth: 3 };

  /* ============================== BUILD 4: copy a real website ============================== */
  // 1. anchor: scoreboard returns, build 4 highlighted
  {
    const s = S, e = at("screenshot of a real website");
    add({ id: "s6-score-in-4", start: s, end: e, layer: "overlay", note: "new build → build chip + scoreboard HUD on the presenter",
      el: <>
        <SectionChip index={3} total={BUILDS.length} label="Build 4: copy a real website" at={0.15} />
        <MiniScore results={resultsBefore(3)} at={0.5} />
      </> });
  }
  // 2. input → output pills, Airbnb logo tile when he names it
  {
    const s = at("screenshot of a real website"), e = at("it has a search bar"), R = r(s);
    add({ id: "s6-input", start: s, end: e, layer: "overlay",
      el: <>
        <PillStack items={[
          { text: "In: a **screenshot**", at: R(at("screenshot of a real website")) + 0.1, icon: <ImageIcon {...ic} /> },
          { text: "Out: a **working page**", at: R(at("rebuild it")), icon: <ArrowRight {...ic} /> },
        ]} />
        <ShoulderTile logo="logos/airbnb-logo.svg" label="Airbnb" side="right" at={R(at("airbnb"))} />
      </> });
  }
  // 3. the REFERENCE: real airbnb.com home page (the kind of screenshot both models got)
  {
    const s = at("it has a search bar"), e = at("the prompt then asked"), R = r(s);
    add({ id: "s6-reference", start: s, end: e, layer: "full", note: "real airbnb.com screenshot = the input, not a model output",
      el: <ReferenceShot src="video01/s6/airbnb_home.png" imgW={2160} url="airbnb.com" title="The **reference** screenshot" tag="What both models got"
        views={[
          { at: 0, crop: { x: 0, y: 100, w: 2160, h: 1094 } },
          { at: R(at("grid of homes")) - 0.2, crop: { x: 0, y: 560, w: 2160, h: 1094 } },
        ]}
        marks={[
          { at: R(at("search bar")), box: { x: 432, y: 266, w: 1276, h: 100 }, label: "Search bar" },
          { at: R(at("category icons")), box: { x: 580, y: 146, w: 1060, h: 92 }, label: "Category icons" },
          { at: R(at("grid of homes")), box: { x: 64, y: 1290, w: 2010, h: 330 }, label: "Grid of homes" },
          { at: R(at("prices")) - 0.1, box: { x: 70, y: 1586, w: 2000, h: 34 }, label: "…with **prices**" },
        ]} /> });
  }
  // 4. the real prompt
  {
    const s = at("the prompt then asked"), e = at("and getting the general layout");
    add({ id: "s6-prompt-4", start: s, end: e, layer: "pip", cam: "half-right", note: "real prompt typing beside the presenter (panel on the left this time)",
      el: <PanelPrompt cam="half-right" kicker="Build 4" title="The **prompt**" prompt={PROMPT_4} at={0.7} cps={62} apps={["neon", "claude"]} /> });
  }
  // 5. easy vs hard
  {
    const s = at("and getting the general layout"), e = at("so up first on the left"), R = r(s);
    add({ id: "s6-easy-hard", start: s, end: e, layer: "overlay", note: "easy vs hard: one pill, the line swaps on 'spacing'",
      el: <CaptionSwap lines={[
        { text: "General layout: **easy**", at: R(at("general layout")) },
        { text: "Small details: **the hard part**", at: R(at("spacing")) },
      ]} /> });
  }
  // 6. Test 4 — Neon's copy (left)
  const neon4Caps = (R: (a: number) => number, past: boolean) => [
    { side: "left" as const, text: "Category icons all there", at: past ? -1 : R(at("category icons", at("so up first on the left"))), mood: "good" as const },
    { side: "left" as const, text: "Search filters homes", at: past ? -1 : R(at("does filter the homes")), mood: "good" as const },
    { side: "left" as const, text: "Spacing **off**", at: past ? -1 : R(at("spacing is off")), mood: "bad" as const },
    { side: "left" as const, text: "Photos smaller, **crowded**", at: past ? -1 : R(at("the photos of the homes")), mood: "bad" as const },
  ];
  {
    const s = at("so up first on the left"), e = at("and if you put this"), R = r(s);
    add({ id: "s6-test4-neon", start: s, end: e, layer: "full", cam: SEAM_CAM,
      el: <BuildCompare faceCam title="Test 4: **Copy a real website**"
        left={{ tone: "neon", footage: { label: "Neon's copy" } }} right={{ tone: "claude", footage: { label: "Claude's copy" } }}
        focus={[{ at: R(at("on the left", s)), side: "left" }]}
        captions={neon4Caps(R, false)} /> });
  }
  // 7. "you can definitely tell it's a copy" → punch-in
  {
    const s = at("and if you put this"), e = at("now up on the right");
    add({ id: "s6-tell-copy", start: s, end: e, layer: "overlay", camera: { zoom: 1.2, ease: 0.25 },
      el: <BigCaption text="You can **tell** it's a copy" at={r(s)(at("you can definitely tell"))} /> });
  }
  // 8. Test 4 — Claude's copy (right) → verdict
  {
    const s = at("now up on the right"), e = at("so that brings our total"), R = r(s);
    add({ id: "s6-test4-claude", start: s, end: e, layer: "full", cam: SEAM_CAM,
      el: <BuildCompare faceCam title="Test 4: **Copy a real website**" at={-1}
        left={{ tone: "neon", footage: { label: "Neon's copy" } }} right={{ tone: "claude", footage: { label: "Claude's copy" } }}
        focus={[{ at: 0, side: "left" }, { at: R(at("on the right", s)), side: "right" }, { at: R(at("i'm gonna give this one")), side: "both" }]}
        captions={[
          ...neon4Caps(R, true).slice(2),
          { side: "right", text: "Rounded search bar", at: R(at("rounded search bar")), mood: "good" },
          { side: "right", text: "Heart icon on each home", at: R(at("heart icon")), mood: "good" },
          { side: "right", text: "Search filters too", at: R(at("search bar filters the homes here")), mood: "good" },
          { side: "right", text: "Photo arrows **(not asked)**", at: R(at("little arrows")), mood: "good" },
        ]}
        verdict={{ text: "Claude wins", tone: "claude", at: R(at("give this one to")) }} /> });
  }
  // 9. scoreboard stamp: build 4 → Claude (spoken "2-2" is NOT displayed)
  {
    const s = at("so that brings our total"), e = at("very final test");
    add({ id: "s6-score-4", start: s, end: e, layer: "overlay", note: "stamp build 4 on the scoreboard HUD; spoken running total 2-2 not shown (doesn't add up)",
      el: <MiniScore results={resultsBefore(3)} stamp={{ index: 3, result: "claude", at: 0.8 }} at={0.15} /> });
  }
  // 10. "the ultimate tiebreaker" → punch on the face (no graphic: the 'tie' framing is the spoken total)
  {
    const s = at("very final test"), e = at("now for this very final test");
    add({ id: "s6-final-punch", start: s, end: e, layer: "overlay", camera: { zoom: 1.2, ease: 0.3 }, el: <></> });
  }

  /* ============================== BUILD 5: 3D kart racing game ============================== */
  // 11. title
  {
    const s = at("now for this very final test"), e = at("just like mario kart"), R = r(s);
    add({ id: "s6-title-5", start: s, end: e, layer: "full",
      el: <TitleReveal label={{ text: "Build 5 · the final test", at: 0.1 }} headline={{ text: "3D kart racer", at: Math.min(0.35, R(at("building a 3d kart"))) }} /> });
  }
  // 12. Mario Kart comparison: text only (no Nintendo assets)
  {
    const s = at("just like mario kart"), e = at("basically each of these models"), R = r(s);
    add({ id: "s6-mario", start: s, end: e, layer: "overlay", camera: { zoom: [1.06, 1.14] }, note: "the one reference everyone knows → sticker word (text only, no Nintendo assets)",
      el: <KeywordPop text="Mario Kart" at={R(at("mario kart"))} side="right" /> });
  }
  // 13. the real prompt
  {
    const s = at("basically each of these models"), e = at("it doesn't have to be");
    add({ id: "s6-prompt-5", start: s, end: e, layer: "full", el: <PromptCard title="Build 5: **the prompt**" prompt={PROMPT_5} cps={80} maxChars={600} /> });
  }
  // 14. not a paid game, just an experiment
  {
    const s = at("it doesn't have to be"), e = at("and up first on the left"), R = r(s);
    add({ id: "s6-experiment", start: s, end: e, layer: "overlay",
      el: <PillStack anchor="right" items={[
        { text: "Not a game people **pay** for", at: R(at("people are gonna pay")), tone: "neutral", icon: <X {...ic} /> },
        { text: "Just a **fun experiment**", at: R(at("fun experiment")), icon: <Gamepad2 size={24} strokeWidth={2.4} /> },
      ]} /> });
  }
  // 15. Test 5 — Neon's game: mechanics (split around his opinion line)
  const neon5Caps = (R: (a: number) => number) => [
    { side: "left" as const, text: "Runs **smoothly**", at: R(at("run pretty smoothly")), mood: "good" as const },
    { side: "left" as const, text: "Controls feel good", at: R(at("controls feel")), mood: "good" as const },
    { side: "left" as const, text: "Drifting works", at: R(at("drifting around")), mood: "good" as const },
    { side: "left" as const, text: "CPU drivers race properly", at: R(at("cpus")), mood: "good" as const },
    { side: "left" as const, text: "No getting stuck", at: R(at("stuck on walls")), mood: "good" as const },
    { side: "left" as const, text: "Lap counter **works**", at: R(at("counter and it works")), mood: "good" as const },
    { side: "left" as const, text: "Race ends on lap 3", at: R(at("finishes the race")), mood: "good" as const },
  ];
  const t5 = (R: (a: number) => number, focus: { at: number; side: "left" | "right" | "both" }[], captions: React.ComponentProps<typeof BuildCompare>["captions"], a0 = -1) =>
    <BuildCompare faceCam title="Test 5: **3D racing game**" at={a0}
      left={{ tone: "neon", footage: { label: "Neon's game" } }} right={{ tone: "claude", footage: { label: "Claude's game" } }}
      focus={focus} captions={captions} />;
  {
    const s = at("and up first on the left"), e = at("and overall i like"), R = r(s);
    add({ id: "s6-test5-neon-a", start: s, end: e, layer: "full", cam: SEAM_CAM, el: t5(R, [{ at: R(at("on the left", s)), side: "left" }], neon5Caps(R), 0) });
  }
  // 15b. opinion "I like the overall feel" → face
  {
    const s = at("and overall i like"), e = at("you'll even see too");
    add({ id: "s6-feel", start: s, end: e, layer: "overlay", camera: { zoom: 1.18, ease: 0.3 },
      el: <PillStack items={[{ text: "Feels **good** to play", at: r(s)(at("overall feel")), tone: "neon", icon: <Check {...ic} /> }]} /> });
  }
  {
    const s = at("you'll even see too"), e = at("now one of the problems"), R = r(s);
    add({ id: "s6-test5-neon-b", start: s, end: e, layer: "full", cam: SEAM_CAM, el: t5(R, [{ at: 0, side: "left" }], neon5Caps(R)) });
  }
  // 16. the problem: how it looks
  {
    const s = at("now one of the problems"), e = at("the track and the guards"), R = r(s);
    add({ id: "s6-problem", start: s, end: e, layer: "overlay", camera: { zoom: 1.2, ease: 0.25 },
      el: <BigCaption text="The problem: **how it looks**" at={R(at("how it looks")) - 0.6} /> });
  }
  // 17. Neon's looks
  const looks = (R: (a: number) => number) => [
    { side: "left" as const, text: "Plain track & karts", at: R(at("very plain")) - 0.3, mood: "bad" as const },
    { side: "left" as const, text: "Simple blocks, flat colors", at: R(at("simple blocks")), mood: "bad" as const },
    { side: "left" as const, text: "Not visually appealing", at: R(at("visually appealing")), mood: "bad" as const },
  ];
  {
    const s = at("the track and the guards"), e = at("but it is impressive"), R = r(s);
    add({ id: "s6-test5-looks", start: s, end: e, layer: "full", cam: SEAM_CAM, el: t5(R, [{ at: 0, side: "left" }], looks(R)) });
  }
  // 17b. "as far as game mechanics go, it got everything right" → face + pill
  {
    const s = at("but it is impressive"), e = at("now let's go ahead and take a quick look"), R = r(s);
    add({ id: "s6-mechanics", start: s, end: e, layer: "overlay",
      el: <PillStack items={[{ text: "Game mechanics: **all right**", at: R(at("game mechanics")), tone: "neon", icon: <Check {...ic} /> }]} /> });
  }
  // 17c. Claude's game (right)
  {
    const s = at("now let's go ahead and take a quick look"), e = at("it's not really as bland"), R = r(s);
    add({ id: "s6-test5-claude", start: s, end: e, layer: "full", cam: SEAM_CAM,
      el: t5(R, [{ at: 0, side: "left" }, { at: R(at("on the right", s)) - 0.4, side: "right" }], [
        ...looks(R).slice(1),
        { side: "right", text: "Looks a lot **better**", at: R(at("looks a whole lot better")), mood: "good" },
        { side: "right", text: "Palm trees & waves", at: R(at("palm trees")), mood: "good" },
        { side: "right", text: "Real go-kart look", at: R(at("look like real go")), mood: "good" },
        { side: "right", text: "Boost boxes **(not asked)**", at: R(at("the boost box")), mood: "good" },
        { side: "right", text: "More on screen", at: R(at("a lot more happening")), mood: "good" },
      ]) });
  }
  // 18. opinion: not as bland as Neon's → face, light punch
  {
    const s = at("it's not really as bland"), e = at("so which of these games");
    add({ id: "s6-bland", start: s, end: e, layer: "overlay", camera: { zoom: 1.16, ease: 0.3 }, el: <></> });
  }
  // 19. which would I rather play → verdict on the seam
  {
    const s = at("so which of these games"), e = at("glaud is gonna go ahead"), R = r(s);
    add({ id: "s6-test5-verdict", start: s, end: e, layer: "full", cam: SEAM_CAM,
      el: <BuildCompare faceCam title="Which would I rather **play**?" at={-1}
        left={{ tone: "neon", footage: { label: "Neon's game" } }} right={{ tone: "claude", footage: { label: "Claude's game" } }}
        focus={[{ at: 0, side: "both" }, { at: R(at("rather play glaud's")), side: "right" }]}
        captions={[
          { side: "left", text: "Mechanics: **all right**", at: -1, mood: "good" },
          { side: "left", text: "Looks plain", at: -1, mood: "bad" },
          { side: "right", text: "Looks a lot **better**", at: -1, mood: "good" },
        ]}
        verdict={{ text: "Claude wins", tone: "claude", at: R(at("glaud's game")) }} /> });
  }
  // 20. final scoreboard: stamp build 5 → Claude, then totals (spoken "3-2" not shown)
  {
    const s = at("glaud is gonna go ahead"), e = at("now does that mean i don't recommend"), R = r(s);
    add({ id: "s6-score-5", start: s, end: e, layer: "full", note: "stamp build 5; totals = wins (spoken 3-2 doesn't add up)",
      el: <ScoreStrip builds={BUILDS} results={resultsBefore(4)} stamp={{ index: 4, result: "claude", at: 0.3 }}
        totals={{ at: R(at("take the w")), items: [
          { tone: "claude", label: "Claude", value: "3 wins" },
          { tone: "neon", label: "Neon", value: "1 win" },
          { label: "Tie", value: "1" },
        ] }} /> });
  }
  return beats;
};
