// Scene 4 (6:42 - 10:11): Build 1, the website.
// Range: T.at("let's go ahead and get started with building") → T.at("the second build is a 3d scene").
// Every cue is anchored to a spoken phrase (after = scene start).
//
// Plan
//  roadmap      full     "let's go ahead…"            Roadmap active=3 (builds section opens)
//  prompt-type  full     "i went ahead and asked"     PromptCard: the REAL website prompt types in
//  prompt-mark  full     "as you scroll down"         same card; requirements get a marker as he lists them
//  must-pills   overlay  "in order to get this right" PillStack: design / scroll animation / calculator
//  neon-help    overlay  "now when we went to use"    Gemini tile + "needed a follow-up" pill, punch-in
//  follow-chat  full     "it's very first version"    chat: v1 stopped → real follow-up text → v2
//  neon-cmp     full     "and then as you can see"    BuildCompare, spotlight LEFT, captions per observation
//  neon-take    overlay  "and i think that this"      opinion → punch-in only
//  neon-plan    full     "and if we take a look down" FocusShot (Neon full-frame) + people stepper 2→4
//  neon-text    full     "now one of the problems"    BuildCompare LEFT, red captions (too much text)
//  claude-intro overlay  "now what we're gonna do"    Claude tile
//  claude-cmp   full     "as you can see right here"  BuildCompare RIGHT, captions; Neon's text contrast
//  claude-plan  full     "also if we take a look"     FocusShot (Claude full-frame), trip summary
//  verdict      full     "so if we do take a look"    BuildCompare both + VerdictBadge "Claude wins"
//  both-work    overlay  "now granted"                PillStack: both work / design → Claude
//  how-long     overlay  "now how long did it take"   BigCaption + punch
//  race         full     "we saw basically"           FinishRace (no minutes — he gives none)
//  score        full     "so after that first"        ScoreStrip stamp index 0 = Claude
//  tease        overlay  "but i encourage you"        slow push + Gemini tile "big surprises?"
import React from "react";
import { MessageCircle } from "lucide-react";
import { Beat } from "../../Edit";
import { Timeline } from "../../lib/timeline";
import { BigCaption, PillStack } from "../../components/graphics";
import { BuildCompare, PromptCard, ScoreStrip, SEAM_CAM } from "../../components/builds";
import { ShoulderList, ShoulderTile } from "../../components/shoulder";
import { CaptionSwap, MiniScore, SectionChip } from "../../components/overlays";
import { FinishRace, FocusShot, FollowUpChat, PromptMarked } from "../../components/scene4";
import { BUILDS, ROADMAP, resultsBefore } from "./shared";

// The real prompt, word for word (creator's notes.md → "## The prompts" → "1. Website.").
const WEBSITE_PROMPT =
  "Build a one-page website for Aurora Trails, a made-up tour company that runs northern lights trips in Iceland. " +
  "As the visitor scrolls down, the background sky should slowly change from daytime to a dark night sky, and the northern lights should fade in and move gently. " +
  "Include sections for the trips, the guides, what to pack and reviews. At the bottom, add a trip planner: the visitor picks a start date, " +
  "the number of nights (2 to 7) and the number of people (1 to 8), and it shows the total price at 290 dollars per person per night. " +
  "It must work well on a phone. Put everything in one file.";
// The only follow-up allowed in the test rules (notes.md, recording checklist).
const FOLLOW_UP = "Finish the whole build and fix anything that doesn't work.";

const TITLE = "Test 1: **Website**";
const NEON = { tone: "neon" as const, footage: { label: "Neon's website" } };
const CLAUDE = { tone: "claude" as const, footage: { label: "Claude's website" } };

export const scene4 = (T: Timeline): Beat[] => {
  const S = T.at("let's go ahead and get started with building");
  const E = T.at("the second build is a 3d scene", S);
  const at = (p: string) => T.at(p, S);
  const beats: Beat[] = [];
  const add = (b: Beat) => beats.push(b);
  const r = (start: number) => (abs: number) => abs - start;

  // 1. section change → roadmap anchor, step 4 lit
  {
    const s = S, e = at("i went ahead and asked both");
    add({ id: "s4-roadmap", start: s, end: e, layer: "overlay", camera: { zoom: [1.0, 1.08] }, note: "builds section opens → section chip + empty scoreboard HUD on the presenter",
      el: <>
        <SectionChip index={3} total={ROADMAP.length} label={ROADMAP[3]} at={0.3} />
        <MiniScore results={resultsBefore(0)} at={0.9} />
      </> });
  }
  // 2. the real prompt types in while he describes the company
  {
    const s = at("i went ahead and asked both"), e = at("as you scroll down the page");
    add({ id: "s4-prompt-type", start: s, end: e, layer: "full", note: "real prompt from notes.md, typed",
      el: <PromptCard title="Same prompt, **both models**" prompt={WEBSITE_PROMPT} cps={88} maxChars={800} at={0.25} /> });
  }
  // 3. same card; each requirement gets a marker as he lists it
  {
    const s = at("as you scroll down the page"), e = at("in order to get this right"), R = r(s);
    add({ id: "s4-prompt-mark", start: s, end: e, layer: "full", note: "requirements marked on their words",
      el: <PromptMarked title="Same prompt, **both models**" prompt={WEBSITE_PROMPT} marks={[
        { phrase: "change from daytime to a dark night sky", at: R(at("from day to night")), tag: "Day → **night**" },
        { phrase: "northern lights should fade in", at: R(at("northern light should appear")), tag: "Northern **lights**" },
        { phrase: "add a trip planner", at: R(at("trip planner")), tag: "Trip **planner**" },
        { phrase: "picks a start date", at: R(at("pick your dates")) },
        { phrase: "the number of people (1 to 8)", at: R(at("number of people")) },
        { phrase: "shows the total price", at: R(at("total price")), tag: "Total **price**" },
      ]} /> });
  }
  // 4. what it has to get right → pills over the speaker
  {
    const s = at("in order to get this right"), e = at("now when we went to use neon"), R = r(s);
    add({ id: "s4-must", start: s, end: e, layer: "overlay", camera: { zoom: [1.0, 1.08] }, note: "3 requirements → checklist beside the head",
      el: <ShoulderList side="left" at={0.2} title="To get this right" items={[
        { text: "Good-looking **design**", at: R(at("design a good")), mood: "neutral" },
        { text: "Scroll **animation**", at: R(at("animation that fits")), mood: "neutral" },
        { text: "Price calculator that **works**", at: R(at("price calculator")), mood: "neutral" },
      ]} /> });
  }
  // 5. Neon needed help → Gemini tile + red pill, punch-in
  {
    const s = at("now when we went to use neon"), e = at("it's very first version"), R = r(s);
    add({ id: "s4-neon-help", start: s, end: e, layer: "overlay", camera: { zoom: 1.18, ease: 0.3 },
      el: <>
        <ShoulderTile logo="logos/gemini-icon.svg" label="{neon|Neon}" side="right" at={R(at("use neon"))} />
        <PillStack items={[{ text: "Needed a **follow-up**", at: R(at("follow up message")), tone: "negative", icon: <MessageCircle size={22} /> }]} />
      </> });
  }
  // 6. the follow-up, as a chat
  {
    const s = at("it's very first version"), e = at("and then as you can see right here"), R = r(s);
    add({ id: "s4-follow-chat", start: s, end: e, layer: "full", cam: "bubble-br", note: "real allowed follow-up text (notes.md); face cam in the corner",
      el: <FollowUpChat tone="neon" title="Neon needed **a follow-up**" promptPreview="Build a one-page website for Aurora Trails…" followUp={FOLLOW_UP}
        v1={{ text: "Version 1 stopped **before the trip planner**", at: R(at("stopping before")) }}
        follow={{ at: R(at("ask it to finish")) }}
        v2={{ text: "Version 2: **the one you'll see**", at: R(at("second version")) }} at={0} /> });
  }
  // 7. Neon's site, spotlight left; a caption per observation
  {
    const s = at("and then as you can see right here"), e = at("and i think that this actually"), R = r(s);
    add({ id: "s4-neon-cmp", start: s, end: e, layer: "full", cam: SEAM_CAM, note: "spotlight left; captions on their words",
      el: <BuildCompare faceCam title={TITLE} left={NEON} right={CLAUDE}
        focus={[{ at: R(at("neon's website on the left")), side: "left" }]}
        captions={[
          { side: "left", text: "Version 2 (after a follow-up)", at: R(at("neon's website on the left")) + 0.2 },
          { side: "left", text: "Sky changes **on scroll**", at: R(at("scroll down the page")), mood: "good" },
          { side: "left", text: "Northern lights **fade in**", at: R(at("northern lights kind of fading")), mood: "good" },
          { side: "left", text: "…**halfway** down", at: R(at("halfway down")), mood: "neutral" },
          { side: "left", text: "Looks **pretty good**", at: R(at("looks pretty good")), mood: "good" },
        ]} /> });
  }
  // 8. his take → stays on the face, punch-in
  {
    const s = at("and i think that this actually"), e = at("and if we take a look down here");
    add({ id: "s4-neon-take", start: s, end: e, layer: "overlay", camera: { zoom: 1.2, ease: 0.3 }, note: "opinion → punch-in, no graphic" });
  }
  // 9. Neon's trip planner, full-frame single side
  {
    const s = at("and if we take a look down here"), e = at("now one of the problems"), R = r(s);
    add({ id: "s4-neon-plan", start: s, end: e, layer: "full", cam: "bubble-br", note: "detail moment → single-side view; stepper 2→4 on 'two to four'",
      el: <FocusShot tone="neon" footage={NEON.footage} heading="Trip **planner**" dur={e - s}
        stepper={{ label: "People", from: 2, to: 4, at: R(at("from two to four")) + 0.3 }}
        notes={[
          { text: "Planner **works**", at: R(at("works pretty well")), mood: "good" },
          { text: "Price updates **immediately**", at: R(at("price updates")), mood: "good" },
          { text: "Looks **really good**", at: R(at("looks really good")), mood: "good" },
        ]} /> });
  }
  // 10. the problem: too much text (red captions)
  {
    const s = at("now one of the problems"), e = at("now what we're gonna do"), R = r(s);
    add({ id: "s4-neon-text", start: s, end: e, layer: "full", cam: SEAM_CAM, note: "caveat → red captions",
      el: <BuildCompare faceCam title={TITLE} left={NEON} right={CLAUDE} at={-1}
        focus={[{ at: -1, side: "left" }]}
        captions={[
          { side: "left", text: "Way too much **text**", at: R(at("amount of text")), mood: "bad" },
          { side: "left", text: "Super long paragraphs", at: R(at("super long paragraphs")), mood: "bad" },
          { side: "left", text: "Tours, guides, weather…", at: R(at("the tours")), mood: "bad" },
          { side: "left", text: "Page feels **crowded**", at: R(at("overall page feel")), mood: "bad" },
        ]} /> });
  }
  // 11. on to Claude → Claude tile beside the head
  {
    const s = at("now what we're gonna do"), e = at("as you can see right here the scroll"), R = r(s);
    add({ id: "s4-claude-intro", start: s, end: e, layer: "overlay",
      el: <ShoulderTile logo="logos/claude-icon.svg" label="{claude|Claude}'s website" side="left" at={R(at("claude's website"))} /> });
  }
  // 12. Claude's site, spotlight right
  {
    const s = at("as you can see right here the scroll"), e = at("also if we take a look down here"), R = r(s);
    add({ id: "s4-claude-cmp", start: s, end: e, layer: "full", cam: SEAM_CAM, note: "spotlight right; Neon's text contrast flashes on 'than neon did'",
      el: <BuildCompare faceCam title={TITLE} left={NEON} right={CLAUDE}
        focus={[
          { at: 0.1, side: "right" },
          { at: R(at("than neon did")), side: "both" },
          { at: R(at("and it really lets")), side: "right" },
        ]}
        captions={[
          { side: "right", text: "**Smoother** scroll", at: R(at("a whole lot smoother")), mood: "good" },
          { side: "right", text: "Lights move across the sky", at: R(at("move across that sky")), mood: "good" },
          { side: "right", text: "More **natural** look", at: R(at("natural look")), mood: "good" },
          { side: "right", text: "Much **shorter** text", at: R(at("kept the text")), mood: "good" },
          { side: "left", text: "Long paragraphs", at: R(at("than neon did")), mood: "bad" },
          { side: "right", text: "Sky **fills the screen**", at: R(at("fill most of the screen")), mood: "good" },
          { side: "right", text: "**Easier** to look at", at: R(at("easier to look at")), mood: "good" },
        ]} /> });
  }
  // 13. Claude's trip planner, full-frame single side
  {
    const s = at("also if we take a look down here"), e = at("so if we do take a look"), R = r(s);
    add({ id: "s4-claude-plan", start: s, end: e, layer: "full", cam: "bubble-br", note: "detail moment → single-side view",
      el: <FocusShot tone="claude" footage={CLAUDE.footage} heading="Trip **planner**" dur={e - s}
        notes={[
          { text: "Planner **works**", at: R(at("works really well")), mood: "good" },
          { text: "Trip **summary** before booking", at: R(at("short little summary")), mood: "good" },
          { text: "Extra I **didn't ask for**", at: R(at("nice touch")), mood: "neutral" },
        ]} /> });
  }
  // 14. side by side → verdict on the seam
  {
    const s = at("so if we do take a look"), e = at("now granted"), R = r(s);
    add({ id: "s4-verdict", start: s, end: e, layer: "full", cam: SEAM_CAM, note: "verdict badge lands on 'win'",
      el: <BuildCompare faceCam title={TITLE} left={NEON} right={CLAUDE}
        focus={[{ at: R(at("definitely gonna win")), side: "right" }]}
        captions={[
          { side: "left", text: "Crowded with text", at: R(at("two designs")), mood: "bad" },
          { side: "right", text: "Cleaner **design**", at: R(at("two designs")) + 0.35, mood: "good" },
        ]}
        verdict={{ text: "Claude wins", tone: "claude", at: R(at("definitely gonna win")) }} /> });
  }
  // 15. both work, design to Claude → pills over the speaker, slow push
  {
    const s = at("now granted"), e = at("now how long did it take"), R = r(s);
    add({ id: "s4-both-work", start: s, end: e, layer: "overlay", camera: { zoom: [1.0, 1.12] }, note: "concession, then the call: one pill, the line swaps",
      el: <CaptionSwap lines={[
        { text: "Both websites **work**", at: R(at("both websites do work")) },
        { text: "Design: **Claude** wins", at: R(at("design aesthetic")) },
      ]} /> });
  }
  // 16. the question
  {
    const s = at("now how long did it take"), e = at("we saw basically");
    add({ id: "s4-how-long", start: s, end: e, layer: "overlay", camera: { zoom: 1.22, ease: 0.25 },
      el: <BigCaption text="Who finished **first**?" at={0.2} /> });
  }
  // 17. timing lanes — qualitative, no minutes (he gives none)
  {
    const s = at("we saw basically"), e = at("so after that first"), R = r(s);
    const go = R(at("was able to finish"));
    add({ id: "s4-race", start: s, end: e, layer: "full", cam: "bubble-br", note: "no time axis: creator states order only; face cam in the corner",
      el: <FinishRace title="Who finished **first**?" lanes={[
        { tone: "claude", growAt: go - 0.9, growDur: 1.5, len: 0.46, finish: { text: "Finished first", at: R(at("finish first")) } },
        { tone: "neon", growAt: go - 0.9, growDur: R(at("noticeably longer")) + 0.8 - (go - 0.9), len: 0.78,
          tail: { text: "+ follow-ups", at: R(at("follow up messages")), len: 0.12 } },
      ]} notes={[
        { lane: 0, text: "No extra **input**", at: R(at("any extra input")), mood: "good" },
        { lane: 1, text: "**Noticeably** longer", at: R(at("noticeably longer")), mood: "bad" },
        { lane: 1, text: "Needed **follow-ups**", at: R(at("follow up messages")) + 0.3, mood: "bad" },
      ]} /> });
  }
  // 18. scoreboard anchor: build 1 → Claude (winners only, no running numbers)
  {
    const s = at("so after that first"), e = at("but i encourage you"), R = r(s);
    add({ id: "s4-score", start: s, end: e, layer: "full", note: "anchor after verdict; stamp on 'ahead'",
      el: <ScoreStrip builds={BUILDS} results={resultsBefore(0)} stamp={{ index: 0, result: "claude", at: R(at("is ahead")) }} active={0} title="After build **1**" /> });
  }
  // 19. tease → slow push, Gemini tile on "big surprises"
  {
    const s = at("but i encourage you"), e = E, R = r(s);
    add({ id: "s4-tease", start: s, end: e, layer: "overlay", camera: { zoom: [1.0, 1.16] }, note: "tease → push-in",
      el: <ShoulderTile logo="logos/gemini-icon.svg" label="Big **surprises**?" side="right" at={R(at("big surprises"))} /> });
  }
  return beats;
};
