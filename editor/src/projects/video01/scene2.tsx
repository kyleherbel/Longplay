// Scene 2 (2:41 - 4:42): "the numbers" - Google's own chart, then the independent
// Artificial Analysis leaderboard, cost per task, and the "on paper" takeaway.
// Every cue is anchored to a spoken phrase from cut_transcript.json (after = scene start).
//
// Plan (A-roll joints in brackets):
//  160.9 roadmap-2      full     Roadmap active=1                     "take a look at the numbers"
//  164.4 hype           overlay  Gemini ShoulderTile + slow push      "everybody is talking about"
//  170.4 bench-table    full     Google's table rebuilt (18 rows)     "published a full chart" → "most of them" → "just two coding tests" → "one-point margin"
//  187.2 long-docs      full     GapBars GraphWalks 95.2 vs 66.8      "95" / "67%"
//  201.8 docs-pills     overlay  PillStack                            "much more efficient" / "extract information"
//  210.5 caveat         overlay  red caveat pill + punch-in           "google's own grading"
//  216.1 independent    overlay  pill                                 "independent numbers"
//  221.9 aa-proof       full     ProofShot AA article                 "artificial analysis"
//  230.6 aa-chart       full     DataChart (Google's AA chart data)   "highest setting" / "claude opus"
//  237.8 highest        overlay  pill + punch-in                      "highest settings possible"
//  242.7 rank-proof     full     ProofShot Google blog "#3 overall"   "third"
//  246.5 ahead          overlay  ShoulderTiles GPT / Claude Fable     "gpt" / "claude fable"
//  252.1 cost           full     CostBars $6.44 vs $10.04             "$6" / "$10"
//  263.6 on-paper       overlay  PillStack smarter / cheaper          "smarter" / "cheaper"
//  271.1 not-everything overlay  BigCaption + punch-in                "doesn't really tell you everything"
//  276.1 own-tests      full     TileRow (the 5 builds) callback      "tests that we personally can run"
import React from "react";
import { AppWindow, Car, Copy, Fish, Gauge, Rocket, Trophy } from "lucide-react";
import { Beat } from "../../Edit";
import { Timeline } from "../../lib/timeline";
import { BigCaption, PillStack } from "../../components/graphics";
import { DataChart, ProofShot } from "../../components/realmedia";
import { ShoulderBars, ShoulderTile } from "../../components/shoulder";
import { CaptionSwap, FloatingPills, KeywordPop, SectionChip } from "../../components/overlays";
import { BenchRow, BenchTable, CostBars } from "../../components/scene2";
import { ROADMAP } from "./shared";

// Google DeepMind benchmark table (gemini_4_neon_table.width-1600.png), Neon vs Opus 5.5
// columns, every row where both have a score (SEC-bench Pro has no Opus score → left out).
const BENCH: BenchRow[] = [
  { name: "AA Index v5.0.1", neon: 61, claude: 59, pct: false },
  { name: "Vals Index v2.2", neon: 70.9, claude: 70.1 },
  { name: "CursorBench 4.1", neon: 65.4, claude: 58.1 },
  { name: "Terminal-bench 4.1", neon: 65.2, claude: 65.8 },
  { name: "FrontierCode 2.0", neon: 46.2, claude: 47.3 },
  { name: "SWE-sweep (provider)", neon: 39.0, claude: 10.1 },
  { name: "SWE-sweep (mini)", neon: 12.8, claude: 3.6 },
  { name: "AutomationBench", neon: 56.3, claude: 42.5 },
  { name: "Agents' Last Exam v1.1", neon: 75.8, claude: 71.6 },
  { name: "RiemannBench", neon: 84.0, claude: 80.0 },
  { name: "Terminal-Bench-Science", neon: 70.5, claude: 63.3 },
  { name: "HLE-Diamond", neon: 71.3, claude: 67.9 },
  { name: "MKA", neon: 56.5, claude: 53.0 },
  { name: "Chartography", neon: 73.5, claude: 66.3 },
  { name: "LVBench", neon: 89.0, claude: 83.7 },
  { name: "GraphWalks (long docs)", neon: 95.2, claude: 66.8 },
  { name: "CWE-Bench v2", neon: 70.7, claude: 67.1 },
  { name: "WebExploitBench v1.2", neon: 51.3, claude: 37.1 },
];

export const scene2 = (T: Timeline): Beat[] => {
  const S = T.at("now let's go ahead and take a look at the numbers");
  const END = T.at("now before we actually show you", S);
  const at = (p: string) => T.at(p, S);
  const beats: Beat[] = [];
  const add = (b: Beat) => beats.push(b);
  const r = (start: number) => (abs: number) => abs - start;

  // 1. section change → roadmap anchor, step 2 active
  {
    const s = S, e = at("because there is some reason");
    add({ id: "s2-roadmap", start: s, end: e, layer: "overlay", note: "section change → the anchor returns as a HUD chip on the presenter (alternates with the full-screen roadmap)",
      el: <SectionChip index={1} total={ROADMAP.length} label={ROADMAP[1]} at={0.5} /> });
  }
  // 2. "everybody is talking about this AI model" → Gemini tile beside the head, slow push
  {
    const s = at("because there is some reason"), e = at("google actually went ahead"), R = r(s);
    add({ id: "s2-hype", start: s, end: e, layer: "overlay", camera: { zoom: [1.0, 1.1] },
      el: <ShoulderTile logo="logos/gemini-icon.svg" label="Gemini 4 Neon" side="right" at={R(at("everybody is talking"))} /> });
  }
  // 3. Google's benchmark table, rebuilt: rows on "full chart", Neon wins on "ahead",
  //    Claude's two coding wins on "just two", margins on "one-point margin".
  {
    const s = at("google actually went ahead"), e = at("the biggest gap"), R = r(s);
    add({ id: "s2-bench", start: s, end: e, layer: "full", note: "Google's chart rebuilt from its published table",
      el: <BenchTable title="Google's chart: **Neon vs Opus**" rows={BENCH}
        rowsAt={R(at("published a full chart"))} winsAt={R(at("comes out ahead"))}
        claudeAt={R(at("just two different coding"))} marginAt={R(at("one -point margin"))}
        tallies={[
          { text: "{neon|Neon} ahead on **16 of 18**", at: R(at("most of them")) },
          { text: "{claude|Claude} ahead on **2** coding tests", at: R(at("just two different coding")) },
        ]} /> });
  }
  // 4. biggest gap: long documents (GraphWalks 95.2 vs 66.8)
  {
    const s = at("the biggest gap"), e = at("meaning of course"), R = r(s);
    // the second value lands 1 s before the sentence ends: hold the card into the next line so it can be read
    add({ id: "s2-longdocs", start: s, end: Math.min(e + 1.6, at("much more efficient") - 0.1), layer: "overlay", camera: { zoom: [1.0, 1.1] }, note: "two numbers → mini bars beside the head, growing on '95' and '67%' (was a full chart)",
      el: <>
        <KeywordPop text="Biggest gap" at={R(at("biggest gap")) + 0.1} side="left" />
        <ShoulderBars side="right" at={R(at("finding details")) - 0.2} title="Details in long documents" unit="%" decimals={1} max={100} bars={[
          { tone: "neon", label: "Neon", value: 95.2, at: R(at("95")) - 0.15 },
          { tone: "claude", label: "Opus 5.5", value: 66.8, at: R(at("67%")) - 0.15 },
        ]} />
      </> });
  }
  // 5. what that means → pills over the speaker
  {
    const s = at("meaning of course"), e = at("now of course this is obviously"), R = r(s);
    add({ id: "s2-docs-pills", start: s, end: e, layer: "overlay", note: "what it means → pills pop around the head",
      el: <FloatingPills items={[
        { text: "Better at **long documents**", at: R(at("much more efficient")), logo: "logos/gemini-icon.svg", slot: 2 },
        { text: "Pulls the **details** out", at: R(at("extract information")), slot: 1 },
      ]} /> });
  }
  // 6. caveat, then what to do about it: one pill whose line swaps in place
  {
    const s = at("now of course this is obviously"), e = at("there's also a group"), R = r(s);
    add({ id: "s2-caveat", start: s, end: e, layer: "overlay", camera: { zoom: [1.06, 1.2] },
      el: <CaptionSwap lines={[
        { text: "Google grading **its own** model", at: R(at("google's own grading")) - 0.1 },
        { text: "Check the **independent** numbers", at: R(at("independent numbers")) },
      ]} /> });
  }
  // 7. Artificial Analysis: their own write-up of Neon (real page), highlight on the name
  {
    const s = at("there's also a group"), e = at("and according to their leaderboard"), R = r(s);
    add({ id: "s2-aa-proof", start: s, end: e, layer: "full", cam: "bubble-br", note: "AA article screenshot; highlight 'Artificial Analysis' on the word; face cam in the corner",
      el: <ProofShot src="video01/s2/aa_article.png" url="artificialanalysis.ai/articles/gemini-4-neon-intelligence-gain" dur={e - s} imgW={2160} imgH={3600}
        crop={{ x: 410, y: 170, w: 1320, h: 757 }} highlight={{ x: 1548, y: 556, w: 156, h: 34, at: R(at("artificial analysis")) }}
        source="Artificial Analysis, Nov 18 2026" /> });
  }
  // 8. the leaderboard numbers: Google's AA chart data, callouts on the spoken words
  {
    const s = at("and according to their leaderboard"), e = at("but obviously as i just said"), R = r(s);
    add({ id: "s2-aa-chart", start: s, end: e, layer: "full", note: "callback to scene 1's chart, new callouts (settings)",
      el: <DataChart title="Top setting: **a few points** above" source="Google DeepMind launch post · Artificial Analysis Intelligence Index"
        x={{ label: "Cost per task", min: 0, max: 10.5, ticks: [0, 2, 4, 6, 8, 10], fmt: (v) => `$${v}` }}
        y={{ label: "Intelligence", min: 30, max: 65, ticks: [30, 40, 50, 60] }}
        series={[
          { name: "Claude Opus 5.5", tone: "claude", drawAt: 0.2, points: [{ x: 0.95, y: 35 }, { x: 2.45, y: 48 }, { x: 3.45, y: 52 }, { x: 6.0, y: 57 }, { x: 10.04, y: 59 }] },
          { name: "Gemini 4 Neon", tone: "neon", drawAt: R(at("neon is at its")), points: [{ x: 0.72, y: 44 }, { x: 1.9, y: 55 }, { x: 3.75, y: 60 }, { x: 6.44, y: 61 }] },
        ]}
        callouts={[
          { series: 1, index: 3, text: "61 · xhigh", at: R(at("highest setting")) },
          { series: 0, index: 4, text: "59 · max", at: R(at("above claude opus")) + 0.3, side: "bottom" },
        ]} /> });
  }
  // 9. "you need it on the highest settings" → caveat pill + punch-in
  {
    const s = at("but obviously as i just said"), e = at("when neon came out"), R = r(s);
    add({ id: "s2-highest", start: s, end: e, layer: "overlay", camera: { zoom: 1.2, ease: 0.3 },
      el: <PillStack items={[{ text: "Only at its **highest** setting", at: R(at("highest settings possible")) - 0.3, tone: "negative", icon: <Gauge size={24} /> }]} /> });
  }
  // 10. third overall → Google's own post, highlight "#3 overall with a score of 61"
  {
    const s = at("when neon came out"), e = at("the only two of their"), R = r(s);
    add({ id: "s2-rank-proof", start: s, end: e, layer: "full",
      el: <ProofShot src="video01/proof/google_blog.png" url="blog.google/…/introducing-gemini-4-neon" dur={e - s} imgW={2160} imgH={3600}
        crop={{ x: 570, y: 2230, w: 1020, h: 585 }} highlight={{ x: 1098, y: 2398, w: 288, h: 36, at: R(at("third")) }}
        source="Google, Nov 18 2026" /> });
  }
  // 11. the two models ahead → real logos beside the head
  {
    const s = at("the only two of their"), e = at("they also drew"), R = r(s);
    add({ id: "s2-ahead", start: s, end: e, layer: "overlay", note: "names as spoken; AA article confirms 'GPT-6.2 Astra (max)' and 'Claude Fable 5.2 (max)'",
      el: <>
        <ShoulderTile logo="logos/openai-icon.svg" label="GPT-6.2 Astra" side="left" at={R(at("gpt"))} />
        <ShoulderTile logo="logos/claude-icon.svg" label="Claude Fable 5.2" side="right" at={R(at("claude fable"))} />
        <PillStack items={[{ text: "Only **2** models ahead of {neon|Neon}", at: R(at("only two")), icon: <Trophy size={22} /> }]} />
      </> });
  }
  // 12. cost per task at top settings (AA): $6.44 vs $10.04
  {
    const s = at("they also drew"), e = at("so ultimately on paper"), R = r(s);
    add({ id: "s2-cost", start: s, end: e, layer: "full", cam: "bubble-br", note: "bars rise on '$6' and '$10'; face cam tumbles into the corner",
      el: <CostBars title="Cost per task, **top settings**" max={10.04}
        sub={{ text: "Same set of tests, each model at its highest setting", at: R(at("top settings")) }}
        bars={[
          { tone: "neon", label: "Gemini 4 Neon", setting: "xhigh", value: 6.44, at: R(at("$6")) - 0.15 },
          { tone: "claude", label: "Claude Opus 5.5", setting: "max", value: 10.04, at: R(at("$10")) - 0.15 },
        ]} /> });
  }
  // 13. on paper: smarter and cheaper
  {
    const s = at("so ultimately on paper"), e = at("but obviously a score"), R = r(s);
    add({ id: "s2-on-paper", start: s, end: e, layer: "overlay", note: "the two words the sentence turns on → sticker words either side of the head",
      el: <>
        <KeywordPop text="Smarter" at={R(at("smarter")) - 0.1} side="left" />
        <KeywordPop text="Cheaper" at={R(at("cheaper")) - 0.1} side="right" light />
      </> });
  }
  // 14. but a leaderboard isn't everything → takeaway + punch-in
  {
    const s = at("but obviously a score"), e = at("there's plenty of other"), R = r(s);
    add({ id: "s2-not-everything", start: s, end: e, layer: "overlay", camera: { zoom: 1.22, ease: 0.25 },
      el: <BigCaption text="A score isn't **everything**" at={R(at("doesn't really tell"))} /> });
  }
  // 15. tests we can run ourselves → the 5 builds pop around the head (callback to scene 1's tiles)
  {
    const s = at("there's plenty of other"), e = END, R = r(s);
    const p = R(at("we personally"));
    add({ id: "s2-own-tests", start: s, end: e, layer: "overlay", camera: { zoom: [1.0, 1.08] }, note: "callback: scene 1's five builds, as pills around the presenter",
      el: <FloatingPills items={[
        { text: "Website", at: p, icon: <AppWindow size={26} /> },
        { text: "3D aquarium", at: p + 0.3, icon: <Fish size={26} /> },
        { text: "Explainer", at: p + 0.6, icon: <Rocket size={26} /> },
        { text: "Copy a real site", at: p + 0.9, icon: <Copy size={26} /> },
        { text: "Racing game", at: p + 1.2, icon: <Car size={26} /> },
      ]} /> });
  }
  return beats;
};
