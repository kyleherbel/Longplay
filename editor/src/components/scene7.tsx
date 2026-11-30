// Scene 7 components: "My take" verdict board and the subscribe pill.
// (CommunityCard lives in ./scene3 and is reused for the CTA.)
import React from "react";
import { interpolate } from "remotion";
import { Bell, Check, X } from "lucide-react";
import { theme } from "../theme";
import { blurIn, enter, usePop, useSec } from "../lib/anim";
import { Logo, Pill, Rich, Stage, Title, WhiteCard, Glass } from "./primitives";

type Col = { icon: React.ReactNode; title: string; at: number; items?: { text: string; at: number }[] };
/** Verdict: where Gemini fits (accent column) vs where it doesn't (✕ stamped on cue). */
export const MyTake: React.FC<{ title: string; chipAt: number; good: Col; bad: Col; crossAt?: number; caveat?: { text: string; at: number } }> = ({
  title, chipAt, good, bad, crossAt = 999, caveat,
}) => {
  const cp = usePop(chipAt, 14);
  const cv = usePop(caveat?.at ?? 999, 14);
  return (
    <Stage>
      <Title text={title} at={0} top={80} size={84} />
      <div style={{ position: "absolute", top: 205, left: 0, right: 0, display: "flex", justifyContent: "center", ...blurIn(cp, 10) }}>
        <Glass style={{ padding: "12px 28px", borderRadius: 999, display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 600 }}>
          <Logo src="logos/gemini-icon.svg" size={40} /> Gemini 4 Neon is useful for…
        </Glass>
      </div>
      <div style={{ position: "absolute", top: 340, left: 170, right: 170, display: "flex", gap: 60 }}>
        <Column {...good} good />
        <Column {...bad} crossAt={crossAt} />
      </div>
      {caveat && cv > 0 && (
        <div style={{ position: "absolute", bottom: 60, left: 0, right: 0, display: "flex", justifyContent: "center", ...blurIn(cv, 10) }}>
          <Pill text={caveat.text} tone="negative" icon={<X size={24} strokeWidth={3} />} size={36} />
        </div>
      )}
    </Stage>
  );
};
const Column: React.FC<Col & { good?: boolean; crossAt?: number }> = ({ icon, title, at, items = [], good, crossAt = 999 }) => {
  const p = usePop(at, 14);
  const x = usePop(crossAt, 9);
  const dim = good ? 0 : Math.min(1, x);
  if (p <= 0)
    return <div style={{ flex: 1, height: 480, borderRadius: theme.radius, background: theme.slot, border: `1.5px dashed ${theme.slotBorder}` }} />;
  return (
    <div style={{ flex: 1, position: "relative", ...enter(p, 40) }}>
      <WhiteCard ring={good ? "neon" : null} style={{ height: 480, padding: 44, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 26, opacity: 1 - 0.45 * dim, filter: `saturate(${1 - dim})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 96, height: 96, borderRadius: 999, background: theme.emBg, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
          <div style={{ fontSize: 50, fontWeight: 600, letterSpacing: -1.2, lineHeight: 1.05, paddingRight: 40 }}><Rich text={title} on="white" /></div>
        </div>
        {items.map((it, i) => <Item key={i} {...it} />)}
      </WhiteCard>
      {x > 0 && (
        <div style={{ position: "absolute", right: -26, top: -26, width: 110, height: 110, borderRadius: 999, background: theme.negative, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.3 + 0.7 * x}) rotate(${(1 - x) * -30}deg)`, boxShadow: "0 20px 50px rgba(229,72,77,0.4)" }}>
          <X size={66} color="#fff" strokeWidth={3.4} />
        </div>
      )}
      {good && (
        <div style={{ position: "absolute", right: -26, top: -26, width: 110, height: 110, borderRadius: 999, background: theme.positive, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: "0 20px 50px rgba(18,161,80,0.35)" }}>
          <Check size={64} color="#fff" strokeWidth={3.4} />
        </div>
      )}
    </div>
  );
};
const Item: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const p = usePop(at, 14);
  if (p <= 0) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 48, fontWeight: 600, letterSpacing: -0.8, ...blurIn(p, 10) }}>
      <div style={{ width: 16, height: 16, borderRadius: 99, background: theme.text }} />
      <Rich text={text} on="white" />
    </div>
  );
};

/** Subscribe pill with a click: lower-centre, over the presenter. */
export const SubscribePill: React.FC<{ at: number; clickAt: number }> = ({ at, clickAt }) => {
  const t = useSec();
  const p = usePop(at, 11);
  const c = interpolate(t, [clickAt, clickAt + 0.12, clickAt + 0.3], [1, 0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const on = t >= clickAt + 0.1;
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 110, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${(0.5 + 0.5 * p) * c})`, opacity: Math.min(1, p * 2) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "22px 44px 22px 30px", borderRadius: 999, background: on ? "#fff" : theme.emBg, color: on ? theme.ink : theme.emText, fontFamily: theme.sans, fontSize: 52, fontWeight: 600, boxShadow: "0 24px 60px rgba(0,0,0,0.35)", border: "1.5px solid rgba(255,255,255,0.9)" }}>
          <Bell size={44} strokeWidth={2.4} />
          {on ? "Subscribed" : "Subscribe"}
        </div>
      </div>
    </div>
  );
};
