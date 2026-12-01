// Scene 3 (4:42 - 6:42): price for app users, how the test was kept fair, CTA (AI Learning Lab).
// Every cue is anchored to a spoken phrase from cut_transcript.json (after = scene start).
//
// Beat plan
//  4:42  roadmap-2      Roadmap active=2 ("now before we actually show you" → "price")
//  4:45  platforms      Gemini + Claude logo tiles pop beside the head on "both of these platforms"
//  4:52  apps           punch-in + pill "Using the apps?" ("if you use the application version")
//  4:57  proof-gemini   ProofShot gemini.google/subscriptions, highlight $19.99 on "$19.99"
//  5:04  proof-claude   ProofShot claude.com/pricing, highlight "$20 if billed monthly" on "$20"
//  5:09  plans          PlanCompare callback, "≈" on "price isn't really gonna matter"
//  5:13  fair           punch-in + BigCaption "No bias" ("keep them fair … no bias")
//  5:20  rules-a        RulesBoard: same prompt / Gemini app+Canvas vs Claude app / $20 plans
//  5:34  canvas         AppPair: what Canvas is → Claude does the same with Artifacts
//  5:54  rules-b        RulesBoard callback + one try + one follow-up
//  6:08  timer          SendTimer: timed from send → ready
//  6:18  (clean A-roll) "That way we have a clear idea…"
//  6:22  prompts        pills: recreate the builds / copy the prompts
//  6:28  learning-lab   CommunityCard: real AI Learning Lab Skool page, free, first link
import React from "react";
import { Copy, RotateCcw, Repeat, Briefcase, Building2, Heart, Gift } from "lucide-react";
import { Beat } from "../../Edit";
import { Timeline } from "../../lib/timeline";
import { BigCaption, PillStack, Roadmap } from "../../components/graphics";
import { ProofShot } from "../../components/realmedia";
import { ShoulderTile } from "../../components/shoulder";
import { PanelList, PanelRow } from "../../components/facecam";
import { AppPair, CommunityCard, PlanCompare, SendTimer } from "../../components/scene3";
import { ROADMAP } from "./shared";

const I = { size: 30, strokeWidth: 2.4 };

export const scene3 = (T: Timeline): Beat[] => {
  const S = T.at("now before we actually show you");
  const E = T.at("let's go ahead and get started with building", S);
  const at = (p: string) => T.at(p, S);
  const beats: Beat[] = [];
  const add = (b: Beat) => beats.push(b);
  const r = (start: number) => (abs: number) => abs - start;

  // 1. anchor: roadmap hop to "Price & test rules"
  {
    const s = S, e = at("price for both");
    add({ id: "s3-roadmap-2", start: s, end: e, layer: "full", enter: "rise", note: "section change → anchor rises over the presenter (active 2)",
      el: <Roadmap title="Gemini 4 Neon vs Claude" steps={ROADMAP} active={2} note="before the builds" at={-0.2} /> });
  }
  // 2. both platforms → real logos beside the head
  {
    const s = at("price for both"), e = at("if you use the application"), R = r(s);
    add({ id: "s3-platforms", start: s, end: e, layer: "overlay",
      el: <>
        <ShoulderTile logo="logos/gemini-icon.svg" label="Gemini" side="left" at={R(at("both of these"))} />
        <ShoulderTile logo="logos/claude-icon.svg" label="Claude" side="right" at={R(at("platforms")) - 0.1} />
      </> });
  }
  // 3. "if you use the application version"
  {
    const s = at("if you use the application"), e = at("google's ai pro plan"), R = r(s);
    add({ id: "s3-apps", start: s, end: e, layer: "overlay", camera: { zoom: 1.2, ease: 0.3 },
      el: <PillStack items={[{ text: "Using the **apps**?", at: R(at("application version")) }]} /> });
  }
  // 4. real price: Google AI Pro $19.99/mo (gemini.google/subscriptions)
  {
    const s = at("google's ai pro plan"), e = at("while glodbro's plan"), R = r(s);
    add({ id: "s3-proof-gemini", start: s, end: e, layer: "full", note: "official plans page; highlight on the spoken price (no face cam: every corner of this page holds a price)",
      el: <ProofShot src="video01/s3/gemini_subs.png" url="gemini.google/subscriptions" dur={e - s} imgW={2160} imgH={3600}
        crop={{ x: 640, y: 960, w: 1180, h: 677 }} highlight={{ x: 1112, y: 1418, w: 256, h: 54, at: R(at("$19 99")) }} source="gemini.google/subscriptions (US), checked 2026-11-30" /> });
  }
  // 5. real price: Claude Pro $20/mo billed monthly (claude.com/pricing)
  {
    const s = at("while glodbro's plan"), e = at("so if you use the apps"), R = r(s);
    add({ id: "s3-proof-claude", start: s, end: e, layer: "full",
      el: <ProofShot src="video01/s3/claude_pricing.png" url="claude.com/pricing" dur={e - s} imgW={2160} imgH={3600}
        crop={{ x: 610, y: 720, w: 780, h: 447 }} highlight={{ x: 912, y: 1094, w: 66, h: 28, at: R(at("$20 a month")) }} source="claude.com/pricing, checked 2026-11-30" /> });
  }
  // 6. callback: both plans side by side → "≈"
  {
    const s = at("so if you use the apps"), e = at("now here's how i set up"), R = r(s);
    add({ id: "s3-plans", start: s, end: e, layer: "full", note: "price won't matter for app users",
      el: <PlanCompare title="If you use the **apps**" at={[0.05, 0.2]} equalAt={R(at("price isn't")) - 0.1}
        caption={{ text: "Price **won't matter** much", at: R(at("matter too much")) - 0.1 }}
        plans={[
          { logo: "logos/google-g.svg", name: "Google AI Pro", price: "$19.99", per: "/ month", incl: { tone: "neon", text: "Includes Neon" } },
          { logo: "logos/claude-icon.svg", name: "Claude Pro", price: "$20", per: "/ month", incl: { tone: "claude", text: "Includes Opus" } },
        ]} /> });
  }
  // 7. "keep them fair … no bias" → punch-in + caption
  {
    const s = at("now here's how i set up"), e = at("both models got the exact"), R = r(s);
    add({ id: "s3-fair", start: s, end: e, layer: "overlay", camera: { zoom: [1.06, 1.2] },
      el: <BigCaption text="Keeping it **fair**" at={R(at("keep them fair"))} /> });
  }
  // 8. the rules, part 1
  const rulesA = (R: (a: number) => number, shown: boolean): PanelRow[] => [
    { icon: <Copy {...I} />, text: "Same prompt, **word for word**", at: shown ? -1 : R(at("exact same prompt")) },
    { logos: ["logos/gemini-icon.svg"], text: "Neon: Gemini app, **Canvas on**", at: shown ? -1 : R(at("ran neon in the gemini")) },
    { logos: ["logos/claude-icon.svg"], text: "Opus 5.5: **Claude app**", at: shown ? -1 : R(at("ran glod opus")) },
  ];
  {
    const s = at("both models got the exact"), e = at("now if you're wondering what canvas"), R = r(s);
    const rows = rulesA(R, false);
    rows.push({ logos: ["logos/google-g.svg", "logos/claude-icon.svg"], text: "Both on the **$20/mo** plan", at: R(at("both were on")) });
    add({ id: "s3-rules-a", start: s, end: e, layer: "pip", cam: "half-left", note: "rules tick in as each is said; the presenter keeps half the frame while the panel slides in",
      el: <PanelList cam="half-left" kicker="How I tested" title="The **rules**" numbered={false} items={rows} /> });
  }
  // 9. what Canvas is → Claude does the same with Artifacts (generic windows + real logos)
  {
    const s = at("now if you're wondering what canvas"), e = at("when i went to run this test"), R = r(s);
    add({ id: "s3-canvas", start: s, end: e, layer: "full", note: "illustrative app windows (not real UI); real logos",
      el: <AppPair
        gemini={{ openAt: R(at("builds things")), siteAt: R(at("websites")), gameAt: R(at("and games")) + 0.1, nextAt: R(at("right next to")) }}
        claudeAt={R(at("the glon app"))} sameAt={R(at("direct comparison")) - 0.2} /> });
  }
  // 10. rules, part 2 (callback: first rules already lit)
  {
    const s = at("when i went to run this test"), e = at("i went ahead and even"), R = r(s);
    add({ id: "s3-rules-b", start: s, end: e, layer: "pip", cam: "half-left", note: "callback: same panel, first rules already lit, two new rows",
      el: <PanelList cam="half-left" kicker="How I tested" title="The **rules**" numbered={false} at={-1} items={[
        ...rulesA(R, true),
        { icon: <RotateCcw {...I} />, text: "**One try** per build", at: R(at("one try")) },
        { icon: <Repeat {...I} />, text: "Broken? **One follow-up**", at: R(at("one follow")) },
      ]} /> });
  }
  // 11. timed from send to ready
  {
    const s = at("i went ahead and even"), e = at("for responses that we're getting"), R = r(s);
    add({ id: "s3-timer", start: s, end: e, layer: "full", cam: "bubble-bl", note: "no times shown here (never invent numbers); face cam in the corner",
      el: <SendTimer title="Every build **timed**" sendAt={R(at("sent the prompt"))} readyAt={R(at("ready to use"))} /> });
  }
  // (clean A-roll ~3 s: "…from both Neon and Opus")
  // 12. CTA lead-in: recreate the builds / copy the prompts
  {
    const s = at("if you guys want to recreate"), e = at("join the ai learning lab"), R = r(s);
    add({ id: "s3-prompts", start: s, end: e, layer: "overlay",
      el: <PillStack anchor="left" items={[
        { text: "Recreate the **builds**", at: R(at("recreate")) },
        { text: "Copy the **exact prompts**", at: R(at("copy those prompts")) },
      ]} /> });
  }
  // 13. AI Learning Lab: creator's real Skool page card
  {
    const s = at("join the ai learning lab"), e = E, R = r(s);
    add({ id: "s3-learning-lab", start: s, end: e, layer: "full", cam: "bubble-mr", note: "real page: skool.com/ai-learning-lab (from creator's notes.md); the ask is made with the face on screen",
      el: <CommunityCard img="video01/s3/learning_lab_card.png" imgW={412} imgH={483}
        kicker="Free community" title="AI Learning **Lab**"
        link={{ text: "First link in the description", at: R(at("first link")) }}
        items={[
          { text: "**Free** to join", at: R(at("completely free")), icon: <Gift size={26} /> },
          { text: "Use AI in your **job**", at: R(at("your job")), icon: <Briefcase size={24} /> },
          { text: "…your **business**", at: R(at("your business")), icon: <Building2 size={24} /> },
          { text: "…your **personal life**", at: R(at("personal life")), icon: <Heart size={24} /> },
        ]} /> });
  }
  for (const b of beats) if (b.start < S - 0.001 || b.end > E + 0.001 || b.end <= b.start) throw new Error(`scene3: beat out of range ${b.id}`);
  return beats;
};
