// Scene 4 components (Build 1: website). Built only on shared primitives; no shared files edited.
import React from "react";
import { interpolate } from "remotion";
import { Flag, MessageCircle, Minus, Plus, Users } from "lucide-react";
import { theme, tones, Tone } from "../theme";
import { blurIn, enter, usePop, useRamp, useSec } from "../lib/anim";
import { Em, Glass, Logo, ModelChip, Rich, Stage, Title, WhiteCard } from "./primitives";
import { FootageSlot, Footage } from "./builds";

/* ------------------------------------------------------------------ PromptMarked */
/** The full real prompt on a card; spoken requirements get a yellow marker sweep
 *  (left→right) the moment they're said, with a small tag in the margin. */
export const PromptMarked: React.FC<{
  title: string; prompt: string;
  marks: { phrase: string; at: number; tag?: string }[];
  at?: number;
}> = ({ title, prompt, marks, at = 0 }) => {
  const dimK = useRamp(at, 0.6);
  // split the prompt into plain / marked segments (phrases must occur in order)
  type Seg = { text: string; mark?: number };
  const segs: Seg[] = [];
  let rest = prompt;
  marks.forEach((m, i) => {
    const k = rest.indexOf(m.phrase);
    if (k < 0) return;
    if (k > 0) segs.push({ text: rest.slice(0, k) });
    segs.push({ text: m.phrase, mark: i });
    rest = rest.slice(k + m.phrase.length);
  });
  if (rest) segs.push({ text: rest });
  return (
    <Stage>
      <Title text={title} at={-1} top={90} size={76} />
      <div style={{ position: "absolute", left: 260, right: 260, top: 250 }}>
        <WhiteCard style={{ padding: "34px 40px 30px", borderRadius: 34 }}>
          <div style={{ fontSize: 36, fontWeight: 500, lineHeight: 1.45, color: theme.ink, whiteSpace: "pre-wrap" }}>
            {segs.map((s, i) => (s.mark === undefined ? <span key={i} style={{ color: `rgba(10,10,10,${1 - 0.5 * dimK})` }}>{s.text}</span> : <Marked key={i} text={s.text} at={marks[s.mark].at} dimK={dimK} />))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 26 }}>
            <ModelChip tone="neon" size={24} /><ModelChip tone="claude" size={24} />
            <div style={{ fontSize: 26, fontWeight: 500, color: theme.textSoft, marginLeft: 8 }}>same prompt, word for word</div>
          </div>
        </WhiteCard>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, display: "flex", justifyContent: "center", gap: 18 }}>
        {marks.filter((m) => m.tag).map((m, i) => <TagChip key={i} text={m.tag!} at={m.at + 0.15} />)}
      </div>
    </Stage>
  );
};
const Marked: React.FC<{ text: string; at: number; dimK: number }> = ({ text, at, dimK }) => {
  const k = useRamp(at, 0.5);
  return (
    <span style={{
      color: k > 0 ? theme.ink : `rgba(10,10,10,${1 - 0.5 * dimK})`,
      backgroundImage: "linear-gradient(rgba(255,214,10,0.55), rgba(255,214,10,0.55))", backgroundRepeat: "no-repeat",
      backgroundSize: `${k * 100}% 100%`, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", borderRadius: 6,
    }}>{text}</span>
  );
};
const TagChip: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const p = usePop(at, 14);
  if (p <= 0) return null;
  return (
    <div style={{ ...blurIn(p, 12), padding: "12px 26px", borderRadius: 999, background: "#fff", border: `1.5px solid ${theme.glassBorder}`, boxShadow: theme.shadow, fontSize: 32, fontWeight: 600, color: theme.ink, whiteSpace: "nowrap" }}>
      <Rich text={text} on="white" />
    </div>
  );
};

/* ------------------------------------------------------------------ FollowUpChat */
/** One model's chat: the prompt went in, version 1 stopped early, the (real, only allowed)
 *  follow-up message goes in, version 2 lands. Status lines only, never fake output. */
export const FollowUpChat: React.FC<{
  tone: Tone; title: string; promptPreview: string; followUp: string;
  v1: { text: string; at: number }; follow: { at: number }; v2: { text: string; at: number };
  at?: number;
}> = ({ tone, title, promptPreview, followUp, v1, follow, v2, at = 0 }) => {
  const p = usePop(at, 16);
  return (
    <Stage>
      <Title text={title} at={at} top={70} size={74} />
      <div style={{ position: "absolute", left: 360, right: 360, top: 200, ...enter(p, 30) }}>
        <Glass style={{ borderRadius: 32, overflow: "hidden", background: "#fff" }}>
          <div style={{ height: 70, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", borderBottom: `1px solid ${theme.glassBorder}`, background: "#FAFAF9" }}>
            <ModelChip tone={tone} size={26} />
          </div>
          <div style={{ padding: "30px 34px 34px", display: "flex", flexDirection: "column", gap: 22 }}>
            <Bubble side="user" at={at + 0.1}><span style={{ color: theme.textSoft }}>{promptPreview}</span></Bubble>
            <Bubble side="model" tone={tone} at={v1.at} bad><Rich text={v1.text} on="white" /></Bubble>
            <Bubble side="user" at={follow.at} strong><MessageCircle size={30} style={{ flexShrink: 0 }} /><span>“{followUp}”</span></Bubble>
            <Bubble side="model" tone={tone} at={v2.at}><Rich text={v2.text} on="white" /></Bubble>
          </div>
        </Glass>
      </div>
    </Stage>
  );
};
const Bubble: React.FC<{ side: "user" | "model"; at: number; tone?: Tone; bad?: boolean; strong?: boolean; children: React.ReactNode }> = ({ side, at, tone, bad, strong, children }) => {
  const p = usePop(at, 15);
  const user = side === "user";
  return (
    <div style={{ display: "flex", justifyContent: user ? "flex-end" : "flex-start", minHeight: 76, opacity: p <= 0 ? 0 : 1 }}>
      <div style={{
        ...blurIn(p, 14), maxWidth: 1000, display: "flex", alignItems: "center", gap: 14, padding: "18px 28px", borderRadius: 26,
        background: strong ? theme.emBg : user ? "#F1F1EF" : "#fff", color: strong ? theme.emText : theme.ink,
        border: user ? "none" : `1.5px solid ${bad ? theme.negative : theme.glassBorder}`, boxShadow: user ? "none" : "0 10px 26px rgba(10,10,10,0.06)",
        fontSize: 32, fontWeight: strong ? 600 : 500, lineHeight: 1.3,
      }}>
        {!user && tone && <Logo tone={tone} size={36} />}
        {!user && <div style={{ width: 14, height: 14, borderRadius: 99, background: bad ? theme.negative : theme.positive, flexShrink: 0 }} />}
        {children}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ FocusShot */
/** Single-side full-frame view of ONE build for a detail moment (e.g. the trip planner):
 *  big footage slot with slow push-in, observations stacking on the right. */
export const FocusShot: React.FC<{
  tone: Tone; footage: Footage; heading: string; dur: number;
  notes: { text: string; at: number; mood?: "good" | "bad" | "neutral" }[];
  stepper?: { label: string; from: number; to: number; at: number };
  at?: number;
}> = ({ tone, footage, heading, dur, notes, stepper, at = 0 }) => {
  const t = useSec();
  const p = usePop(at, 16);
  const push = interpolate(t, [0, dur], [1, 1.05], { extrapolateRight: "clamp" });
  const W = 1120, H = 630;
  return (
    <Stage light="left">
      <div style={{ position: "absolute", left: 80, top: 150, width: W, ...enter(p, 30) }}>
        <WhiteCard ring={tone} style={{ overflow: "hidden", padding: 0 }}>
          <div style={{ height: 70, display: "flex", alignItems: "center", gap: 16, padding: "0 22px", borderBottom: `1px solid ${theme.glassBorder}`, background: "#FBFBFA" }}>
            <ModelChip tone={tone} size={26} />
          </div>
          <div style={{ width: W, height: H, overflow: "hidden" }}>
            <div style={{ transform: `scale(${push})`, transformOrigin: "50% 70%" }}><FootageSlot tone={tone} footage={footage} w={W} h={H} /></div>
          </div>
        </WhiteCard>
      </div>
      <div style={{ position: "absolute", left: 1260, right: 70, top: 150, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ fontSize: 64, fontWeight: 600, letterSpacing: -1.6, lineHeight: 1.08, marginBottom: 10, ...blurIn(usePop(at + 0.15), 10) }}><Rich text={heading} /></div>
        {stepper && <Stepper {...stepper} />}
        {notes.map((n, i) => <Note key={i} {...n} />)}
      </div>
    </Stage>
  );
};
const Note: React.FC<{ text: string; at: number; mood?: "good" | "bad" | "neutral" }> = ({ text, at, mood = "neutral" }) => {
  const p = usePop(at, 15);
  if (p <= 0) return null;
  const dot = mood === "good" ? theme.positive : mood === "bad" ? theme.negative : theme.text;
  return (
    <div style={{ ...blurIn(p, 12), display: "flex", alignItems: "center", gap: 16, padding: "18px 26px", borderRadius: 24, background: "#fff", border: `1.5px solid ${theme.glassBorder}`, boxShadow: "0 12px 30px rgba(10,10,10,0.07)", fontSize: 34, fontWeight: 600, lineHeight: 1.2 }}>
      <div style={{ width: 16, height: 16, borderRadius: 99, background: dot, flexShrink: 0 }} />
      <span><Rich text={text} on="white" /></span>
    </div>
  );
};
/** "People 2 → 4": the value he says he changes, ticking up one step at a time. */
const Stepper: React.FC<{ label: string; from: number; to: number; at: number }> = ({ label, from, to, at }) => {
  const t = useSec();
  const p = usePop(at - 0.4, 15);
  const steps = to - from;
  const v = Math.min(to, from + Math.max(0, Math.floor((t - at) / 0.35) + 1) * (t >= at ? 1 : 0));
  const bump = (() => { const local = (t - at) % 0.35; return t >= at && t < at + steps * 0.35 ? interpolate(local, [0, 0.12, 0.35], [1.18, 1.05, 1]) : 1; })();
  if (p <= 0) return <div style={{ height: 98 }} />;
  const btn = (icon: React.ReactNode, on: boolean) => (
    <div style={{ width: 62, height: 62, borderRadius: 99, background: on ? theme.emBg : "#F1F1EF", color: on ? "#fff" : theme.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
  );
  return (
    <div style={{ ...blurIn(p, 12), display: "flex", alignItems: "center", gap: 18, padding: "16px 22px", borderRadius: 24, background: "#fff", border: `1.5px solid ${theme.glassBorder}`, boxShadow: theme.shadow }}>
      <Users size={36} />
      <div style={{ fontSize: 34, fontWeight: 600, flex: 1 }}>{label}</div>
      {btn(<Minus size={30} />, false)}
      <div style={{ fontSize: 52, fontWeight: 700, width: 54, textAlign: "center", transform: `scale(${bump})`, fontVariantNumeric: "tabular-nums" }}>{v}</div>
      {btn(<Plus size={30} />, t >= at && t < at + steps * 0.35 + 0.2)}
    </div>
  );
};

/* ------------------------------------------------------------------ FinishRace */
/** Who finished first — qualitative lanes, no time axis (the creator gives no minutes).
 *  Each lane grows; the winner hits the flag first; the loser's lane runs on and gets
 *  a dashed "+ follow-ups" tail. */
export const FinishRace: React.FC<{
  title: string;
  lanes: { tone: Tone; growAt: number; growDur: number; len: number; finish?: { text: string; at: number }; tail?: { text: string; at: number; len: number } }[];
  notes: { text: string; at: number; lane: number; mood?: "good" | "bad" | "neutral" }[];
  at?: number;
}> = ({ title, lanes, notes, at = 0 }) => {
  const t = useSec();
  const TRACK = 1180;
  return (
    <Stage>
      <Title text={title} at={at} top={90} size={80} />
      <div style={{ position: "absolute", left: 130, right: 130, top: 300, display: "flex", flexDirection: "column", gap: 70 }}>
        {lanes.map((ln, i) => {
          const g = interpolate(t, [ln.growAt, ln.growAt + ln.growDur], [0, ln.len], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const tail = ln.tail ? interpolate(t, [ln.tail.at, ln.tail.at + 1.2], [0, ln.tail.len], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
          const done = g >= ln.len - 0.001;
          const lanePop = usePop(at + 0.15 + i * 0.15, 15);
          const fp = usePop(ln.finish?.at ?? 999, 10);
          return (
            <div key={i} style={{ ...enter(lanePop, 20) }}>
              <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
                <div style={{ width: 360 }}><ModelChip tone={ln.tone} size={34} /></div>
                <div style={{ position: "relative", width: TRACK, height: 64, borderRadius: 99, background: "rgba(10,10,10,0.05)", border: `1.5px dashed ${theme.slotBorder}` }}>
                  <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: TRACK * g, borderRadius: 99, background: tones[ln.tone].color, boxShadow: `0 10px 30px ${tones[ln.tone].soft}` }} />
                  {tail > 0 && <div style={{ position: "absolute", left: TRACK * ln.len - 10, top: 8, bottom: 8, width: TRACK * tail + 10, borderRadius: 99, backgroundImage: `repeating-linear-gradient(90deg, ${tones[ln.tone].color} 0 18px, transparent 18px 30px)`, opacity: 0.55 }} />}
                  {ln.finish && fp > 0 && (
                    <div style={{ position: "absolute", left: TRACK * ln.len + 20, top: -2, display: "flex", alignItems: "center", gap: 12, transform: `scale(${0.4 + 0.6 * fp})`, transformOrigin: "left center", opacity: Math.min(1, fp * 2) }}>
                      <div style={{ width: 68, height: 68, borderRadius: 99, background: theme.emBg, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><Flag size={34} /></div>
                      <div style={{ fontSize: 36, fontWeight: 700, whiteSpace: "nowrap" }}><Em>{ln.finish.text}</Em></div>
                    </div>
                  )}
                  {!done && g > 0 && <div style={{ position: "absolute", left: TRACK * g - 12, top: 20, width: 24, height: 24, borderRadius: 99, background: "#fff", boxShadow: "0 0 0 6px rgba(255,255,255,0.5)" }} />}
                  {ln.tail && tail > 0 && <div style={{ position: "absolute", left: TRACK * (ln.len + tail) + 18, top: 8, fontSize: 32, fontWeight: 600, whiteSpace: "nowrap", ...blurIn(Math.min(1, tail / ln.tail.len), 6) }}>{ln.tail.text}</div>}
                </div>
              </div>
              <div style={{ marginLeft: 390, marginTop: 22, display: "flex", gap: 16, minHeight: 64 }}>
                {notes.filter((n) => n.lane === i).map((n, k) => <Note key={k} {...n} />)}
              </div>
            </div>
          );
        })}
      </div>
    </Stage>
  );
};
