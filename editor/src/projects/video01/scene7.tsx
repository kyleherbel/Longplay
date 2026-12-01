// Scene 7 (17:27 - end): verdict + CTA (comments, free Skool community, AI Employee Lab, subscribe).
// Every cue is anchored to a spoken phrase from cut_transcript.json (after = scene start).
//
// Beat plan
//  17:27  roadmap-4     Roadmap active=4 ("does that mean I don't recommend that you switch")
//  17:30  not-nec       punch-in + caption "Not necessarily"
//  17:34  score         final ScoreStrip, all RESULTS + totals (Claude 3 wins · Neon 1 win · 1 tie)
//  17:38  pills         improvements / competing / caveat "still a ways to go"
//  17:46  take-a        MyTake: business use cases vs coding/3D games
//  17:59  not-coding    punch-in + caption "Not a coding model"
//  18:02  take-b        MyTake callback: ✕ on coding, paperwork / customer service / white-collar jobs
//  18:10  comments      pill "Tell me in the comments"
//  18:12  copy          pills: copy the builds / use it in your business
//  18:18  free-skool    CommunityCard: AI Learning Lab (real page), free, first link
//  18:30  paid-intro    pill "Build AI employees · 24/7"
//  18:34  paid          CommunityCard: AI Employee Lab (creator's saved page), $9/month, second link
//  18:49  outro         subscribe pill, slow push on the presenter → end
import React from "react";
import { Building2, Download, Gift, Mail, MessageCircle, Play, Users, Bot, Copy, Sparkles } from "lucide-react";
import { Beat } from "../../Edit";
import { Timeline } from "../../lib/timeline";
import { BigCaption, PillStack, Roadmap } from "../../components/graphics";
import { ScoreStrip } from "../../components/builds";
import { CommunityCard } from "../../components/scene3";
import { SubscribePill } from "../../components/scene7";
import { KeywordPop, Punchline } from "../../components/overlays";
import { PanelList } from "../../components/facecam";
import { BUILDS, RESULTS, ROADMAP } from "./shared";

export const scene7 = (T: Timeline): Beat[] => {
  const S = T.at("now does that mean i don't recommend");
  const E = T.duration;
  const at = (p: string) => T.at(p, S);
  const beats: Beat[] = [];
  const add = (b: Beat) => beats.push(b);
  const r = (start: number) => (abs: number) => abs - start;

  // 1. anchor: roadmap → "Should you switch?"
  {
    const s = S, e = at("switch back over");
    add({ id: "s7-roadmap-4", start: s, end: e, layer: "full", note: "final section → anchor (active 4)",
      el: <Roadmap title="Gemini 4 Neon vs Claude" steps={ROADMAP} active={4} note="the verdict" at={0} /> });
  }
  // 2. the question + "not necessarily" on the face
  {
    const s = at("switch back over"), e = at("i still think that it is"), R = r(s);
    add({ id: "s7-not-nec", start: s, end: e, layer: "overlay", camera: { zoom: 1.26, whip: true }, note: "the answer → huge unboxed line + whip zoom (3 of 3)",
      el: <Punchline text="Not **necessarily**" at={R(at("not necessarily"))} /> });
  }
  // 3. final scoreboard (per-build winners + totals as wins; spoken "3-2" not shown)
  {
    const s = at("i still think that it is"), e = at("improvements that they've"), R = r(s);
    void R;
    add({ id: "s7-score", start: s, end: e, layer: "full", note: "final anchor state; totals = wins (Claude 3, Neon 1, 1 tie)",
      el: <ScoreStrip builds={BUILDS} results={RESULTS} title="Final **scoreboard**"
        totals={{ at: 0.5, items: [
          { tone: "claude", label: "Claude", value: "3 wins" },
          { tone: "neon", label: "Neon", value: "1 win" },
          { label: "Tie", value: "1" },
        ] }} /> });
  }
  // 4. good model, improvements… still a ways to go
  {
    const s = at("improvements that they've"), e = at("but i do think that gemini"), R = r(s);
    add({ id: "s7-pills", start: s, end: e, layer: "overlay",
      el: <PillStack items={[
        { text: "Plenty of **improvements**", at: 0.05, tone: "positive", icon: <Sparkles size={22} /> },
        { text: "Competing with the **frontier labs**", at: R(at("competing")), tone: "neon", icon: <Bot size={22} /> },
        { text: "Still **a ways to go**", at: R(at("ways to go")) - 0.15, tone: "negative", icon: <span style={{ fontSize: 26, fontWeight: 700 }}>!</span> },
      ]} /> });
  }
  // 5. My take (an opinion → the presenter stays, half the frame): business use cases vs coding/3D builds
  const TAKE = { kicker: "My take", title: "Gemini 4 Neon is **useful for…**" };
  {
    const s = at("but i do think that gemini"), e = at("this isn't necessarily a coding"), R = r(s);
    add({ id: "s7-take-a", start: s, end: e, layer: "pip", cam: "half-left", note: "verdict: rows land on their words while he keeps half the frame",
      el: <PanelList cam="half-left" {...TAKE} numbered={false} at={0.15} items={[
        { text: "**Business** use cases", at: R(at("business use cases")), mood: "good" },
        { text: "Coding & **3D games**", at: R(at("3d games")) - 0.2, mood: "bad" },
      ]} /> });
  }
  // 6. "This isn't necessarily a coding-specific model" → face
  {
    const s = at("this isn't necessarily a coding"), e = at("this is a model specifically"), R = r(s);
    add({ id: "s7-not-coding", start: s, end: e, layer: "overlay", camera: { zoom: 1.2, ease: 0.25 },
      el: <BigCaption text="Not a **coding** model" at={R(at("coding specific")) - 0.3} /> });
  }
  // 7. callback: same panel, the business examples land one by one
  {
    const s = at("this is a model specifically"), e = at("let me know down in the comments"), R = r(s);
    add({ id: "s7-take-b", start: s, end: e, layer: "pip", cam: "half-left", note: "callback: same panel, examples added",
      el: <PanelList cam="half-left" {...TAKE} numbered={false} at={-1} items={[
        { text: "**Business** use cases", at: -1, mood: "good" },
        { text: "Paperwork", at: R(at("paperwork")), mood: "neutral" },
        { text: "Customer service", at: R(at("customer service")), mood: "neutral" },
        { text: "White-collar jobs", at: R(at("white")), mood: "neutral" },
        { text: "Coding & **3D games**", at: -1, mood: "bad" },
      ]} /> });
  }
  // 8. comments
  {
    const s = at("let me know down in the comments"), e = at("if you guys want to copy any"), R = r(s);
    add({ id: "s7-comments", start: s, end: e, layer: "overlay",
      el: <PillStack items={[{ text: "Tell me in the **comments**", at: R(at("comments")) - 0.3, icon: <MessageCircle size={24} /> }]} /> });
  }
  // 9. why join: copy the builds / use it in your business
  {
    const s = at("if you guys want to copy any"), e = at("go ahead and join completely"), R = r(s);
    add({ id: "s7-copy", start: s, end: e, layer: "overlay", camera: { zoom: [1.04, 1.14] },
      el: <PillStack items={[
        { text: "Copy the **builds**", at: R(at("copy any")), icon: <Copy size={22} /> },
        { text: "Use it in **your business**", at: R(at("your own business")) - 0.2, icon: <Building2 size={22} /> },
      ]} /> });
  }
  // 10. free Skool community (AI Learning Lab — real page from the creator's notes)
  {
    const s = at("go ahead and join completely"), e = at("and if you want to start building"), R = r(s);
    add({ id: "s7-free-skool", start: s, end: e, layer: "full", cam: "bubble-mr", note: "callback of scene 3's community card; face cam on the free right side",
      el: <CommunityCard img="video01/s7/learning_lab_card.png" imgW={412} imgH={483}
        kicker="Free Skool community" title="AI Learning **Lab**"
        link={{ text: "First link in the description", at: R(at("first link")) }}
        items={[
          { text: "**Free** to join", at: R(at("completely for free")) + 0.3, icon: <Gift size={26} /> },
          { text: "Every **asset & resource**", at: R(at("every single asset")), icon: <Play size={24} /> },
          { text: "Download it **free**", at: R(at("download it")), icon: <Download size={24} /> },
        ]} /> });
  }
  // 11. paid community intro on the face
  {
    const s = at("and if you want to start building"), e = at("you can join our paid"), R = r(s);
    add({ id: "s7-paid-intro", start: s, end: e, layer: "overlay", camera: { zoom: 1.18, ease: 0.3 },
      el: <KeywordPop text="AI employees, 24/7" at={R(at("ai employees")) - 0.1} side="right" size={72} /> });
  }
  // 12. AI Employee Lab — creator's saved Skool page (about card, member posts excluded)
  {
    const s = at("you can join our paid"), e = at("other than that though"), R = r(s);
    add({ id: "s7-paid", start: s, end: e, layer: "full", cam: "bubble-mr", note: "real page: creator's saved AI Employee Lab.html (about card only); face cam on the free right side",
      el: <CommunityCard img="video01/s7/ai_employee_lab_card.png" imgW={410} imgH={438}
        kicker="Paid Skool community" title="AI Employee **Lab**"
        price={{ text: "$9", sub: "/ month", at: R(at("$9 a month")) }}
        link={{ text: "Second link in the description", at: R(at("second link")) }}
        items={[
          { text: "Runs my **YouTube channel**", at: R(at("runs this youtube")), icon: <Play size={24} /> },
          { text: "Runs my **Skool community**", at: R(at("runs my school")), icon: <Users size={24} /> },
          { text: "Does my **cold email** outreach", at: R(at("cold email")), icon: <Mail size={24} /> },
        ]} /> });
  }
  // 13. sign-off on the presenter
  {
    const s = at("other than that though"), e = E, R = r(s);
    add({ id: "s7-outro", start: s, end: e, layer: "overlay", camera: { zoom: [1.0, 1.08] },
      el: <SubscribePill at={R(at("hit that subscribe")) - 0.1} clickAt={R(at("button")) + 0.1} /> });
  }
  for (const b of beats) if (b.start < S - 0.001 || b.end > E + 0.001 || b.end <= b.start) throw new Error(`scene7: beat out of range ${b.id}`);
  return beats;
};
