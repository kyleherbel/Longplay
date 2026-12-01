import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Lock, Check } from "lucide-react";
import { theme, tones, Tone } from "../theme";
import { blurIn, enter, useCount, usePop, useRamp, useSec } from "../lib/anim";
import { Glass, Kicker, ModelChip, Pill, Rich, Scribble, Slot, Stage, Title, Window, WhiteCard } from "./primitives";

// All `at` / cue values are SECONDS relative to the start of the beat.
// Look: cobalt stage + frosted glass for numbers/labels + white cards for content.

/* ------------------------------------------------------------------ TitleReveal */
export const TitleReveal: React.FC<{
  label?: { text: string; at: number };
  headline: { text: string; at: number };
  lines?: { text: string; at: number; tone?: Tone; icon?: React.ReactNode }[];
}> = ({ label, headline, lines = [] }) => {
  const words = headline.text.split(" ");
  const t = useSec();
  const lp = usePop(label?.at ?? 999);
  return (
    <Stage light="center">
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 40 }}>
        {label && (
          <Glass style={{ padding: "14px 30px", borderRadius: 999, fontSize: 32, fontWeight: 500, ...blurIn(lp, 10) }}>{label.text}</Glass>
        )}
        <div style={{ fontSize: 200, fontWeight: 600, letterSpacing: -7, lineHeight: 1 }}>
          {words.map((w, i) => {
            const p = interpolate(t, [headline.at + i * 0.12, headline.at + i * 0.12 + 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const last = i === words.length - 1;
            return (
              <span key={i} style={{ display: "inline-block", marginRight: last ? 0 : 44, color: theme.text, ...blurIn(p, 20) }}>{w}</span>
            );
          })}
        </div>
        {lines.map((l, i) => <LineIn key={i} {...l} />)}
      </AbsoluteFill>
    </Stage>
  );
};
const LineIn: React.FC<{ text: string; at: number; tone?: Tone; icon?: React.ReactNode }> = ({ text, at, tone = "accent", icon }) => {
  const p = usePop(at);
  return <div style={blurIn(p)}><Pill text={text} tone={tone} icon={icon} size={40} /></div>;
};

/* ------------------------------------------------------------------ RankCard */
/** Ranked rows; at `swapAt` the rows animate into their final order. No invented scores. */
export const RankCard: React.FC<{
  kicker: string; title: string;
  rows: { label: string; tone: Tone; note?: string }[];
  startOrder: number[]; swapAt: number; at?: number;
}> = ({ kicker, title, rows, startOrder, swapAt, at = 0 }) => {
  const swap = usePop(swapAt, 16);
  const rowH = 210;
  const p0 = usePop(at + 0.2);
  const p1 = usePop(at + 0.35);
  const pops = [p0, p1];
  return (
    <Stage>
      <Kicker text={kicker} at={at} top={90} />
      <Title text={title} at={at + 0.1} top={175} size={84} />
      <div style={{ position: "absolute", left: 330, right: 330, top: 400, height: rowH * rows.length }}>
        {rows.map((r, i) => {
          const from = startOrder.indexOf(i);
          const y = interpolate(swap, [0, 1], [from, i]) * rowH;
          const top = i === 0 && swap > 0.5;
          return (
            <WhiteCard key={r.label} ring={top ? r.tone : null} style={{
              position: "absolute", left: 0, right: 0, top: y, height: rowH - 34, display: "flex", alignItems: "center",
              padding: "0 44px", gap: 32, opacity: pops[i] ?? 1, transform: `scale(${1 + (i === 0 ? swap : 0) * 0.03})`, zIndex: i === 0 ? 2 : 1,
            }}>
              <div style={{ fontSize: 72, fontWeight: 600, color: theme.inkSoft, width: 120, fontVariantNumeric: "tabular-nums" }}>
                #{Math.round(interpolate(swap, [0, 1], [from + 1, i + 1]))}
              </div>
              <div style={{ width: 26, height: 26, borderRadius: 99, background: tones[r.tone].color, boxShadow: `0 0 0 7px ${tones[r.tone].soft}` }} />
              <div style={{ fontSize: 68, fontWeight: 600, flex: 1, letterSpacing: -1.5 }}>{r.label}</div>
              {r.note && <div style={{ fontSize: 30, fontWeight: 500, color: theme.inkSoft }}>{r.note}</div>}
            </WhiteCard>
          );
        })}
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ StatCard (overlay on footage) */
export const StatCard: React.FC<{
  label: string; value: number; prefix?: string; suffix?: string; decimals?: number;
  sub: string; at?: number; corner?: "bottom-left" | "bottom-right"; tone?: Tone; text?: string;
}> = ({ label, value, prefix = "", suffix = "", decimals = 0, sub, at = 0.1, corner = "bottom-right", tone = "accent", text }) => {
  const p = usePop(at, 16);
  const v = useCount(at + 0.15, value, 0.8);
  const bar = useRamp(at + 0.25, 0.8);
  const side = corner === "bottom-right" ? { right: 70 } : { left: 70 };
  return (
    <div style={{ position: "absolute", bottom: 80, ...side, ...enter(p, 30), fontFamily: theme.sans }}>
      <Glass style={{ padding: "30px 38px", minWidth: 500, background: "linear-gradient(140deg, rgba(255,255,255,0.82), rgba(255,255,255,0.62))", color: theme.ink }}>
        <div style={{ fontSize: 26, fontWeight: 600, color: theme.inkSoft }}>{label}</div>
        <div style={{ fontSize: 118, fontWeight: 600, letterSpacing: -4, color: tones[tone].color, lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>
          {text ?? `${prefix}${v.toFixed(decimals)}${suffix}`}
        </div>
        <div style={{ height: 8, borderRadius: 99, background: "rgba(13,27,61,0.10)", margin: "12px 0 16px", overflow: "hidden" }}>
          <div style={{ width: `${bar * 100}%`, height: "100%", borderRadius: 99, background: tones[tone].color }} />
        </div>
        <div style={{ fontSize: 32, fontWeight: 500, color: theme.inkSoft, maxWidth: 540 }}>{sub}</div>
      </Glass>
    </div>
  );
};

/* ------------------------------------------------------------------ BigCaption (overlay) */
/** Takeaway / question: frosted white pill near the bottom, words blur in. **word** = blue. */
export const BigCaption: React.FC<{ text: string; at?: number; perWord?: number; kicker?: string }> = ({ text, at = 0.05, perWord = 0.09 }) => {
  const t = useSec();
  const tokens = text.split(" ");
  const box = usePop(at - 0.05, 18);
  let acc = false;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 90, fontFamily: theme.sans }}>
      <div style={{ padding: "22px 52px", borderRadius: 999, background: "rgba(255,255,255,0.9)", backdropFilter: theme.glassBlur, boxShadow: "0 20px 50px rgba(8,30,110,0.3)", fontSize: 72, fontWeight: 600, letterSpacing: -2, color: theme.ink, transform: `scale(${0.94 + 0.06 * box})`, opacity: Math.min(1, box * 1.5) }}>
        {tokens.map((tok, i) => {
          if (tok.startsWith("**")) acc = true;
          const isAcc = acc;
          if (tok.endsWith("**")) acc = false;
          const p = interpolate(t, [at + i * perWord, at + i * perWord + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <span key={i} style={{ display: "inline-block", marginRight: i < tokens.length - 1 ? 20 : 0, ...(isAcc ? { background: theme.emBg, color: theme.emText, padding: "0 14px 4px", borderRadius: 14 } : {}), ...blurIn(p, 6) }}>
              {tok.replace(/\*\*/g, "")}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ PillStack (overlay) */
/** Pills appended one per phrase. `anchor` moves the stack so runs of pills don't all sit in
 *  the same place: a row along the bottom (centre / left / right), a row along the top, or a
 *  column beside the head ("left" / "right"). */
export type PillAnchor = "bottom" | "bottom-left" | "bottom-right" | "top" | "left" | "right";
export const PillStack: React.FC<{ items: { text: string; at: number; tone?: Tone; icon?: React.ReactNode }[]; anchor?: PillAnchor; size?: number }> = ({ items, anchor = "bottom", size = 40 }) => {
  const column = anchor === "left" || anchor === "right";
  const justify = anchor === "top" ? "flex-start" : column ? "center" : "flex-end";
  const align = anchor === "bottom" || anchor === "top" ? "center" : anchor.endsWith("left") ? "flex-start" : "flex-end";
  return (
    <AbsoluteFill style={{ justifyContent: justify, alignItems: align, padding: column ? "0 90px 280px" : anchor === "top" ? "76px 80px 0" : "0 80px 90px", fontFamily: theme.sans }}>
      <div style={{ display: "flex", flexDirection: column ? "column" : "row", gap: 18, flexWrap: column ? "nowrap" : "wrap", justifyContent: align, alignItems: align, maxWidth: column ? 620 : undefined }}>
        {items.map((it, i) => <PillIn key={i} {...it} size={size} from={anchor === "left" ? "left" : anchor === "right" ? "right" : "below"} />)}
      </div>
    </AbsoluteFill>
  );
};
const PillIn: React.FC<{ text: string; at: number; tone?: Tone; icon?: React.ReactNode; size: number; from: "left" | "right" | "below" }> = ({ text, at, tone, icon, size, from }) => {
  const p = usePop(at, 15);
  if (p <= 0) return null;
  const slide = from === "below" ? {} : { transform: `translateX(${(1 - p) * (from === "left" ? -40 : 40)}px)` };
  return <div style={{ ...blurIn(p, 12), ...slide }}><Pill text={text} tone={tone} icon={icon} size={size} /></div>;
};

/* ------------------------------------------------------------------ AgendaPanel (pip layer) */
export const AgendaPanel: React.FC<{ title: string; items: { text: string; at: number; locked?: boolean }[]; at?: number }> = ({ title, items, at = 0.15 }) => {
  const p = usePop(at);
  return (
    <div style={{ position: "absolute", left: 1010, top: 210, width: 820, fontFamily: theme.sans, color: theme.text }}>
      <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: -1, marginBottom: 30, ...blurIn(p) }}>{title}</div>
      {items.map((it, i) => <AgendaRow key={i} n={i + 1} {...it} />)}
    </div>
  );
};
const AgendaRow: React.FC<{ n: number; text: string; at: number; locked?: boolean }> = ({ n, text, at, locked }) => {
  const p = usePop(at);
  if (p <= 0) return <Slot label={`0${n}`} style={{ height: 120, marginBottom: 22, padding: "36px 30px", fontSize: 34, boxSizing: "border-box" }} />;
  const Body = locked ? Glass : WhiteCard;
  return (
    <Body style={{ display: "flex", alignItems: "center", gap: 26, padding: "30px 32px", marginBottom: 22, height: 120, boxSizing: "border-box", ...blurIn(p, 10) }}>
      <div style={{ fontSize: 34, fontWeight: 600, color: theme.textSoft, width: 50 }}>0{n}</div>
      <div style={{ fontSize: 42, fontWeight: 600, flex: 1, letterSpacing: -0.5, filter: locked ? "blur(10px)" : undefined, color: theme.ink }}>{text}</div>
      {locked && <Lock size={38} color={theme.text} />}
    </Body>
  );
};

/* ------------------------------------------------------------------ TileRow (the 5 builds) */
export const TileRow: React.FC<{
  title: string; chipsAt?: number; tiles: { icon: React.ReactNode; label: string; at: number }[]; at?: number;
}> = ({ title, chipsAt, tiles, at = 0 }) => {
  const c = usePop(chipsAt ?? 999);
  return (
    <Stage>
      <Title text={title} at={at} top={115} size={88} />
      {chipsAt !== undefined && (
        <div style={{ position: "absolute", top: 255, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 28, alignItems: "center", ...blurIn(c, 10) }}>
          <ModelChip tone="neon" size={32} /><div style={{ fontSize: 34, fontWeight: 500, color: theme.textSoft }}>vs</div><ModelChip tone="claude" size={32} />
        </div>
      )}
      <div style={{ position: "absolute", top: 420, left: 100, right: 100, display: "flex", gap: 30 }}>
        {tiles.map((t, i) => <BuildTile key={i} n={i + 1} {...t} />)}
      </div>
    </Stage>
  );
};
const BuildTile: React.FC<{ n: number; icon: React.ReactNode; label: string; at: number }> = ({ n, icon, label, at }) => {
  const p = usePop(at, 13);
  if (p <= 0) return <Slot label={`0${n}`} style={{ flex: 1, height: 430, boxSizing: "border-box" }} />;
  return (
    <WhiteCard style={{ flex: 1, height: 430, padding: 30, display: "flex", flexDirection: "column", justifyContent: "space-between", boxSizing: "border-box", ...enter(p, 40) }}>
      <div style={{ fontSize: 30, fontWeight: 600, color: theme.inkSoft }}>0{n}</div>
      <div style={{ width: 120, height: 120, borderRadius: 999, background: theme.accentInk, display: "flex", alignItems: "center", justifyContent: "center", color: "white", boxShadow: "0 12px 30px rgba(37,99,235,0.35)" }}>{icon}</div>
      <div style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.12, letterSpacing: -0.8 }}>{label}</div>
    </WhiteCard>
  );
};

/* ------------------------------------------------------------------ Checklist */
export const Checklist: React.FC<{ title: string; rows: { icon: React.ReactNode; text: string; at: number }[]; at?: number }> = ({ title, rows, at = 0 }) => (
  <Stage light="left">
    <Title text={title} at={at} top={110} size={88} />
    <div style={{ position: "absolute", top: 300, left: 340, right: 340, display: "flex", flexDirection: "column", gap: 30 }}>
      {rows.map((r, i) => <CheckRow key={i} n={i + 1} {...r} />)}
    </div>
  </Stage>
);
const CheckRow: React.FC<{ n: number; icon: React.ReactNode; text: string; at: number }> = ({ n, icon, text, at }) => {
  const p = usePop(at, 14);
  if (p <= 0) return <Slot label={`0${n}`} style={{ height: 170, boxSizing: "border-box", padding: "60px 44px", fontSize: 34 }} />;
  return (
    <WhiteCard style={{ display: "flex", alignItems: "center", gap: 36, padding: "0 44px", height: 170, ...blurIn(p, 10) }}>
      <div style={{ width: 100, height: 100, borderRadius: 999, background: theme.accentInk, display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>{icon}</div>
      <div style={{ fontSize: 56, fontWeight: 600, letterSpacing: -1.2 }}><Rich text={text} on="white" /></div>
    </WhiteCard>
  );
};

/* ------------------------------------------------------------------ Roadmap (recurring anchor) */
export const Roadmap: React.FC<{ title: string; steps: string[]; active: number; note?: string; at?: number }> = ({ title, steps, active, note, at = 0 }) => {
  const p = usePop(at, 16);
  const lift = usePop(at + 0.3, 14);
  return (
    <Stage>
      <div style={{ position: "absolute", left: 150, right: 150, top: 250, ...enter(p, 30) }}>
        <Window title={title}>
          <div style={{ display: "flex", gap: 22, padding: "56px 44px 64px" }}>
            {steps.map((s, i) => {
              const isActive = i === active;
              const past = i < active;
              const style: React.CSSProperties = { flex: 1, height: 300, padding: 28, display: "flex", flexDirection: "column", justifyContent: "space-between", boxSizing: "border-box" };
              if (isActive) {
                return (
                  <WhiteCard key={i} style={{ ...style, transform: `translateY(${-lift * 16}px) scale(${1 + lift * 0.04})` }}>
                    <div style={{ fontSize: 34, fontWeight: 600, color: theme.accentInk }}>0{i + 1}</div>
                    <div style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.12, letterSpacing: -0.6 }}>{s}</div>
                  </WhiteCard>
                );
              }
              return (
                <Glass key={i} style={{ ...style, opacity: past ? 1 : 0.55 }}>
                  <div style={{ fontSize: 34, fontWeight: 600, color: theme.textSoft }}>{past ? <Check size={40} color={theme.positive} /> : `0${i + 1}`}</div>
                  <div style={{ fontSize: 36, fontWeight: 500, lineHeight: 1.12, filter: past ? undefined : "blur(8px)" }}>{s}</div>
                </Glass>
              );
            })}
          </div>
        </Window>
      </div>
      {note && <Scribble text={note} at={at + 0.45} x={190 + active * 316} y={120} arrow="down" />}
    </Stage>
  );
};

/* ------------------------------------------------------------------ ElementTiles (bespoke: periodic table) */
export const ElementTiles: React.FC<{ title: string; items: { symbol: string; name: string; number: number; at: number; tone?: Tone }[]; at?: number }> = ({ title, items, at = 0 }) => (
  <Stage light="center">
    <Title text={title} at={at} top={120} size={84} />
    <div style={{ position: "absolute", top: 320, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 56 }}>
      {items.map((it, i) => <Element key={i} {...it} />)}
    </div>
  </Stage>
);
const Element: React.FC<{ symbol: string; name: string; number: number; at: number; tone?: Tone }> = ({ symbol, name, number, at, tone = "neutral" }) => {
  const p = usePop(at, 12);
  const hero = tone !== "neutral";
  return (
    <WhiteCard ring={hero ? tone : null} style={{ width: 340, height: 420, padding: 34, display: "flex", flexDirection: "column", justifyContent: "space-between", boxSizing: "border-box", transform: `perspective(900px) rotateY(${interpolate(p, [0, 1], [70, 0])}deg) translateY(${(1 - p) * 30}px)`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ fontSize: 40, fontWeight: 600, color: theme.inkSoft }}>{number}</div>
      <div style={{ fontSize: 180, fontWeight: 600, lineHeight: 1, letterSpacing: -6, color: hero ? tones[tone].color : theme.ink }}>{symbol}</div>
      <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: -0.8 }}>{name}</div>
    </WhiteCard>
  );
};

/* ------------------------------------------------------------------ FamilyDiagram */
type Member = { name: string; size: number; tone: Tone; at: number; desc: string; descAt?: number; pill: { text: string; at: number }; match?: { text: string; at: number }; tag?: { text: string; at: number } };
export const FamilyDiagram: React.FC<{ title: string; members: Member[]; matchLabel?: { text: string; at: number }; at?: number }> = ({ title, members, matchLabel, at = 0 }) => {
  const ml = usePop(matchLabel?.at ?? 999);
  return (
    <Stage light="center">
      <Title text={title} at={at} top={64} size={78} />
      <div style={{ position: "absolute", top: 180, left: 120, right: 120, display: "flex", justifyContent: "space-around", alignItems: "flex-end", height: 390 }}>
        {members.map((m, i) => <Orb key={i} {...m} />)}
      </div>
      <div style={{ position: "absolute", top: 590, left: 120, right: 120, display: "flex", justifyContent: "space-around" }}>
        {members.map((m, i) => <MemberText key={i} {...m} />)}
      </div>
      {matchLabel && (
        <div style={{ position: "absolute", top: 815, left: 200, right: 200, opacity: ml }}>
          <div style={{ height: 1.5, background: theme.glassBorder, marginBottom: 16 }} />
          <div style={{ fontSize: 30, fontWeight: 500, color: theme.textSoft, textAlign: "center" }}>{matchLabel.text}</div>
        </div>
      )}
      <div style={{ position: "absolute", top: 910, left: 120, right: 120, display: "flex", justifyContent: "space-around" }}>
        {members.map((m, i) => <MatchPill key={i} match={m.match} />)}
      </div>
    </Stage>
  );
};
const Orb: React.FC<Member> = ({ name, size, tone, at, tag }) => {
  const p = usePop(at, 13);
  const tg = usePop(tag?.at ?? 999);
  const hero = tone !== "neutral";
  return (
    <div style={{ width: 440, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      {tag && <div style={{ ...blurIn(tg, 8) }}><Pill text={tag.text} size={26} /></div>}
      <div style={{
        width: size, height: size, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center",
        transform: `scale(${p})`, fontSize: Math.max(40, size * 0.16), fontWeight: 600, letterSpacing: -1,
        background: hero ? "#0A0A0A" : "radial-gradient(circle at 35% 28%, #FFFFFF, #ECECEA 75%)",
        color: hero ? "#FFFFFF" : theme.text,
        border: `1.5px solid ${hero ? "#0A0A0A" : theme.glassBorder}`,
        boxShadow: hero ? "0 30px 70px rgba(10,10,10,0.28)" : "inset 0 2px 0 #fff, 0 22px 50px rgba(10,10,10,0.10)",
        backdropFilter: theme.glassBlur,
      }}>
        {name}
      </div>
    </div>
  );
};
const MemberText: React.FC<Member> = ({ desc, descAt, pill, at }) => {
  const d = usePop(descAt ?? at + 0.25);
  const p = usePop(pill.at);
  return (
    <div style={{ width: 440, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -0.8, ...blurIn(d, 8) }}>{desc}</div>
      <div style={{ ...blurIn(p, 10) }}><Pill text={pill.text} size={30} /></div>
    </div>
  );
};
const MatchPill: React.FC<{ match?: { text: string; at: number } }> = ({ match }) => {
  const p = usePop(match?.at ?? 999);
  return <div style={{ width: 440, display: "flex", justifyContent: "center" }}>{match && <div style={{ ...blurIn(p, 12) }}><ModelChip tone="claude" label={match.text} size={36} /></div>}</div>;
};

/* ------------------------------------------------------------------ VersusTitle */
export const VersusTitle: React.FC<{ left: Tone; right: Tone; kicker?: string; at?: number }> = ({ left, right, kicker, at = 0 }) => {
  const l = usePop(at, 14);
  const r = usePop(at + 0.18, 14);
  const v = usePop(at + 0.4, 12);
  return (
    <Stage light="center">
      {kicker && <Kicker text={kicker} at={at} top={250} />}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 56 }}>
        <div style={{ transform: `translateX(${(1 - l) * -260}px)`, opacity: l }}><ModelChip tone={left} size={70} /></div>
        <div style={{ fontSize: 96, fontWeight: 500, color: theme.textSoft, ...blurIn(v, 0) }}>vs</div>
        <div style={{ transform: `translateX(${(1 - r) * 260}px)`, opacity: r }}><ModelChip tone={right} size={70} /></div>
      </AbsoluteFill>
    </Stage>
  );
};

/* ------------------------------------------------------------------ MenuMock */
/** Generic model-picker mock (illustrative, not a copy of any real app UI). */
export const MenuMock: React.FC<{ windowTitle: string; header: string; rows: string[]; highlight: number; highlightAt: number; note?: string; at?: number }> = ({ windowTitle, header, rows, highlight, highlightAt, note, at = 0 }) => {
  const p = usePop(at, 16);
  const h = useRamp(highlightAt, 0.4);
  return (
    <Stage>
      <div style={{ position: "absolute", left: 460, top: 190, width: 1000, ...enter(p, 30) }}>
        <Window title={windowTitle}>
          <div style={{ padding: "30px 40px 44px" }}>
            <div style={{ fontSize: 30, fontWeight: 500, color: theme.textSoft, marginBottom: 20 }}>{header}</div>
            {rows.map((r, i) => {
              const hi = i === highlight;
              return (
                <WhiteCard key={i} ring={hi && h > 0.5 ? "neon" : null} style={{ padding: "28px 34px", marginBottom: 16, fontSize: 48, fontWeight: 600, letterSpacing: -1, display: "flex", alignItems: "center", gap: 20, opacity: hi ? 1 : 1 - 0.4 * h, transform: hi ? `scale(${1 + 0.03 * h})` : undefined }}>
                  <div style={{ flex: 1 }}>{r}</div>
                  {hi && h > 0 && <Check size={44} color={tones.neon.color} style={{ opacity: h }} />}
                </WhiteCard>
              );
            })}
          </div>
        </Window>
      </div>
      {note && <Scribble text={note} at={highlightAt + 0.3} x={1490} y={480} arrow="left" />}
    </Stage>
  );
};
