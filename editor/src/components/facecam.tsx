// What goes NEXT TO or UNDER the presenter when the face cam stays on screen.
// Edit.tsx moves the presenter (beat `cam`); these components fill the space it leaves.
//
// STAGE layouts — `layer: "pip"` + `cam: "pip-left" | "pip-right" | "split-left" | "split-right" | "half-left" | "half-right" | "card"`
//   PanelList    title + rows building per phrase (agenda, reasons, steps; rows can be locked)
//   PanelStat    one hero number with optional comparison bars
//   PanelShot    a real page / recording in a window (scrolls, highlights the line being said)
//   PanelPrompt  the real prompt typing into a chat box, phrases marked as they are said
//   CardCaption  takeaway line under the framed presenter (`cam: "card"`)
//   CamPanel     empty container for the free area — put anything bespoke inside
// "half-left" / "half-right" keep the presenter at full height on one half while the panel
// slides in over the other half (the presenter stays big: use it for 8–16 s of structured detail).
//
// FLOAT layouts — `layer: "full"` + `cam: "bubble-br"` (or bl / tr / tl, or "tile-*")
//   ScreenStage  a recording or page nearly full-screen with the face cam in the corner:
//                label chip, highlight box that hops to what is being described, feature pills
// All `at` values are SECONDS relative to the start of the beat.
import React from "react";
import { Easing, Img, interpolate, staticFile } from "remotion";
import { ArrowUp, Check, Lock, X } from "lucide-react";
import { theme, tones, Tone } from "../theme";
import { blurIn, useCount, usePop, useRamp, useSec } from "../lib/anim";
import { camFree, CamPreset, HALF } from "../lib/presenter";
import { Footage, FootageSlot } from "./builds";
import { Glass, Logo, Rich, Slot, Stage, WhiteCard } from "./primitives";

const micro: React.CSSProperties = { fontSize: 26, fontWeight: 600, letterSpacing: 2.4, textTransform: "uppercase", color: theme.textSoft };

/** Positions its children in the free area beside / under the presenter's frame. */
export const CamPanel: React.FC<{ cam: CamPreset; children: React.ReactNode; justify?: "center" | "flex-start"; style?: React.CSSProperties }> = ({ cam, children, justify = "center", style }) => {
  const r = camFree(cam);
  const t = useSec();
  const half = cam === "half-left" || cam === "half-right";
  // "half" layouts: the panel slides in over the presenter's free side as one piece
  const slide = half ? interpolate(t, [0, 0.55], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) * HALF.panel * (cam === "half-left" ? 1 : -1) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, transform: slide ? `translateX(${slide}px)` : undefined }}>
      {half && (
        <div style={{ position: "absolute", top: 0, bottom: 0, width: HALF.panel, ...(cam === "half-left" ? { right: 0, borderRadius: "44px 0 0 44px" } : { left: 0, borderRadius: "0 44px 44px 0" }), overflow: "hidden", boxShadow: "0 0 90px rgba(10,10,10,0.38)" }}>
          <Stage light="center">{null}</Stage>
        </div>
      )}
      <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, display: "flex", flexDirection: "column", justifyContent: justify, fontFamily: theme.sans, color: theme.text, ...style }}>
        {children}
      </div>
    </div>
  );
};

const PanelTitle: React.FC<{ kicker?: string; title: string; at: number; size?: number }> = ({ kicker, title, at, size = 62 }) => {
  const p = usePop(at, 18);
  return (
    <div style={{ marginBottom: 30, ...blurIn(p) }}>
      {kicker && <div style={{ ...micro, marginBottom: 10 }}>{kicker}</div>}
      <div style={{ fontSize: size, fontWeight: 600, letterSpacing: -1.6, lineHeight: 1.08 }}><Rich text={title} /></div>
    </div>
  );
};

/* ------------------------------------------------------------------ PanelList */
export type PanelRow = { text: string; at: number; mood?: "good" | "bad" | "neutral"; locked?: boolean; tag?: string; icon?: React.ReactNode; logos?: string[] };
/** Title + rows that fill in on their phrase. Empty rows are visible from the start so the
 *  viewer sees how many are coming; `locked` keeps a row blurred as a curiosity gap. */
export const PanelList: React.FC<{ cam: CamPreset; title: string; kicker?: string; items: PanelRow[]; at?: number; numbered?: boolean }> = ({ cam, title, kicker, items, at = 0.15, numbered = true }) => {
  const tight = items.length > 4;
  return (
    <CamPanel cam={cam}>
      <PanelTitle kicker={kicker} title={title} at={at} />
      {items.map((it, i) => <Row key={i} n={i + 1} {...it} numbered={numbered} h={tight ? 100 : 116} />)}
    </CamPanel>
  );
};
const Row: React.FC<PanelRow & { n: number; numbered: boolean; h: number }> = ({ n, text, at, mood, locked, tag, icon, logos, numbered, h }) => {
  const p = usePop(at, 15);
  const num = String(n).padStart(2, "0");
  if (p <= 0) return <Slot label={num} style={{ height: h, marginBottom: 18, padding: "0 30px", fontSize: 32, boxSizing: "border-box", display: "flex", alignItems: "center" }} />;
  const Body = locked ? Glass : WhiteCard;
  const badge = mood === "bad" ? theme.negative : theme.emBg;
  return (
    <Body style={{ display: "flex", alignItems: "center", gap: 24, padding: "0 28px", marginBottom: 18, height: h, boxSizing: "border-box", ...blurIn(p, 10) }}>
      {mood
        ? <div style={{ width: 56, height: 56, flexShrink: 0, borderRadius: 99, background: badge, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.4 + 0.6 * p})` }}>
            {mood === "bad" ? <X size={32} strokeWidth={3} /> : mood === "good" ? <Check size={32} strokeWidth={3} /> : <div style={{ width: 14, height: 14, borderRadius: 99, background: "#fff" }} />}
          </div>
        : numbered && <div style={{ fontSize: 32, fontWeight: 600, color: theme.textSoft, width: 48 }}>{num}</div>}
      {icon && <div style={{ width: 56, height: 56, flexShrink: 0, borderRadius: 99, background: theme.emBg, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>}
      {logos && <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>{logos.map((l) => <Logo key={l} src={l} size={46} />)}</div>}
      <div style={{ fontSize: h > 104 ? 42 : 38, fontWeight: 600, flex: 1, letterSpacing: -0.6, lineHeight: 1.12, filter: locked ? "blur(10px)" : undefined, color: theme.ink }}><Rich text={text} on="white" /></div>
      {tag && <div style={{ padding: "6px 16px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontSize: 24, fontWeight: 600, whiteSpace: "nowrap" }}>{tag}</div>}
      {locked && <Lock size={36} color={theme.text} />}
    </Body>
  );
};

/* ------------------------------------------------------------------ PanelStat */
/** One hero number beside the presenter, with optional comparison bars underneath. */
export const PanelStat: React.FC<{
  cam: CamPreset; label: string; value: number; prefix?: string; suffix?: string; decimals?: number; text?: string; sub?: string; tone?: Tone; at?: number; from?: number;
  bars?: { label: string; value: number; display?: string; tone?: Tone; at: number }[]; max?: number;
}> = ({ cam, label, value, prefix = "", suffix = "", decimals = 0, text, sub, tone = "accent", at = 0.3, from = 0, bars, max }) => {
  const head = usePop(0.1, 18);
  const p = usePop(at, 14);
  const v = useCount(at + 0.1, value, 0.8, from);
  const s = usePop(at + 0.5, 18);
  const wide = camFree(cam).w > 900;
  const top = max ?? Math.max(...(bars ?? [{ value: 1 }]).map((b) => b.value)) * 1.05;
  return (
    <CamPanel cam={cam}>
      <div style={{ ...micro, ...blurIn(head, 8) }}>{label}</div>
      <div style={{ fontSize: wide ? 250 : 210, fontWeight: 600, letterSpacing: wide ? -11 : -9, lineHeight: 1.02, color: tones[tone].color, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", opacity: 0.12 + 0.88 * Math.min(1, p * 1.5), transform: `scale(${0.94 + 0.06 * p})`, transformOrigin: "left center" }}>
        {text ?? `${prefix}${v.toFixed(decimals)}${suffix}`}
      </div>
      {sub && <div style={{ fontSize: 40, fontWeight: 500, color: theme.textSoft, lineHeight: 1.2, marginTop: 6, ...blurIn(s, 8) }}><Rich text={sub} /></div>}
      {bars && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 40 }}>
          {bars.map((b, i) => <StatBar key={i} {...b} top={top} />)}
        </div>
      )}
    </CamPanel>
  );
};
const StatBar: React.FC<{ label: string; value: number; display?: string; tone?: Tone; at: number; top: number }> = ({ label, value, display, tone = "accent", at, top }) => {
  const g = useCount(at, value, 0.75);
  const p = usePop(at - 0.05, 18);
  return (
    <WhiteCard style={{ padding: "18px 26px 22px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 600, marginBottom: 12 }}>
        {tones[tone].logo ? <Logo tone={tone} size={38} /> : null}
        <span style={{ flex: 1 }}>{label}</span>
        <span style={{ fontSize: 44, fontVariantNumeric: "tabular-nums", opacity: Math.min(1, p * 1.5) }}>{display ?? Math.round(g)}</span>
      </div>
      <div style={{ height: 20, borderRadius: 99, background: "rgba(10,10,10,0.07)", overflow: "hidden" }}>
        <div style={{ width: `${(g / top) * 100}%`, height: "100%", borderRadius: 99, background: tones[tone].color }} />
      </div>
    </WhiteCard>
  );
};

/* ------------------------------------------------------------------ PanelShot */
type Box = { x: number; y: number; w: number; h: number; at: number }; // fractions of the window content
/** A real page (image) or recording (footage slot) in a window beside the presenter.
 *  `pan` scrolls a tall screenshot ([from, to] as object-position %, 0 = top, 100 = bottom). */
export const PanelShot: React.FC<{
  cam: CamPreset; dur: number; src?: string; footage?: Footage; tone?: Tone; url?: string; title?: string; kicker?: string;
  pan?: [number, number]; highlight?: Box; caption?: { text: string; at: number };
}> = ({ cam, dur, src, footage, tone = "neutral", url, title, kicker, pan = [0, 0], highlight, caption }) => {
  const t = useSec();
  const free = camFree(cam);
  const enter = usePop(0.1, 16);
  const cp = usePop(caption?.at ?? 1e6, 15);
  const hl = useRamp(highlight?.at ?? 1e6, 0.45);
  const y = interpolate(t, [0.4, dur], pan, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const push = interpolate(t, [0, dur], [1, 1.05], { extrapolateRight: "clamp" });
  const contentH = free.h - 58 - (title ? 150 : 0) - (caption ? 96 : 0);
  return (
    <CamPanel cam={cam}>
      {title && <PanelTitle kicker={kicker} title={title} at={0.05} />}
      <div style={blurIn(enter, 30)}>
        <Glass style={{ borderRadius: 28, overflow: "hidden", background: "#fff" }}>
          <div style={{ height: 56, display: "flex", alignItems: "center", gap: 10, padding: "0 22px", borderBottom: `1px solid ${theme.glassBorder}`, background: "#FAFAFA" }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 99, background: "rgba(10,10,10,0.14)" }} />)}
            {url && <div style={{ marginLeft: 20, flex: 1, height: 34, borderRadius: 10, background: "rgba(10,10,10,0.05)", display: "flex", alignItems: "center", padding: "0 16px", fontSize: 21, color: theme.textSoft, overflow: "hidden", whiteSpace: "nowrap" }}>{url}</div>}
          </div>
          <div style={{ width: free.w, height: contentH, overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 30%" }}>
              {src
                ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${y}%` }} />
                : <FootageSlot tone={tone} footage={footage ?? { label: "Screen recording" }} w={free.w} h={contentH} />}
              {highlight && <div style={{ position: "absolute", left: `${highlight.x * 100}%`, top: `${highlight.y * 100}%`, width: `${highlight.w * 100 * hl}%`, height: `${highlight.h * 100}%`, background: "rgba(255, 214, 10, 0.4)", borderRadius: 8, mixBlendMode: "multiply" }} />}
            </div>
          </div>
        </Glass>
      </div>
      {caption && (
        <div style={{ marginTop: 26, fontSize: 44, fontWeight: 600, letterSpacing: -0.8, ...blurIn(cp, 10) }}><Rich text={caption.text} /></div>
      )}
    </CamPanel>
  );
};

/* ------------------------------------------------------------------ PanelPrompt */
/** The real prompt typing into a chat box beside the presenter — the face stays on while
 *  a long prompt types. Same typing as PromptCard; `marks` highlight phrases as they are said. */
export const PanelPrompt: React.FC<{
  cam: CamPreset; title: string; kicker?: string; prompt: string; at?: number; cps?: number; maxChars?: number; apps?: Tone[];
  marks?: { phrase: string; at: number }[];
}> = ({ cam, title, kicker, prompt, at = 0.5, cps = 60, maxChars = 520, apps = [], marks = [] }) => {
  const t = useSec();
  const p = usePop(0.15, 16);
  const text = prompt.length > maxChars ? prompt.slice(0, maxChars) + "…" : prompt;
  const shown = Math.max(0, Math.floor((t - at) * cps));
  const done = shown >= text.length;
  const caret = Math.floor(t * 2.2) % 2 === 0 && !done;
  // split the typed text into plain / highlighted runs
  const spans: { from: number; to: number; at: number }[] = [];
  for (const m of marks) { const i = text.indexOf(m.phrase); if (i >= 0) spans.push({ from: i, to: i + m.phrase.length, at: m.at }); }
  spans.sort((a, b) => a.from - b.from);
  const out: React.ReactNode[] = [];
  let pos = 0;
  const push = (from: number, to: number, hl?: number) => {
    const end = Math.min(to, shown);
    if (end <= from) return;
    const str = text.slice(from, end);
    out.push(hl === undefined ? <span key={from}>{str}</span> : <span key={from} style={{ background: `rgba(255, 214, 10, ${0.55 * interpolate(t, [hl, hl + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`, borderRadius: 6, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{str}</span>);
  };
  for (const sp of spans) { push(pos, sp.from); push(sp.from, sp.to, sp.at); pos = sp.to; }
  push(pos, text.length);
  const size = text.length > 430 ? 30 : 34;
  return (
    <CamPanel cam={cam}>
      <PanelTitle kicker={kicker} title={title} at={0.05} />
      <div style={blurIn(p, 24)}>
        <WhiteCard style={{ padding: "30px 34px 24px", borderRadius: 32 }}>
          {/* the full prompt is laid out invisibly so the card has its final height from the first frame */}
          <div style={{ display: "grid", fontSize: size, fontWeight: 500, lineHeight: 1.42, color: theme.ink, whiteSpace: "pre-wrap" }}>
            <div style={{ gridArea: "1 / 1", visibility: "hidden" }}>{text}</div>
            <div style={{ gridArea: "1 / 1" }}>
              {out}{caret && <span style={{ display: "inline-block", width: 3, height: size, background: theme.ink, verticalAlign: "-6px", marginLeft: 2 }} />}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 18 }}>
            <div style={{ display: "flex", gap: 12 }}>
              {apps.map((a) => <div key={a} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px 6px 8px", borderRadius: 999, border: `1.5px solid ${theme.glassBorder}`, fontSize: 22, fontWeight: 600 }}><Logo tone={a} size={24} />{tones[a].label}</div>)}
            </div>
            <div style={{ width: 56, height: 56, borderRadius: 999, background: done ? theme.emBg : "rgba(10,10,10,0.12)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
              {done && <ArrowUp size={30} strokeWidth={2.6} />}
            </div>
          </div>
        </WhiteCard>
      </div>
    </CamPanel>
  );
};

/* ------------------------------------------------------------------ CardCaption */
/** Takeaway under the framed presenter (`cam: "card"`): a chip on the frame's bottom edge
 *  and one big line whose words blur in. `**word**` = black chip. */
export const CardCaption: React.FC<{ text: string; kicker?: string; at?: number; perWord?: number; size?: number }> = ({ text, kicker, at = 0.35, perWord = 0.09, size = 76 }) => {
  const t = useSec();
  const r = camFree("card");
  const k = usePop(at - 0.15, 14);
  let acc = false;
  return (
    <>
      {kicker && (
        <div style={{ position: "absolute", left: 0, right: 0, top: r.y - 72, display: "flex", justifyContent: "center", fontFamily: theme.sans, opacity: Math.min(1, k * 1.5), transform: `scale(${0.7 + 0.3 * k})` }}>
          <div style={{ padding: "10px 26px 12px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontSize: 30, fontWeight: 600, boxShadow: "0 12px 30px rgba(10,10,10,0.25)" }}>{kicker}</div>
        </div>
      )}
      <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: theme.sans, color: theme.text }}>
        <div style={{ fontSize: size, fontWeight: 600, letterSpacing: -size * 0.03, lineHeight: 1.14 }}>
          {text.split(" ").map((tok, i, all) => {
            if (tok.startsWith("**")) acc = true;
            const hit = acc;
            if (tok.endsWith("**")) acc = false;
            const p = interpolate(t, [at + i * perWord, at + i * perWord + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <span key={i} style={{ display: "inline-block", marginRight: i < all.length - 1 ? size * 0.26 : 0, ...(hit ? { background: theme.emBg, color: theme.emText, padding: `0 ${size * 0.18}px ${size * 0.05}px`, borderRadius: size * 0.2 } : {}), ...blurIn(p, 8) }}>{tok.replace(/\*\*/g, "")}</span>
            );
          })}
        </div>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ ScreenStage */
/** A recording or page, nearly full-screen, built to share the frame with a floating face
 *  cam (`layer: "full"`, `cam: "bubble-br"`). The highlight box HOPS between regions as the
 *  narration moves; feature pills stack on the side away from the face cam. */
export const ScreenStage: React.FC<{
  dur: number; footage?: Footage; src?: string; tone?: Tone; url?: string; title?: string; label?: string;
  highlights?: Box[]; pills?: { text: string; at: number; mood?: "good" | "bad" | "neutral" }[];
  pillSide?: "left" | "right"; focus?: string; zoom?: [number, number]; at?: number;
}> = ({ dur, footage, src, tone = "neutral", url, title, label, highlights = [], pills = [], pillSide = "left", focus = "50% 40%", zoom = [1, 1.05], at = 0 }) => {
  const t = useSec();
  const enter = usePop(at, 16); // at={-1}: already on screen (continuing from the previous beat)
  const lp = usePop(at + 0.25, 15);
  const W = 1600, HH = 900, bar = 52;
  const push = interpolate(t, [0, dur], zoom, { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  // highlight box glides from one region to the next
  let box: { x: number; y: number; w: number; h: number; o: number } | null = null;
  const shown = highlights.filter((h) => t >= h.at);
  if (shown.length) {
    const cur = shown[shown.length - 1], prev = shown[shown.length - 2];
    const k = interpolate(t, [cur.at, cur.at + 0.3], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    const a = prev ?? cur;
    box = { x: a.x + (cur.x - a.x) * k, y: a.y + (cur.y - a.y) * k, w: a.w + (cur.w - a.w) * k, h: a.h + (cur.h - a.h) * k, o: prev ? 1 : k };
  }
  return (
    <Stage>
      <div style={{ position: "absolute", left: (1920 - W) / 2, top: (1080 - HH - bar) / 2, width: W, ...blurIn(enter, 24) }}>
        <Glass style={{ borderRadius: 30, overflow: "hidden", background: "#fff", boxShadow: "inset 0 1.5px 0 #fff, 0 30px 80px rgba(10,10,10,0.16)" }}>
          <div style={{ height: bar, display: "flex", alignItems: "center", gap: 10, padding: "0 22px", borderBottom: `1px solid ${theme.glassBorder}`, background: "#FAFAFA" }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 99, background: "rgba(10,10,10,0.14)" }} />)}
            {url && <div style={{ marginLeft: 20, width: 760, height: 32, borderRadius: 10, background: "rgba(10,10,10,0.05)", display: "flex", alignItems: "center", padding: "0 16px", fontSize: 20, color: theme.textSoft, fontFamily: theme.sans, overflow: "hidden", whiteSpace: "nowrap" }}>{url}</div>}
            {title && <div style={{ flex: 1, textAlign: "center", marginRight: 64, fontFamily: theme.sans, fontSize: 26, fontWeight: 600, color: theme.ink }}><Rich text={title} on="white" /></div>}
          </div>
          <div style={{ width: W, height: HH, overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: focus }}>
              {src
                ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: focus }} />
                : <FootageSlot tone={tone} footage={footage ?? { label: "Screen recording" }} w={W} h={HH} />}
              {box && <div style={{ position: "absolute", left: `${box.x * 100}%`, top: `${box.y * 100}%`, width: `${box.w * 100}%`, height: `${box.h * 100}%`, borderRadius: 16, border: `5px solid ${theme.emBg}`, boxShadow: "0 0 0 5px rgba(255,255,255,0.9), 0 18px 44px rgba(10,10,10,0.3)", opacity: box.o, boxSizing: "border-box" }} />}
            </div>
            {label && (
              <div style={{ position: "absolute", left: 26, top: 24, display: "flex", alignItems: "center", gap: 12, padding: "10px 24px 12px 14px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontFamily: theme.sans, fontSize: 30, fontWeight: 600, boxShadow: "0 14px 34px rgba(10,10,10,0.3)", opacity: Math.min(1, lp * 1.5), transform: `scale(${0.8 + 0.2 * lp})`, transformOrigin: "left top" }}>
                {tones[tone].logo ? <div style={{ width: 40, height: 40, borderRadius: 99, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><Logo tone={tone} size={26} /></div> : <div style={{ width: 12 }} />}
                {label}
              </div>
            )}
            <div style={{ position: "absolute", bottom: 28, ...(pillSide === "left" ? { left: 26, alignItems: "flex-start" } : { right: 26, alignItems: "flex-end" }), display: "flex", flexDirection: "column", gap: 12 }}>
              {pills.filter((p) => t >= p.at - 0.05).slice(-4).map((p) => <StagePill key={p.text} {...p} />)}
            </div>
          </div>
        </Glass>
      </div>
    </Stage>
  );
};
const StagePill: React.FC<{ text: string; at: number; mood?: "good" | "bad" | "neutral" }> = ({ text, at, mood = "neutral" }) => {
  const p = usePop(at, 15);
  const dot = mood === "good" ? theme.positive : mood === "bad" ? theme.negative : theme.text;
  return (
    <div style={{ ...blurIn(p, 12), display: "flex", alignItems: "center", gap: 14, padding: "12px 26px 14px 20px", borderRadius: 999, background: "rgba(255,255,255,0.96)", border: "1.5px solid #fff", boxShadow: "0 14px 34px rgba(10,10,10,0.22)", fontFamily: theme.sans, fontSize: 34, fontWeight: 600, color: theme.ink, whiteSpace: "nowrap" }}>
      <div style={{ width: 16, height: 16, borderRadius: 99, background: dot }} />
      <span><Rich text={text} on="white" /></span>
    </div>
  );
};
