// Small things that land ON the presenter while they keep talking (layer: "overlay").
// These are the alternative to cutting away: the face stays, the screen still moves.
// All `at` values are SECONDS relative to the start of the beat.
//
//   FloatingPills  pills popping around the head, one per phrase     (a list, said fast)
//   KeywordPop     one big tilted sticker word                        (the single word that matters)
//   StepPill       bottom-left step counter that swaps per step       ("first… then… finally…")
//   Punchline      huge unboxed line                                  (a joke, an absurd detail)
//   WordCaption    caption that lands word by word on the real timing (an emphatic sentence)
//   CaptionSwap    one pill whose line swaps in place, with strike-through ("not this… but this")
//   HudCounter     running number in a corner (time, money, count)     (a quantity that threads through the video)
//   LowerThird     name + role                                        (a person is introduced)
//   SectionChip    "02 / 05 · The numbers" HUD chip                   (section change, without a cutaway)
//   MiniScore      compact scoreboard HUD                             (the anchor returns over the face)
//   Toast          notification card sliding in                       (news: "X just released…")
//   ChatBubbles    message bubbles                                    (the viewer's question, a quote from chat)
//   ArrowNote      label + drawn arrow                                (point at something in frame)
//   GlanceCard     card over a blurred presenter                      (a "soft" cutaway: 2–4 s of detail)
//   Backdrop       blur + dim the presenter behind another overlay
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme, tones, Tone } from "../theme";
import { blurIn, useCount, usePop, useRamp, useSec } from "../lib/anim";
import { usePresenter } from "../lib/presenter";
import { textWidth } from "../lib/measure";
import { Em, Logo, Rich } from "./primitives";

const shadowText = "0 6px 34px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.5)";
const whitePill: React.CSSProperties = {
  background: "rgba(255,255,255,0.94)", border: "1.5px solid #fff", boxShadow: "0 16px 40px rgba(10,10,10,0.28)",
  backdropFilter: theme.glassBlur, WebkitBackdropFilter: theme.glassBlur, color: theme.ink, fontFamily: theme.sans,
};
const useOut = (outAt?: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return outAt === undefined ? 0 : spring({ frame: frame - Math.round(outAt * fps), fps, config: { damping: 20, stiffness: 220 } });
};

/* ------------------------------------------------------------------ Backdrop */
/** Blur + dim the presenter so an overlay card reads (a "soft" cutaway: the face stays). */
export const Backdrop: React.FC<{ at?: number; outAt?: number; blur?: number; dim?: number }> = ({ at = 0, outAt, blur = 14, dim = 0.28 }) => {
  const p = useRamp(at, 0.3) * (1 - useOut(outAt));
  if (p <= 0) return null;
  return <AbsoluteFill style={{ backdropFilter: `blur(${blur * p}px)`, WebkitBackdropFilter: `blur(${blur * p}px)`, background: `rgba(10,10,10,${dim * p})` }} />;
};

/** Gradient at the bottom so pills and captions read on bright footage. */
export const Scrim: React.FC<{ at?: number; height?: number }> = ({ at = 0, height = 420 }) => {
  const p = useRamp(at, 0.3);
  return <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height, background: "linear-gradient(transparent, rgba(0,0,0,0.42))", opacity: p }} />;
};

/* ------------------------------------------------------------------ GlanceCard */
/** A card over the blurred presenter. Shorter and lighter than a full cut-in: use it for
 *  one detail that needs 2–4 s of attention. Put any content inside. */
export const GlanceCard: React.FC<{ at?: number; outAt?: number; width?: number; top?: number; kicker?: string; children: React.ReactNode }> = ({ at = 0.05, outAt, width = 1100, top, kicker, children }) => {
  const p = usePop(at, 15) * (1 - useOut(outAt));
  return (
    <>
      <Backdrop at={at - 0.05} outAt={outAt} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: top === undefined ? "center" : "flex-start", paddingTop: top, fontFamily: theme.sans }}>
        <div style={{ width, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px) scale(${0.92 + 0.08 * p})` }}>
          {kicker && <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}><div style={{ ...whitePill, padding: "10px 24px", borderRadius: 999, fontSize: 28, fontWeight: 600 }}>{kicker}</div></div>}
          <div style={{ background: "rgba(255,255,255,0.96)", borderRadius: 40, border: "1.5px solid #fff", boxShadow: "0 50px 120px rgba(0,0,0,0.45), inset 0 2px 0 #fff", color: theme.ink, padding: "40px 48px" }}>
            {children}
          </div>
        </div>
      </AbsoluteFill>
    </>
  );
};

/* ------------------------------------------------------------------ FloatingPills */
type FloatItem = { text: string; at: number; logo?: string; icon?: React.ReactNode; tone?: Tone; dark?: boolean; slot?: number };
// Slots around the head (dx, dy from the head centre, tilt): alternate sides, top → bottom.
const ORBIT: [number, number, number][] = [[-545, -150, -4], [560, -110, 3], [-600, 70, 2], [600, 110, -3], [-520, 290, -2], [530, 330, 4]];
/** Pills that pop up around the presenter's head, one per spoken item. */
export const FloatingPills: React.FC<{ items: FloatItem[]; size?: number; outAt?: number }> = ({ items, size = 40, outAt }) => (
  <AbsoluteFill style={{ fontFamily: theme.sans }}>
    {items.map((it, i) => <FloatPill key={i} {...it} slot={it.slot ?? i} size={size} outAt={outAt} />)}
  </AbsoluteFill>
);
const FloatPill: React.FC<FloatItem & { slot: number; size: number; outAt?: number }> = ({ text, at, logo, icon, tone = "accent", dark, slot, size, outAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { headX, headY } = usePresenter();
  const pin = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 10, stiffness: 170, mass: 0.8 } });
  const p = pin * (1 - useOut(outAt));
  if (p <= 0.001) return null;
  const [dx, dy, tilt] = ORBIT[slot % ORBIT.length];
  const float = Math.sin((frame / fps) * 1.4 + slot * 1.9) * 5;
  return (
    <div style={{ position: "absolute", left: headX + dx, top: headY + dy + float, transform: `translate(-50%, -50%) scale(${0.3 + 0.7 * p}) rotate(${interpolate(pin, [0, 1], [tilt * 4, tilt])}deg)`, opacity: Math.min(1, p * 2) }}>
      <div style={{ ...whitePill, ...(dark ? { background: theme.emBg, color: theme.emText, border: "1.5px solid rgba(255,255,255,0.18)" } : {}), display: "flex", alignItems: "center", gap: size * 0.36, padding: `${size * 0.36}px ${size * 0.8}px ${size * 0.36}px ${logo || icon ? size * 0.4 : size * 0.8}px`, borderRadius: 999, fontSize: size, fontWeight: 600, whiteSpace: "nowrap", letterSpacing: -0.4 }}>
        {logo && <Img src={staticFile(logo)} style={{ width: size * 1.15, height: size * 1.15, objectFit: "contain" }} />}
        {icon && !logo && <div style={{ width: size * 1.15, height: size * 1.15, borderRadius: 99, background: dark ? "#fff" : tones[tone].color, color: dark ? theme.ink : "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>}
        <span><Rich text={text} on="white" /></span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ KeywordPop */
/** One big tilted sticker word beside the head: the single word the sentence turns on. */
export const KeywordPop: React.FC<{ text: string; at: number; outAt?: number; side?: "left" | "right"; x?: number; y?: number; tilt?: number; size?: number; light?: boolean }> = ({
  text, at, outAt, side = "right", x, y, tilt, size = 84, light,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { headX, headY } = usePresenter();
  const pin = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 8, stiffness: 190, mass: 0.7 } });
  const p = pin * (1 - useOut(outAt));
  if (p <= 0.001) return null;
  const rest = tilt ?? (side === "right" ? 5 : -5);
  const cx = x ?? headX + (side === "right" ? 520 : -520), cy = y ?? headY + 150;
  return (
    <div style={{ position: "absolute", left: cx, top: cy, transform: `translate(-50%, -50%) scale(${0.2 + 0.8 * p}) rotate(${interpolate(pin, [0, 1], [rest * -3, rest])}deg)`, opacity: Math.min(1, p * 2.5), fontFamily: theme.sans }}>
      <div style={{ padding: `${size * 0.16}px ${size * 0.42}px ${size * 0.22}px`, borderRadius: size * 0.3, background: light ? "#fff" : theme.emBg, color: light ? theme.ink : theme.emText, fontSize: size, fontWeight: 700, letterSpacing: -size * 0.03, whiteSpace: "nowrap", boxShadow: "0 26px 60px rgba(0,0,0,0.45)", border: light ? "1.5px solid #fff" : "1.5px solid rgba(255,255,255,0.16)" }}>
        {text}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ StepPill */
/** Bottom-left step counter; the text swaps on each step so a how-to stays skimmable.
 *  `label` renames the count ("Rule", "Fix", "Mistake", "Reason"). */
export const StepPill: React.FC<{ steps: { text: string; at: number }[]; total?: number; label?: string; corner?: "bottom-left" | "bottom-right" | "top-left" }> = ({ steps, total, label = "Step", corner = "bottom-left" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let cur = -1;
  steps.forEach((s, i) => { if (t >= s.at) cur = i; });
  if (cur < 0) return null;
  const sw = spring({ frame: frame - Math.round(steps[cur].at * fps), fps, config: { damping: 14, stiffness: 180, mass: 0.7 } });
  const pos: React.CSSProperties = corner === "bottom-left" ? { left: 70, bottom: 84 } : corner === "bottom-right" ? { right: 70, bottom: 84 } : { left: 70, top: 64 };
  const n = total ?? steps.length;
  return (
    <div style={{ position: "absolute", ...pos, fontFamily: theme.sans }}>
      <div style={{ ...whitePill, display: "flex", alignItems: "center", gap: 20, padding: "14px 34px 14px 14px", borderRadius: 999, transform: `scale(${cur === 0 ? 0.6 + 0.4 * sw : 1})`, transformOrigin: "left center", opacity: cur === 0 ? Math.min(1, sw * 2) : 1 }}>
        <div style={{ width: 74, height: 74, borderRadius: 99, background: theme.emBg, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 700, transform: `scale(${0.7 + 0.3 * sw})` }}>{cur + 1}</div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: 2, color: theme.inkSoft }}>{label.toUpperCase()} {cur + 1} OF {n}</div>
          <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: -0.8, whiteSpace: "nowrap", opacity: Math.min(1, sw * 1.6), transform: `translateY(${(1 - Math.min(1, sw)) * 14}px)` }}><Rich text={steps[cur].text} on="white" /></div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ Punchline */
/** Huge unboxed line over the lower third. For jokes and absurd details — pair with a punch-in. */
export const Punchline: React.FC<{ text: string; at?: number; size?: number; bottom?: number }> = ({ text, at = 0.05, size = 112, bottom = 100 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 9, stiffness: 200, mass: 0.7 } });
  if (p <= 0.001) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom, fontFamily: theme.sans }}>
      <div style={{ maxWidth: 1640, textAlign: "center", fontSize: size, fontWeight: 700, letterSpacing: -size * 0.035, lineHeight: 1.08, color: "#fff", textShadow: shadowText, transform: `scale(${1.35 - 0.35 * p})`, opacity: Math.min(1, p * 2.5) }}>
        <Rich text={text} />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ WordCaption */
/** Caption whose words land exactly when they are spoken. Feed it `T.words("phrase", after)`
 *  and the beat start; words listed in `strong` (lowercase) become black chips.
 *  `ghost`: the line shows faintly at once and each word turns solid on its timing;
 *  `boxed={false}`: unboxed white text (hook lines, calls to action). */
export const WordCaption: React.FC<{ words: { text: string; at: number }[]; start?: number; strong?: string[]; size?: number; bottom?: number; boxed?: boolean; ghost?: boolean }> = ({
  words, start = 0, strong = [], size = 78, bottom = 96, boxed = true, ghost,
}) => {
  const t = useSec();
  const first = words.length ? words[0].at - start : 0;
  const box = usePop(first - 0.08, 18);
  const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9%$]/g, "");
  // a long sentence breaks into even lines (never one orphan word) and the pill hugs them
  const padX = boxed ? size * 0.62 : 0;
  const full = words.reduce((a, w) => a + textWidth(w.text + " ", size, 600, theme.sans, -size * 0.028) + (strong.includes(key(w.text)) ? size * 0.36 : 0), 0);
  const lines = Math.max(1, Math.ceil(full / 1340));
  const maxWidth = lines === 1 ? 1480 : Math.min(1480, (full / lines) * 1.14 + padX * 2);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom, fontFamily: theme.sans }}>
      <div style={{ maxWidth, boxSizing: "border-box", textAlign: "center", textWrap: "balance", wordSpacing: size * 0.04, fontSize: size, fontWeight: 600, letterSpacing: -size * 0.028, lineHeight: 1.22,
        ...(boxed ? { ...whitePill, padding: `${size * 0.26}px ${size * 0.62}px`, borderRadius: size * 0.7, opacity: Math.min(1, box * 1.5), transform: `scale(${0.94 + 0.06 * box})` } : { color: "#fff", textShadow: shadowText }) }}>
        {words.map((w, i) => {
          const p = interpolate(t, [w.at - start, w.at - start + 0.22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
          const hit = strong.includes(key(w.text));
          // ghost build: the whole line is there faintly, each word turns solid as it is spoken
          const look = ghost ? { opacity: (0.32 + 0.68 * p) * Math.min(1, box * 2) } : blurIn(p, 8);
          return (
            <React.Fragment key={i}>
              <span style={{ display: "inline-block", ...look, ...(hit ? { background: theme.emBg, color: theme.emText, padding: `0 ${size * 0.18}px ${size * 0.05}px`, borderRadius: size * 0.2 } : {}) }}>{w.text}</span>
              {i < words.length - 1 ? " " : null}
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ CaptionSwap */
type SwapLine = { text: string; at: number; strikeAt?: number };
/** One bottom pill that names the claim (2–7 words, not a transcript). A dot rises, widens
 *  to the line, words fade in; the next line swaps in place while the pill resizes.
 *  `**word**` = black chip. `~~word~~` gets a red strike-through at `strikeAt` (default 0.6 s
 *  after the line): "clients aren't paying for ~~hours~~" → swap → "they pay for **results**". */
export const CaptionSwap: React.FC<{ lines: SwapLine[]; size?: number; bottom?: number }> = ({ lines, size = 60, bottom = 92 }) => {
  const t = useSec();
  const gap = size * 0.27, padX = size * 0.82, chip = size * 0.18, H = size * 1.9;
  const parse = (text: string) => {
    let em = false, st = false;
    return text.split(" ").map((raw) => {
      if (raw.startsWith("**")) em = true;
      if (raw.startsWith("~~")) st = true;
      const tok = { word: raw.replace(/\*\*|~~/g, ""), em, st };
      if (raw.endsWith("**")) em = false;
      if (raw.endsWith("~~")) st = false;
      return tok;
    });
  };
  const parsed = lines.map((l) => parse(l.text));
  const widths = parsed.map((toks) => toks.reduce((a, k) => a + textWidth(k.word, size, 600, theme.sans, -size * 0.02) + (k.em ? chip * 2 : 0), 0) + gap * (toks.length - 1) + padX * 2);
  let cur = 0;
  lines.forEach((l, i) => { if (t >= l.at - 0.25) cur = i; });
  const first = lines[0].at;
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const rise = interpolate(t, [first - 0.8, first - 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  if (rise <= 0) return null;
  const open = interpolate(t, [first - 0.45, first - 0.02], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sw = cur === 0 ? 1 : interpolate(t, [lines[cur].at - 0.25, lines[cur].at], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const prevW = cur === 0 ? H : widths[cur - 1];
  const width = cur === 0 ? H + (widths[0] - H) * open : prevW + (widths[cur] - prevW) * sw;
  const line = (i: number, fadeOut: number) => {
    const L = lines[i];
    let struck = 0;
    return (
      <div key={i} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap, opacity: 1 - fadeOut, whiteSpace: "nowrap" }}>
        {parsed[i].map((k, w) => {
          const p = interpolate(t, [L.at + w * 0.11, L.at + w * 0.11 + 0.26], [0, 1], clamp);
          const sAt = (L.strikeAt ?? L.at + 0.6) + (k.st ? struck++ : 0) * 0.4;
          const sp = k.st ? interpolate(t, [sAt, sAt + 0.3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
          return (
            <span key={w} style={{ position: "relative", display: "inline-block", opacity: Math.min(1, p * 1.3) * (1 - 0.5 * sp), filter: `blur(${(1 - p) * 6}px)`, ...(k.em ? { background: theme.emBg, color: theme.emText, padding: `0 ${chip}px ${size * 0.05}px`, borderRadius: size * 0.2 } : {}) }}>
              {k.word}
              {k.st && <span style={{ position: "absolute", left: -4, top: "54%", height: Math.max(4, size * 0.09), width: `calc(${sp * 100}% + ${8 * sp}px)`, background: theme.negative, borderRadius: 99, transform: "rotate(-2deg)" }} />}
            </span>
          );
        })}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom, fontFamily: theme.sans }}>
      <div style={{ ...whitePill, position: "relative", width, height: H, borderRadius: 999, fontSize: size, fontWeight: 600, letterSpacing: -size * 0.02, overflow: "hidden", transform: `translateY(${(1 - rise) * (H + bottom + 20)}px)` }}>
        {cur > 0 && sw < 1 && line(cur - 1, Math.min(1, sw * 2.2))}
        {line(cur, 0)}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ HudCounter */
/** A running quantity in the corner (time, money, a count) that returns at checkpoints.
 *  Slides in from the edge, counts from `from` to `value`, optional sub-pill underneath. */
export const HudCounter: React.FC<{
  label: string; value: number; from?: number; prefix?: string; suffix?: string; decimals?: number; text?: string; total?: string; sub?: string; icon?: React.ReactNode; logo?: string;
  at?: number; outAt?: number; corner?: "top-right" | "top-left";
}> = ({ label, value, from = 0, prefix = "", suffix = "", decimals = 0, text, total, sub, icon, logo, at = 0.3, outAt, corner = "top-right" }) => {
  const t = useSec();
  const out = useOut(outAt);
  const slide = interpolate(t, [at, at + 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const v = useCount(at + 0.35, value, 0.8, from);
  const sp = usePop(at + 0.9, 15) * (1 - out);
  if (slide <= 0) return null;
  const right = corner === "top-right";
  return (
    <div style={{ position: "absolute", top: 60, ...(right ? { right: 66 } : { left: 66 }), display: "flex", flexDirection: "column", alignItems: "center", gap: 12, fontFamily: theme.sans, opacity: 1 - out, transform: `translateX(${(1 - slide) * (right ? 700 : -700)}px)`, filter: `blur(${(1 - slide) * 10}px)` }}>
      <div style={{ ...whitePill, display: "flex", alignItems: "center", gap: 20, padding: "14px 34px 14px 14px", borderRadius: 999 }}>
        <div style={{ width: 78, height: 78, borderRadius: 99, background: logo ? "#fff" : theme.emBg, border: logo ? `1.5px solid ${theme.glassBorder}` : undefined, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {logo ? <Img src={staticFile(logo)} style={{ width: 46, height: 46, objectFit: "contain" }} /> : icon}
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase", color: theme.inkSoft }}>{label}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, fontSize: 54, fontWeight: 600, letterSpacing: -1.6, lineHeight: 1.05, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
            {text ?? `${prefix}${v.toFixed(decimals)}${suffix}`}
            {total && <span style={{ fontSize: 32, fontWeight: 500, color: theme.inkSoft, letterSpacing: -0.4 }}>/ {total}</span>}
          </div>
        </div>
      </div>
      {sub && <div style={{ padding: "8px 22px 10px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontSize: 28, fontWeight: 600, whiteSpace: "nowrap", boxShadow: "0 12px 30px rgba(0,0,0,0.3)", opacity: Math.min(1, sp * 1.5), transform: `scale(${0.8 + 0.2 * sp})` }}>{sub}</div>}
    </div>
  );
};

/* ------------------------------------------------------------------ LowerThird */
/** Name + role when a person is introduced. Bottom-left, bar draws, lines slide out of it. */
export const LowerThird: React.FC<{ name: string; role: string; at?: number; outAt?: number; logo?: string; side?: "left" | "right" }> = ({ name, role, at = 0.1, outAt, logo, side = "left" }) => {
  const out = useOut(outAt);
  const bar = useRamp(at, 0.3) * (1 - out);
  const n = usePop(at + 0.12, 18) * (1 - out);
  const r = usePop(at + 0.26, 18) * (1 - out);
  if (bar <= 0) return null;
  const right = side === "right";
  return (
    <div style={{ position: "absolute", bottom: 96, ...(right ? { right: 80 } : { left: 80 }), display: "flex", flexDirection: right ? "row-reverse" : "row", gap: 20, alignItems: "stretch", fontFamily: theme.sans }}>
      <div style={{ width: 8, borderRadius: 99, background: "#fff", boxShadow: "0 6px 20px rgba(0,0,0,0.4)", transform: `scaleY(${bar})`, transformOrigin: "bottom" }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: right ? "flex-end" : "flex-start", overflow: "hidden", padding: "4px 30px 12px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 28px 12px", borderRadius: 18, background: "#fff", color: theme.ink, fontSize: 60, fontWeight: 700, letterSpacing: -1.6, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.32)", transform: `translateX(${(1 - n) * (right ? 110 : -110)}%)` }}>
          {logo && <Img src={staticFile(logo)} style={{ width: 54, height: 54, objectFit: "contain" }} />}
          {name}
        </div>
        <div style={{ padding: "8px 22px 10px", borderRadius: 14, background: theme.emBg, color: theme.emText, fontSize: 32, fontWeight: 500, whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(0,0,0,0.32)", transform: `translateX(${(1 - r) * (right ? 110 : -110)}%)` }}>{role}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ SectionChip */
/** Section marker as a HUD chip: "02 · The numbers" + progress dots. Marks a section change
 *  without leaving the presenter (alternate with the full-screen anchor so it doesn't repeat). */
export const SectionChip: React.FC<{ index: number; total: number; label: string; at?: number; outAt?: number; corner?: "top-left" | "top-right" }> = ({ index, total, label, at = 0.1, outAt, corner = "top-left" }) => {
  const p = usePop(at, 14) * (1 - useOut(outAt));
  const lit = useRamp(at + 0.35, 0.4);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 60, ...(corner === "top-left" ? { left: 66 } : { right: 66 }), fontFamily: theme.sans, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * -30}px) scale(${0.9 + 0.1 * p})`, transformOrigin: corner === "top-left" ? "left top" : "right top" }}>
      <div style={{ ...whitePill, display: "flex", alignItems: "center", gap: 18, padding: "12px 30px 12px 12px", borderRadius: 999 }}>
        <div style={{ width: 62, height: 62, borderRadius: 99, background: theme.emBg, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 700 }}>{String(index + 1).padStart(2, "0")}</div>
        <div>
          <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: -0.6, whiteSpace: "nowrap", lineHeight: 1.1 }}>{label}</div>
          <div style={{ display: "flex", gap: 7, marginTop: 8 }}>
            {Array.from({ length: total }).map((_, i) => (
              <div key={i} style={{ width: i === index ? 12 + 26 * lit : 12, height: 8, borderRadius: 99, background: i < index || (i === index && lit > 0.2) ? theme.emBg : "rgba(10,10,10,0.16)" }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ MiniScore */
/** Compact scoreboard HUD: the anchor object returning over the presenter instead of as a
 *  full-screen card. One dot per round; decided rounds show the winner's logo. */
export const MiniScore: React.FC<{
  results: (Tone | "tie" | null)[]; stamp?: { index: number; result: Tone | "tie"; at: number }; title?: string; at?: number; outAt?: number; corner?: "top-right" | "top-left" | "bottom";
}> = ({ results, stamp, title = "Scoreboard", at = 0.1, outAt, corner = "top-right" }) => {
  const p = usePop(at, 14) * (1 - useOut(outAt));
  const sp = usePop(stamp?.at ?? 1e6, 9);
  if (p <= 0) return null;
  const pos: React.CSSProperties = corner === "bottom" ? { bottom: 84, left: 0, right: 0, display: "flex", justifyContent: "center" } : { top: 60, ...(corner === "top-right" ? { right: 66 } : { left: 66 }) };
  return (
    <div style={{ position: "absolute", ...pos, fontFamily: theme.sans }}>
      <div style={{ ...whitePill, display: "flex", alignItems: "center", gap: 14, padding: "14px 18px 14px 28px", borderRadius: 999, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * (corner === "bottom" ? 30 : -30)}px) scale(${0.9 + 0.1 * p})` }}>
        <div style={{ fontSize: 30, fontWeight: 600, marginRight: 6, whiteSpace: "nowrap" }}>{title}</div>
        {results.map((res0, i) => {
          const isStamp = stamp?.index === i;
          const res = isStamp ? (sp > 0 ? stamp!.result : null) : res0;
          const k = isStamp && sp > 0 ? sp : 1;
          return (
            <div key={i} style={{ width: 66, height: 66, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700, boxSizing: "border-box",
              background: res ? (res === "tie" ? "#EDEDEA" : "#fff") : "transparent", border: res ? `2px solid ${res === "tie" ? "transparent" : tones[res].color}` : `2px dashed rgba(10,10,10,0.2)`, color: res ? theme.ink : "rgba(10,10,10,0.35)",
              transform: `scale(${isStamp && sp > 0 ? 0.3 + 0.7 * k + 0.25 * Math.sin(Math.min(1, k) * Math.PI) : 1})` }}>
              {res === "tie" ? "Tie" : res ? (tones[res].logo ? <Logo tone={res} size={38} /> : <div style={{ width: 26, height: 26, borderRadius: 99, background: tones[res].color }} />) : i + 1}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ Toast */
/** Notification card sliding in from the top corner: a release, a headline, a message. */
export const Toast: React.FC<{ app: string; title: string; body?: string; logo?: string; at?: number; outAt?: number; corner?: "top-right" | "top-left"; time?: string }> = ({
  app, title, body, logo, at = 0.1, outAt, corner = "top-right", time = "now",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pin = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 13, stiffness: 150, mass: 0.9 } });
  const p = pin * (1 - useOut(outAt));
  if (p <= 0.001) return null;
  const right = corner === "top-right";
  return (
    <div style={{ position: "absolute", top: 64, ...(right ? { right: 64 } : { left: 64 }), width: 700, fontFamily: theme.sans, transform: `translateX(${(1 - p) * (right ? 780 : -780)}px)`, opacity: Math.min(1, p * 2) }}>
      <div style={{ ...whitePill, borderRadius: 34, padding: "22px 28px 24px 22px", display: "flex", gap: 22, alignItems: "flex-start" }}>
        {logo && (
          <div style={{ width: 84, height: 84, flexShrink: 0, borderRadius: 22, background: "#fff", border: `1.5px solid ${theme.glassBorder}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 18px rgba(10,10,10,0.1)" }}>
            <Img src={staticFile(logo)} style={{ width: 52, height: 52, objectFit: "contain" }} />
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 600, letterSpacing: 1.6, textTransform: "uppercase", color: theme.inkSoft }}><span>{app}</span><span style={{ letterSpacing: 0, textTransform: "none", fontWeight: 500 }}>{time}</span></div>
          <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -0.8, lineHeight: 1.14, marginTop: 4 }}><Rich text={title} on="white" /></div>
          {body && <div style={{ fontSize: 30, fontWeight: 500, color: theme.inkSoft, lineHeight: 1.25, marginTop: 6 }}><Rich text={body} on="white" /></div>}
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ ChatBubbles */
/** Message bubbles beside the head: the viewer's question (white, left) and the reply (black, right). */
export const ChatBubbles: React.FC<{ items: { text: string; at: number; me?: boolean }[]; side?: "left" | "right"; x?: number; y?: number; w?: number; outAt?: number }> = ({ items, side = "left", x, y, w = 600, outAt }) => {
  const { headX, headY } = usePresenter();
  const out = useOut(outAt);
  const cx = x ?? headX + (side === "right" ? 590 : -590), top = y ?? headY - 150;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top, width: w, display: "flex", flexDirection: "column", gap: 16, fontFamily: theme.sans, opacity: 1 - out }}>
      {items.map((it, i) => <Bubble key={i} {...it} />)}
    </div>
  );
};
const Bubble: React.FC<{ text: string; at: number; me?: boolean }> = ({ text, at, me }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 12, stiffness: 180, mass: 0.7 } });
  if (p <= 0.001) return null;
  return (
    <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "88%", padding: "18px 28px 20px", fontSize: 38, fontWeight: 500, lineHeight: 1.2, letterSpacing: -0.4,
      borderRadius: 34, borderBottomLeftRadius: me ? 34 : 8, borderBottomRightRadius: me ? 8 : 34, background: me ? theme.emBg : "rgba(255,255,255,0.96)", color: me ? theme.emText : theme.ink,
      boxShadow: "0 18px 44px rgba(0,0,0,0.32)", transform: `scale(${0.4 + 0.6 * p})`, transformOrigin: me ? "right bottom" : "left bottom", opacity: Math.min(1, p * 2) }}>
      <Rich text={text} on="white" />
    </div>
  );
};

/* ------------------------------------------------------------------ ArrowNote */
/** A short label with a drawn arrow pointing at something in frame (screen px). */
export const ArrowNote: React.FC<{ text: string; at: number; outAt?: number; from: { x: number; y: number }; to: { x: number; y: number }; bend?: number }> = ({ text, at, outAt, from, to, bend = 0.28 }) => {
  const out = useOut(outAt);
  const lab = usePop(at, 16) * (1 - out);
  const draw = useRamp(at + 0.15, 0.4) * (1 - out);
  if (lab <= 0) return null;
  const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
  const dx = to.x - from.x, dy = to.y - from.y;
  const cx = mx - dy * bend, cy = my + dx * bend; // control point off the straight line → a curve
  const ang = (Math.atan2(to.y - cy, to.x - cx) * 180) / Math.PI;
  return (
    <AbsoluteFill style={{ fontFamily: theme.sans }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.45))" }}>
        <path d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <g transform={`translate(${to.x}, ${to.y}) rotate(${ang})`} opacity={draw > 0.92 ? 1 : 0}>
          <path d="M -30 -17 L 2 0 L -30 17" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: from.x, top: from.y, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * lab})`, opacity: Math.min(1, lab * 1.6) }}>
        <div style={{ ...whitePill, padding: "12px 28px 14px", borderRadius: 999, fontSize: 40, fontWeight: 600, whiteSpace: "nowrap", letterSpacing: -0.5 }}><Rich text={text} on="white" /></div>
      </div>
    </AbsoluteFill>
  );
};

export { Em };
