// Showcase: every way Longplay keeps the presenter on screen, one after another.
// Preview:  npm run studio  → "Showcase"     Stills:  npx remotion still src/index.ts Showcase out/s.png --frame=<n>
// Without footage it runs on a stand-in presenter. To see it on a real A-roll:
//   REMOTION_SHOWCASE_AROLL=<project>/aroll_master.mp4 REMOTION_SHOWCASE_FACE=0.49,0.27 npx remotion studio src/index.ts
// (the sample copy below is illustrative — in a real edit every word comes from the transcript)
import React from "react";
import { AppWindow, Car, Copy, Fish, Rocket, Timer } from "lucide-react";
import { Roadmap } from "./components/graphics";
import { Beat, Edit } from "./Edit";
import { theme } from "./theme";
import { PillStack } from "./components/graphics";
import { Logo } from "./components/primitives";
import { ScoreStrip } from "./components/builds";
import { ShoulderBars, ShoulderCard, ShoulderList, ShoulderStack, ShoulderStat, ShoulderSwap, ShoulderTile, ShoulderWindow } from "./components/shoulder";
import { ArrowNote, CaptionSwap, ChatBubbles, FloatingPills, GlanceCard, HudCounter, KeywordPop, LowerThird, MiniScore, Punchline, SectionChip, StepPill, Toast, WordCaption } from "./components/overlays";
import { CardCaption, PanelList, PanelShot, PanelStat, ScreenStage } from "./components/facecam";

const AROLL = process.env.REMOTION_SHOWCASE_AROLL || undefined;
const FACE = (process.env.REMOTION_SHOWCASE_FACE || "0.5,0.3").split(",").map(Number);
const IMG = AROLL ? AROLL.split("/")[0] : ""; // real screenshots only exist next to a real A-roll
const D = 3.6; // seconds per demo
const ICON = { size: 38, strokeWidth: 2.2 };
const BUILDS = [
  { icon: <AppWindow {...ICON} />, label: "Website" }, { icon: <Fish {...ICON} />, label: "3D aquarium" }, { icon: <Rocket {...ICON} />, label: "Animated explainer" },
  { icon: <Copy {...ICON} />, label: "Copy a real website" }, { icon: <Car {...ICON} />, label: "3D racing game" },
];

/** Name tag so a reviewer knows which component they are looking at. */
const Tag: React.FC<{ name: string; how: string; children: React.ReactNode }> = ({ name, how, children }) => (
  <>
    {children}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, display: "flex", justifyContent: "center", fontFamily: theme.sans }}>
      <div style={{ padding: "6px 18px 7px", borderRadius: 999, background: "rgba(10,10,10,0.72)", color: "#fff", fontSize: 22, fontWeight: 600, letterSpacing: 0.2 }}>
        {name} <span style={{ opacity: 0.6, fontWeight: 500 }}>· {how}</span>
      </div>
    </div>
  </>
);

type Demo = Omit<Beat, "id" | "start" | "end"> & { name: string; how?: string; real?: boolean };
const demos: Demo[] = [
  // ---------------------------------------------------------------- beside the shoulder
  { name: "ShoulderTile", layer: "overlay", camera: { zoom: [1, 1.06] }, el: <>
      <ShoulderTile logo="logos/gemini-icon.svg" label="Gemini 4 Neon" side="right" at={0.3} />
      <ShoulderTile logo="logos/claude-icon.svg" label="Claude" side="left" at={1.2} />
    </> },
  { name: "ShoulderSwap", layer: "overlay", el: <ShoulderSwap side="right" items={[
      { logo: "logos/gemini-icon.svg", label: "Gemini", at: 0.3 }, { logo: "logos/claude-icon.svg", label: "Claude", at: 1.3 }, { logo: "logos/chatgpt-icon.svg", label: "ChatGPT", at: 2.3 },
    ]} /> },
  { name: "ShoulderCard", layer: "overlay", real: true, el: <ShoulderCard src={`${IMG}/proof/neon_header.png`} side="right" at={0.3} label="New from Google" /> },
  { name: "ShoulderStack", layer: "overlay", real: true, el: <ShoulderStack side="left" cards={[
      { src: `${IMG}/proof/neon_header.png`, at: 0.3, label: "The launch" }, { src: `${IMG}/s2/aa_article.png`, at: 1.2, label: "The leaderboard" }, { src: `${IMG}/s3/gemini_subs.png`, at: 2.1, label: "The price list" },
    ]} /> },
  { name: "ShoulderWindow", layer: "overlay", el: IMG
      ? <ShoulderWindow side="right" at={0.3} src={`${IMG}/proof/google_blog.png`} url="blog.google/…/gemini-4-neon" label="Google's launch post" highlight={{ x: 0.19, y: 0.2, w: 0.56, h: 0.1, at: 1.5 }} />
      : <ShoulderWindow side="right" at={0.3} footage={{ label: "The page being quoted" }} url="example.com/launch-post" label="The source" /> },
  { name: "ShoulderStat", layer: "overlay", el: <ShoulderStat side="left" at={0.3} label="vs Claude Opus" value={25} suffix="%" sub="cheaper per **1M tokens**" logo="logos/gemini-icon.svg" /> },
  { name: "ShoulderStat (bare) + whip zoom", how: "overlay · camera whip", layer: "overlay", camera: { zoom: 1.28, whip: true }, el: <ShoulderStat bare side="right" at={0.35} label="cheaper than Opus" value={25} suffix="%" x={1530} y={330} /> },
  { name: "ShoulderBars", layer: "overlay", el: <ShoulderBars side="right" at={0.3} title="Cost per task" prefix="$" decimals={2} bars={[
      { label: "Gemini 4 Neon", value: 6.44, tone: "neon", at: 0.9 }, { label: "Claude Opus 5.5", value: 10.04, tone: "claude", at: 1.9 },
    ]} /> },
  { name: "ShoulderList", layer: "overlay", el: <ShoulderList side="left" at={0.3} title="What I'm checking" items={[
      { text: "Looks & works better", at: 0.9 }, { text: "Finished first", at: 1.6 }, { text: "Needed **no** help", at: 2.4, mood: "bad" },
    ]} /> },
  // ---------------------------------------------------------------- pills + captions
  { name: "FloatingPills", layer: "overlay", el: <FloatingPills items={[
      { text: "Website", at: 0.3, icon: <AppWindow size={26} /> }, { text: "3D aquarium", at: 0.8, icon: <Fish size={26} /> }, { text: "Explainer", at: 1.3, icon: <Rocket size={26} /> },
      { text: "Copy a real site", at: 1.8, icon: <Copy size={26} /> }, { text: "Racing game", at: 2.3, icon: <Car size={26} />, dark: true },
    ]} /> },
  { name: "KeywordPop", layer: "overlay", camera: { zoom: 1.14, ease: 0.3 }, el: <>
      <KeywordPop text="Smarter" at={0.4} side="left" />
      <KeywordPop text="Cheaper" at={1.4} side="right" light />
    </> },
  { name: "PillStack (side column)", layer: "overlay", el: <PillStack anchor="left" items={[
      { text: "Outside testing", at: 0.3 }, { text: "Embedded evaluators", at: 1.1 }, { text: "**Speed** limits", at: 1.9 },
    ]} /> },
  { name: "StepPill", layer: "overlay", el: <StepPill steps={[{ text: "Write one prompt", at: 0.3 }, { text: "Give it to **both** models", at: 1.4 }, { text: "Compare the builds", at: 2.5 }]} /> },
  { name: "Punchline", layer: "overlay", camera: { zoom: 1.2, ease: 0.2 }, el: <Punchline text="Same prompt. **Word for word.**" at={0.3} /> },
  { name: "WordCaption", layer: "overlay", el: <WordCaption strong={["switch"]} words={["So", "should", "you", "actually", "switch", "back?"].map((text, i) => ({ text, at: 0.3 + i * 0.3 }))} /> },
  { name: "WordCaption (ghost, unboxed)", layer: "overlay", el: <WordCaption ghost boxed={false} size={96} strong={["everything"]} words={["A", "score", "isn't", "everything"].map((text, i) => ({ text, at: 0.4 + i * 0.35 }))} /> },
  { name: "CaptionSwap", layer: "overlay", el: <CaptionSwap lines={[{ text: "Not ~~benchmarks~~ or ~~hype~~", at: 0.9, strikeAt: 1.5 }, { text: "What it **actually builds**", at: 2.6 }]} /> },
  { name: "LowerThird", layer: "overlay", el: <LowerThird name="Presenter Name" role="What they do, in one line" at={0.3} /> },
  // ---------------------------------------------------------------- HUD + notifications
  { name: "SectionChip + MiniScore", layer: "overlay", el: <>
      <SectionChip index={3} total={5} label="The 5 builds" at={0.3} />
      <MiniScore results={["claude", "tie", null, null, null]} stamp={{ index: 2, result: "neon", at: 1.6 }} at={0.6} />
    </> },
  { name: "HudCounter", layer: "overlay", el: <HudCounter label="Build time" icon={<Timer size={40} />} value={4.5} decimals={1} suffix=" min" total="10 min" sub="Finished first" at={0.3} /> },
  { name: "Toast", layer: "overlay", el: <Toast app="Google" logo="logos/google-g.svg" title="Gemini 4 Neon is **here**" body="Rolling out to paid plans today" at={0.3} /> },
  { name: "ChatBubbles", layer: "overlay", el: <ChatBubbles side="left" items={[{ text: "I pay for Claude. Should I switch?", at: 0.3 }, { text: "Depends on what you build.", at: 1.6, me: true }]} /> },
  { name: "ArrowNote", layer: "overlay", el: <>
      <ShoulderTile logo="logos/gemini-icon.svg" label="Neon" side="right" at={0.2} size={190} />
      <ArrowNote text="the new one" at={1.0} from={{ x: 1500, y: 720 }} to={{ x: 1500, y: 500 }} bend={0.35} />
    </> },
  { name: "GlanceCard", how: "overlay on a blurred presenter", layer: "overlay", el: <GlanceCard kicker="Price per 1M tokens" width={1000}>
      {[["logos/gemini-icon.svg", "Gemini 4 Neon", "$3 in · $15 out"], ["logos/claude-icon.svg", "Claude Opus 5.5", "$4 in · $20 out"]].map(([logo, n, v], i) => (
        <div key={n} style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 48, fontWeight: 600, letterSpacing: -1, padding: "18px 0", borderTop: i ? `1.5px solid ${theme.glassBorder}` : undefined }}>
          <Logo src={logo} size={54} />
          <span style={{ flex: 1 }}>{n}</span><span style={{ fontVariantNumeric: "tabular-nums" }}>{v}</span>
        </div>
      ))}
    </GlanceCard> },
  // ---------------------------------------------------------------- face-cam layouts
  { name: "PanelList", how: 'layer "pip" · cam "pip-right"', layer: "pip", cam: "pip-right", el: <PanelList cam="pip-right" title="In this **video**" items={[
      { text: "What Google released", at: 0.5 }, { text: "Neon vs Claude: 5 builds", at: 1.3 }, { text: "Should you switch?", at: 2.1, locked: true, tag: "AT THE END" },
    ]} /> },
  { name: "PanelStat", how: 'layer "pip" · cam "split-left"', layer: "pip", cam: "split-left", el: <PanelStat cam="split-left" label="Long documents (GraphWalks)" value={95.2} decimals={1} suffix="%" sub="Google's own grading" at={0.5}
      bars={[{ label: "Gemini 4 Neon", value: 95.2, display: "95.2%", tone: "neon", at: 0.9 }, { label: "Claude Opus 5.5", value: 66.8, display: "66.8%", tone: "claude", at: 1.9 }]} max={100} /> },
  { name: "PanelShot", how: 'layer "pip" · cam "split-right"', layer: "pip", cam: "split-right", el: IMG
      ? <PanelShot cam="split-right" dur={D} src={`${IMG}/proof/google_blog.png`} url="blog.google/…/introducing-gemini-4-neon" title="Straight from the **launch post**" pan={[2, 16]} caption={{ text: "Released **November 18**", at: 1.6 }} />
      : <PanelShot cam="split-right" dur={D} footage={{ label: "The real page" }} url="example.com/launch-post" title="Straight from the **source**" caption={{ text: "The line being **quoted**", at: 1.6 }} /> },
  { name: "PanelList (half)", how: 'layer "pip" · cam "half-left"', layer: "pip", cam: "half-left", el: <PanelList cam="half-left" kicker="The rules" title="Keeping it **fair**" numbered={false} items={[
      { text: "Same prompt, **word for word**", at: 0.9, mood: "good" }, { text: "Both on the **$20** plan", at: 1.6, mood: "good" }, { text: "**One** try per build", at: 2.3, mood: "good" },
    ]} /> },
  { name: "CardCaption", how: 'layer "pip" · cam "card"', layer: "pip", cam: "card", el: <CardCaption kicker="My take" text="On paper it's **smarter** and **cheaper**" at={0.6} /> },
  { name: "Presenter (the face cam tumbles into the corner next)", how: "plain", layer: "overlay", el: <></> },
  { name: "ScreenStage", how: 'layer "full" · cam "bubble-br"', layer: "full", cam: "bubble-br", el: <ScreenStage dur={D} tone="neon" footage={{ label: "Neon's website" }} url="localhost:3000" label="Neon's build"
      highlights={[{ x: 0.06, y: 0.16, w: 0.5, h: 0.3, at: 1.0 }, { x: 0.5, y: 0.52, w: 0.44, h: 0.34, at: 2.2 }]} pills={[{ text: "Sky scroll animation", at: 1.0, mood: "good" }, { text: "Too much text", at: 2.2, mood: "bad" }]} /> },
  { name: "Any full graphic", how: 'layer "full" · cam "bubble-bl"', layer: "full", cam: "bubble-bl", el: <ScoreStrip builds={BUILDS} results={["claude", "tie", null, null, null]} stamp={{ index: 2, result: "neon", at: 1.2 }} /> },
  { name: "Any full graphic", how: 'layer "full" · cam "tile-tr"', layer: "full", cam: "tile-tr", el: <ScreenStage dur={D} tone="claude" footage={{ label: "Claude's website" }} url="localhost:3001" label="Claude's build" pillSide="left"
      pills={[{ text: "Clean layout", at: 0.9, mood: "good" }, { text: "Finished first", at: 1.9, mood: "good" }]} /> },
  { name: "Presenter (the next graphic rises as a slab)", how: "plain", layer: "overlay", el: <></> },
  { name: "Section anchor", how: 'layer "full" · enter "rise" · exit "drop"', layer: "full", enter: "rise", exit: "drop", el: <Roadmap title="Gemini 4 Neon vs Claude" steps={["What Google released", "The numbers", "Price & test rules", "The 5 builds", "Should you switch?"]} active={1} note="what the scores say" at={-1} /> },
];

const list = demos.filter((d) => !d.real || IMG);
export const SHOWCASE_BEATS: Beat[] = list.map(({ name, how, real, el, ...b }, i) => ({
  ...b, id: `demo-${i}`, start: i * D, end: (i + 1) * D, note: name,
  el: <Tag name={name} how={how ?? `layer "${b.layer}"`}>{el}</Tag>,
}));
export const SHOWCASE_DURATION = list.length * D;
export const SHOWCASE_INDEX = list.map((d, i) => ({ name: d.name, frame: Math.round((i * D + D - 0.5) * 30) }));

export const Showcase: React.FC = () => <Edit beats={SHOWCASE_BEATS} aroll={AROLL} joints={[]} face={{ x: FACE[0], y: FACE[1] }} />;
