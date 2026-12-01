// Scene 1 (0:00 - 2:41): hook + "what Google released".
// Every cue is anchored to a spoken phrase from cut_transcript.json.
import React from "react";
import { AppWindow, Car, Copy, Fish, Rocket } from "lucide-react";
import { Beat } from "../../Edit";
import { Timeline } from "../../lib/timeline";
import { AgendaPanel, ElementTiles, FamilyDiagram, MenuMock, Roadmap, StatCard, TileRow } from "../../components/graphics";
import { DataChart, ProofShot } from "../../components/realmedia";
import { ShoulderCard, ShoulderList, ShoulderTile } from "../../components/shoulder";
import { CaptionSwap, KeywordPop, WordCaption } from "../../components/overlays";

const I = { size: 64, strokeWidth: 2.2 };
import { ROADMAP } from "./shared";

export const scene1 = (T: Timeline): Beat[] => {
  const beats: Beat[] = [];
  const add = (b: Beat) => beats.push(b);
  const r = (start: number) => (abs: number) => abs - start; // absolute → relative-to-beat seconds

  // 1. Hook: presenter on camera from frame 1, slow push-in; real material pops in
  //    beside the shoulders as it's named.
  {
    const s = 0, e = T.at("on an independent leaderboard"), R = r(s);
    add({ id: "hook", start: s, end: e, layer: "overlay", camera: { zoom: [1.0, 1.12] },
      note: "open on the presenter; launch photo drops in on 'Gemini 4 Neon', Claude tile on 'keep up with'",
      el: <>
        <ShoulderCard src="video01/proof/neon_header.png" side="right" at={R(T.at("gemini 4 neon")) - 0.1} label="New from Google" />
        <ShoulderTile logo="logos/claude-icon.svg" label="Claude" side="left" at={R(T.at("keep up with"))} />
      </> });
  }
  // 3. leaderboard: Neon just above Opus (no invented scores)
  {
    const s = T.at("on an independent leaderboard"), e = T.at("on google's price list"), R = r(s);
    add({ id: "rank", start: s, end: e, layer: "full", note: "ranking claim → rank card, rows swap on 'just above'",
      el: <DataChart title="Neon lands **just above** Opus" source="Data: Google DeepMind launch post · Artificial Analysis Index v5.0.1"
        x={{ label: "Cost per task", min: 0, max: 10.5, ticks: [0, 2, 4, 6, 8, 10], fmt: (v) => `$${v}` }}
        y={{ label: "Intelligence", min: 30, max: 65, ticks: [30, 40, 50, 60] }}
        series={[
          { name: "Claude Opus 5.5", tone: "claude", drawAt: 0.5, points: [{ x: 0.95, y: 35 }, { x: 2.45, y: 48 }, { x: 3.45, y: 52 }, { x: 6.0, y: 57 }, { x: 10.04, y: 59 }] },
          { name: "Gemini 4 Neon", tone: "neon", drawAt: R(T.at("neon scores")), points: [{ x: 0.72, y: 44 }, { x: 1.9, y: 55 }, { x: 3.75, y: 60 }, { x: 6.44, y: 61 }] },
        ]}
        callouts={[
          { series: 1, index: 3, text: "61", at: R(T.at("just above")) },
          { series: 0, index: 4, text: "59", at: R(T.at("claude opus")), side: "bottom" },
        ]} /> });
  }
  // 4. 25% cheaper → stat card over the speaker
  {
    const s = T.at("on google's price list"), e = T.at("so the real question"), R = r(s);
    add({ id: "price-stat", start: s, end: e, layer: "overlay",
      el: <StatCard label="Google's price list vs Claude Opus 5.5" value={25} suffix="% less" sub="$3 / $15 vs $4 / $20 per 1M tokens (input / output)" at={R(T.at("25")) - 0.2} tone="accent" /> });
  }
  // 5. the question
  {
    const s = T.at("so the real question"), e = T.at("in this video we're going");
    add({ id: "question", start: s, end: e, layer: "overlay", camera: { zoom: 1.24, whip: true }, note: "the question lands word by word on its real timing; whip zoom (1 of 3 in the video)",
      el: <WordCaption words={T.words("should you switch back to google gemini", s)} start={s} strong={["switch"]} /> });
  }
  // 6. agenda in PiP, last item locked
  {
    const s = T.at("in this video we're going"), e = T.at("in this video we'll be testing"), R = r(s);
    add({ id: "agenda", start: s, end: e, layer: "pip",
      el: <AgendaPanel title="In this video" items={[
        { text: "What Google released", at: R(T.at("what google actually released")) },
        { text: "Neon vs Claude: 5 builds", at: R(T.at("to test neon against")) },
        { text: "Should you switch?", at: R(T.at("figure out if you should switch")), locked: true },
      ]} /> });
  }
  // 7. the 5 builds, each tile on its word
  {
    const s = T.at("in this video we'll be testing"), e = T.at("for every single build"), R = r(s);
    add({ id: "five-builds", start: s, end: e, layer: "full", note: "spoken list → tiles pop per item",
      el: <TileRow title="5 builds, **same prompt**" chipsAt={R(T.at("two different models"))} tiles={[
        { icon: <AppWindow {...I} />, label: "Website", at: R(T.at("a website")) },
        { icon: <Fish {...I} />, label: "3D aquarium", at: R(T.at("a 3d scene")) },
        { icon: <Rocket {...I} />, label: "Animated explainer", at: R(T.at("an animated explainer")) },
        { icon: <Copy {...I} />, label: "Copy a real website", at: R(T.at("a copy of a real")) },
        { icon: <Car {...I} />, label: "3D racing game", at: R(T.at("3d racing game")) },
      ]} /> });
  }
  // 8. what I'm checking
  {
    const s = T.at("for every single build"), e = T.at("let's first start"), R = r(s);
    add({ id: "checking", start: s, end: e, layer: "overlay", camera: { zoom: [1.0, 1.08] }, note: "3 criteria → checklist beside the head (was a full cut-in: the face stays on)",
      el: <ShoulderList side="right" at={R(T.at("checking three", s)) - 0.2} title="What I'm checking" items={[
        { text: "Looks & works **better**", at: R(T.at("looks and works better")) },
        { text: "Finished **first**", at: R(T.at("finished first")) },
        { text: "Needed **help**?", at: R(T.at("needed help")), mood: "neutral" },
      ]} /> });
  }
  // 9. roadmap: chapter 1 (recurring anchor)
  {
    const s = T.at("let's first start"), e = T.at("neon actually was released");
    add({ id: "roadmap-1", start: s, end: e, layer: "full", enter: "rise", note: "section change → anchor rises over the presenter as one slab",
      el: <Roadmap title="Gemini 4 Neon vs Claude" steps={ROADMAP} active={0} note="the names get confusing" at={-0.2} /> });
  }
  // 10. release date
  {
    const s = T.at("neon actually was released"), e = T.at("google named each model"), R = r(s);
    add({ id: "date", start: s, end: e, layer: "full", cam: "bubble-br", note: "real page + face cam in the corner",
      el: <ProofShot src="video01/proof/google_blog.png" url="blog.google/…/introducing-gemini-4-neon" dur={e - s} imgW={2160} imgH={3600}
        crop={{ x: 380, y: 110, w: 1400, h: 803 }} highlight={{ x: 437, y: 405, w: 126, h: 30, at: R(T.at("november")) }} source="Source: Google, Nov 18 2026" /> });
  }
  // 11. named after elements → periodic table tiles (bespoke analogy visual)
  {
    const s = T.at("google named each model"), e = T.at("which is kind of an interesting"), R = r(s);
    const p = R(T.at("named each model")) + 0.5;
    add({ id: "elements", start: s, end: e, layer: "full",
      el: <ElementTiles title="Named after **elements**" items={[
        { symbol: "H", name: "Hydrogen", number: 1, at: p },
        { symbol: "Ne", name: "Neon", number: 10, at: p + 0.35, tone: "neon" },
        { symbol: "C", name: "Carbon", number: 6, at: p + 0.7 },
      ]} /> });
  }
  // (clean A-roll: "which is kind of an interesting and fun name scheme" - opinion stays on the face)

  // 12. family diagram: small / medium / large
  const famStart = T.at("the easiest way to think");
  const hyd = T.at("hydrogen", famStart), neo = T.at("neon is their", famStart), carb = T.at("carbon", famStart);
  const members = (R: (a: number) => number, shown: boolean, withMatch: boolean) => [
    { name: "Hydrogen", size: 230, tone: "neutral" as const, at: shown ? -1 : R(T.at("small", famStart)),
      desc: "Small & quick", descAt: shown ? R(hyd) : 999, pill: { text: "Everyday questions", at: shown ? R(T.at("everyday questions")) : 999 } },
    { name: "Neon", size: 300, tone: "neon" as const, at: shown ? -1 : R(T.at("medium", famStart)),
      desc: "The middle model", descAt: shown ? R(neo) : 999, pill: { text: "Google's paid AI plans", at: shown ? R(T.at("regular paid")) : 999 },
      tag: { text: "This video", at: shown ? R(T.at("regular paid")) + 0.8 : 999 },
      match: withMatch ? { text: "Claude Opus", at: R(T.at("answer to claude opus")) } : undefined },
    { name: "Carbon", size: 370, tone: "neutral" as const, at: shown ? -1 : R(T.at("large", famStart)),
      desc: "Biggest & slowest", descAt: shown ? R(T.at("slowest", famStart)) : 999, pill: { text: "Ultra plan only", at: shown ? R(T.at("ultra plan")) : 999 },
      match: withMatch ? { text: "Claude Fable", at: R(T.at("answer to claude fable")) } : undefined },
  ];
  {
    const s = famStart, e = T.at("these models are all built"), R = r(s);
    add({ id: "family-a", start: s, end: e, layer: "full",
      el: <FamilyDiagram title="Gemini 4: **small, medium, large**" members={members(R, false, false)} /> });
  }
  // (clean A-roll breather: "These models are all built to do different things")
  {
    const s = hyd, e = T.at("now if you currently"), R = r(s);
    const m = members(R, true, false);
    add({ id: "family-b", start: s, end: e, layer: "full", cam: "bubble-br", note: "details appear as each model is described; 24 s → face cam stays in the corner",
      el: <FamilyDiagram title="Gemini 4: **small, medium, large**" members={m} at={-1} /> });
  }
  // 13. "if you're using Claude…" → back to face with a pill
  {
    const s = T.at("now if you currently"), e = T.at("neon is basically google's answer"), R = r(s);
    add({ id: "claude-users", start: s, end: e, layer: "overlay",
      el: <ShoulderTile logo="logos/claude-icon.svg" label="Using **Claude**?" side="left" at={R(T.at("using"))} /> });
  }
  // 14. family diagram returns with Claude's matches
  {
    const s = T.at("neon is basically google's answer"), e = T.at("that's why this whole"), R = r(s);
    add({ id: "family-c", start: s, end: e, layer: "full", note: "callback: same diagram, new state",
      el: <FamilyDiagram title="Gemini 4: **small, medium, large**" members={members(R, true, true).map((x) => ({ ...x, at: -1, descAt: -1, pill: { ...x.pill, at: -1 }, tag: x.tag ? { ...x.tag, at: -1 } : undefined }))}
        matchLabel={{ text: "Claude's closest match", at: 0 }} at={-1} /> });
  }
  // 15. this video = Neon vs Opus
  {
    const s = T.at("that's why this whole"), e = T.at("there was also a model called");
    const R = r(s);
    add({ id: "versus", start: s, end: e, layer: "overlay", camera: { zoom: [1.0, 1.1] }, note: "X vs Y → both real logos flank the presenter (was a full title card)",
      el: <>
        <ShoulderTile logo="logos/gemini-icon.svg" label="Gemini 4 Neon" side="left" at={R(T.at("google neon", s))} />
        <ShoulderTile logo="logos/claude-icon.svg" label="Claude Opus 5.5" side="right" at={R(T.at("claude opus", s))} />
        <KeywordPop text="vs" at={R(T.at("versus", s))} x={960} y={860} tilt={-4} size={92} />
      </> });
  }
  // 16. Argon retired
  {
    const s = T.at("there was also a model called"), e = T.at("in the app's model menu"), R = r(s);
    add({ id: "argon", start: s, end: e, layer: "overlay", note: "retired model → struck through, then the line swaps in place",
      el: <CaptionSwap lines={[
        { text: "There was also ~~Argon~~", at: R(T.at("argon")) - 0.5, strikeAt: R(T.at("replaced it with neon")) - 0.3 },
        { text: "Replaced by **Neon** in the Gemini app", at: R(T.at("replaced it with neon")) + 0.5 },
      ]} /> });
  }
  // 17. the model menu: Neon = "Deeper analysis"
  {
    const s = T.at("in the app's model menu"), e = T.at("now let's go ahead and take a look at the numbers"), R = r(s);
    add({ id: "menu", start: s, end: e, layer: "full", cam: "bubble-bl", note: "illustrative mock; swap for a real screen recording if available. Face cam tumbles into the corner",
      el: <MenuMock windowTitle="Gemini app" header="Choose a model" rows={["Everyday help", "Deeper analysis"]} highlight={1}
        highlightAt={R(T.at("deeper analysis"))} note="= Neon" /> });
  }
  return beats;
};
