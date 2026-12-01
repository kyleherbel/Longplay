// Elements that pop in BESIDE the presenter (over the A-roll), After-Effects style:
// springy overshoot, slight rotation settle, soft blur-in. They place themselves
// around the presenter's head (Edit.tsx provides it per project via `face`), so the
// same scene code works for any framing. Pass `x`/`y` (screen px, element centre) to override.
//
//   ShoulderTile    real app logo tile + label           (a product / company is named)
//   ShoulderSwap    one tile, logo swaps per name        (a run of names: "Gmail, Calendar, Drive…")
//   ShoulderCard    tilted real photo drop-in            (a launch image, a person, a place)
//   ShoulderStack   several photos fanning into a pile   ("there were three of these…")
//   ShoulderWindow  mini browser / screen window         (a page or recording, without leaving the face)
//   ShoulderStat    one hero number counting up          (a single number, said in passing)
//   ShoulderBars    2–4 mini bars growing                (a quick comparison, no full chart needed)
//   ShoulderList    short checklist building per phrase  (2–4 conditions / what you get)
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Check, X } from "lucide-react";
import { theme, tones, Tone } from "../theme";
import { useCount, usePop, useSec } from "../lib/anim";
import { usePresenter } from "../lib/presenter";
import { Footage, FootageSlot } from "./builds";
import { Logo, Rich } from "./primitives";

export type Side = "left" | "right";
type Place = { side: Side; x?: number; y?: number };
type Cue = { at: number; outAt?: number };

/** Centre of the free space beside the head for this presenter. */
export const useSlot = ({ side, x, y }: Place, dx = 0, dy = 0) => {
  const { headX, headY } = usePresenter();
  return { cx: x ?? headX + (side === "right" ? 530 + dx : -510 - dx), cy: y ?? headY + 8 + dy };
};

const usePopIn = (at: number, outAt?: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pin = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 11, stiffness: 140, mass: 0.9 } });
  const pout = outAt === undefined ? 0 : spring({ frame: frame - Math.round(outAt * fps), fps, config: { damping: 20, stiffness: 220 } });
  return { pin, pout, p: pin * (1 - pout) };
};

// White "sticker" surface shared by every shoulder element: reads on any footage.
const sticker: React.CSSProperties = {
  background: "rgba(255,255,255,0.95)", border: "1.5px solid rgba(255,255,255,1)",
  boxShadow: "0 30px 70px rgba(0,0,0,0.35), inset 0 2px 0 #fff", backdropFilter: theme.glassBlur, WebkitBackdropFilter: theme.glassBlur,
  color: theme.ink, fontFamily: theme.sans,
};
const micro: React.CSSProperties = { fontSize: 24, fontWeight: 600, letterSpacing: 2.2, textTransform: "uppercase", color: theme.inkSoft };
const labelChip: React.CSSProperties = {
  padding: "8px 20px", borderRadius: 999, background: "rgba(255,255,255,0.94)", color: theme.ink, fontFamily: theme.sans, fontSize: 32, fontWeight: 600,
  whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
};

/** Shared entrance for card-like shoulder elements: pop + overshoot + tilt settle + blur. */
const Pop: React.FC<Place & Cue & { w: number; tilt?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ side, x, y, at, outAt, w, tilt, dx, dy, children }) => {
  const { pin, p } = usePopIn(at, outAt);
  const { cx, cy } = useSlot({ side, x, y }, dx, dy);
  if (p <= 0.001) return null;
  const rest = tilt ?? (side === "right" ? 2 : -2);
  const rot = interpolate(pin, [0, 1], [rest + (side === "right" ? 12 : -12), rest]);
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy, width: w, transform: `translateY(-50%) scale(${0.5 + 0.5 * p}) rotate(${rot}deg)`, opacity: Math.min(1, p * 2), filter: `blur(${(1 - Math.min(1, pin)) * 8}px)` }}>
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ ShoulderTile */
/** Rounded-square app-logo tile + label, popping beside the head. */
export const ShoulderTile: React.FC<Place & Cue & { logo: string; label: string; size?: number }> = ({ logo, label, side, at, outAt, size = 230, x, y }) => {
  const { pin, p } = usePopIn(at, outAt);
  const { cx, cy } = useSlot({ side, x, y });
  if (p <= 0.001) return null;
  const rot = interpolate(pin, [0, 1], [side === "right" ? 14 : -14, 0]);
  return (
    <div style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, width: size, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${0.4 + 0.6 * p}) rotate(${rot}deg)`, opacity: Math.min(1, p * 2), filter: `blur(${(1 - Math.min(1, pin)) * 8}px)` }}>
      <div style={{ ...sticker, width: size, height: size, borderRadius: size * 0.24, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Img src={staticFile(logo)} style={{ width: size * 0.56, height: size * 0.56, objectFit: "contain" }} />
      </div>
      <div style={labelChip}><Rich text={label} on="white" /></div>
    </div>
  );
};

/* ------------------------------------------------------------------ ShoulderSwap */
/** One tile whose logo + label swap on each spoken name (keeps a list of products in one spot). */
export const ShoulderSwap: React.FC<Place & { items: { logo: string; label: string; at: number }[]; outAt?: number; size?: number }> = ({ items, side, outAt, size = 230, x, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { pin, p } = usePopIn(items[0].at, outAt);
  const { cx, cy } = useSlot({ side, x, y });
  if (p <= 0.001) return null;
  let cur = 0;
  for (let i = 0; i < items.length; i++) if (t >= items[i].at) cur = i;
  const sw = cur === 0 ? 1 : spring({ frame: frame - Math.round(items[cur].at * fps), fps, config: { damping: 12, stiffness: 190, mass: 0.7 } });
  const prev = cur > 0 ? items[cur - 1] : undefined;
  const rot = interpolate(pin, [0, 1], [side === "right" ? 14 : -14, 0]);
  const bump = 1 + 0.07 * Math.sin(Math.min(1, sw) * Math.PI);
  const face = (it: { logo: string }, o: number, s: number) => (
    <Img src={staticFile(it.logo)} style={{ position: "absolute", width: size * 0.56, height: size * 0.56, objectFit: "contain", opacity: o, transform: `scale(${s})` }} />
  );
  return (
    <div style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, width: size, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${0.4 + 0.6 * p}) rotate(${rot}deg)`, opacity: Math.min(1, p * 2), filter: `blur(${(1 - Math.min(1, pin)) * 8}px)` }}>
      <div style={{ ...sticker, width: size, height: size, borderRadius: size * 0.24, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", transform: `scale(${bump})` }}>
        {prev && sw < 1 && face(prev, 1 - Math.min(1, sw * 1.6), 1 - 0.3 * sw)}
        {face(items[cur], Math.min(1, sw * 1.6), 0.55 + 0.45 * sw)}
      </div>
      <div style={{ ...labelChip, position: "relative" }}>
        <span style={{ opacity: Math.min(1, sw * 2) }}><Rich text={items[cur].label} on="white" /></span>
      </div>
      {items.length > 1 && (
        <div style={{ display: "flex", gap: 8, marginTop: -4 }}>
          {items.map((_, i) => <div key={i} style={{ width: i === cur ? 22 : 9, height: 9, borderRadius: 99, background: i <= cur ? "#fff" : "rgba(255,255,255,0.45)", boxShadow: "0 2px 8px rgba(0,0,0,0.3)" }} />)}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ ShoulderCard */
/** Tilted real-photo card dropping in beside the head (e.g. an official launch image). */
export const ShoulderCard: React.FC<Place & Cue & { src: string; label?: string; w?: number; h?: number; tilt?: number }> = ({
  src, label, side, at, outAt, w = 640, h = 360, x, y, tilt,
}) => {
  const { pin, p } = usePopIn(at, outAt);
  const slot = useSlot({ side });
  if (p <= 0.001) return null;
  const cx = x ?? slot.cx + (side === "right" ? 110 : -110), cy = y ?? slot.cy + 62;
  const finalTilt = tilt ?? (side === "right" ? 4 : -4);
  const rot = interpolate(pin, [0, 1], [finalTilt * 4, finalTilt]);
  const drop = interpolate(pin, [0, 1], [-120, 0]);
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, transform: `translateY(${drop}px) rotate(${rot}deg) scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 2) }}>
      <div style={{ width: w, height: h, borderRadius: 26, overflow: "hidden", border: "6px solid rgba(255,255,255,0.96)", boxShadow: "0 40px 90px rgba(0,0,0,0.45)" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {label && (
        <div style={{ position: "absolute", left: "50%", bottom: -34, transform: "translateX(-50%)", padding: "10px 24px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontFamily: theme.sans, fontSize: 32, fontWeight: 600, whiteSpace: "nowrap", boxShadow: "0 12px 30px rgba(0,0,0,0.3)" }}>
          {label}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ ShoulderStack */
/** Real photos / screenshots landing on a pile, one per spoken item. The newest sits on top. */
export const ShoulderStack: React.FC<Place & { cards: { src: string; at: number; label?: string }[]; outAt?: number; w?: number; h?: number }> = ({
  cards, side, outAt, w = 520, h = 300, x, y,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slot = useSlot({ side });
  const cx = x ?? slot.cx + (side === "right" ? 70 : -70), cy = y ?? slot.cy + 40;
  const out = outAt === undefined ? 0 : spring({ frame: frame - Math.round(outAt * fps), fps, config: { damping: 20, stiffness: 220 } });
  const tilts = [-6, 4, -2, 6];
  let top = -1;
  cards.forEach((c, i) => { if (frame / fps >= c.at) top = i; });
  return (
    <>
      {cards.map((c, i) => {
        const pin = spring({ frame: frame - Math.round(c.at * fps), fps, config: { damping: 12, stiffness: 150, mass: 0.9 } });
        const p = pin * (1 - out);
        if (p <= 0.001) return null;
        const tilt = tilts[i % tilts.length] * (side === "right" ? 1 : -1);
        const ox = (i - (cards.length - 1) / 2) * 34, oy = i * 26;
        return (
          <div key={i} style={{ position: "absolute", left: cx - w / 2 + ox, top: cy - h / 2 + oy, width: w, transform: `translateY(${(1 - pin) * -140}px) rotate(${interpolate(pin, [0, 1], [tilt * 3.5, tilt])}deg) scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 2) }}>
            <div style={{ width: w, height: h, borderRadius: 24, overflow: "hidden", border: "6px solid rgba(255,255,255,0.97)", boxShadow: "0 30px 70px rgba(0,0,0,0.42)", filter: i < top ? "brightness(0.82)" : undefined }}>
              <Img src={staticFile(c.src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            {c.label && i === top && (
              <div style={{ position: "absolute", left: "50%", bottom: -30, transform: "translateX(-50%)", padding: "9px 22px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontFamily: theme.sans, fontSize: 30, fontWeight: 600, whiteSpace: "nowrap", boxShadow: "0 12px 30px rgba(0,0,0,0.3)" }}>{c.label}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

/* ------------------------------------------------------------------ ShoulderWindow */
/** Mini browser / app window beside the head: a real page (image) or a real recording
 *  (footage slot), slow push-in, optional marker highlight on the line being said.
 *  `highlight` is in fractions of the window content (0–1). */
export const ShoulderWindow: React.FC<Place & Cue & {
  src?: string; footage?: Footage; tone?: Tone; url?: string; label?: string; w?: number; h?: number; tilt?: number; focus?: string;
  highlight?: { x: number; y: number; w: number; h: number; at: number };
}> = ({ src, footage, tone = "neutral", url, label, side, at, outAt, w = 620, h = 388, x, y, tilt, focus = "50% 0%", highlight }) => {
  const t = useSec();
  const hl = interpolate(t, [highlight?.at ?? 1e6, (highlight?.at ?? 1e6) + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = interpolate(t, [at, at + 6], [1, 1.07], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Pop side={side} x={x} y={y} at={at} outAt={outAt} w={w} tilt={tilt ?? (side === "right" ? 3 : -3)} dx={60} dy={50}>
      <div style={{ ...sticker, borderRadius: 24, overflow: "hidden", border: "5px solid rgba(255,255,255,0.97)" }}>
        <div style={{ height: 42, display: "flex", alignItems: "center", gap: 8, padding: "0 16px", background: "#F6F6F4", borderBottom: `1px solid ${theme.glassBorder}` }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 11, height: 11, borderRadius: 99, background: "rgba(10,10,10,0.16)" }} />)}
          {url && <div style={{ marginLeft: 12, flex: 1, height: 26, borderRadius: 8, background: "rgba(10,10,10,0.06)", display: "flex", alignItems: "center", padding: "0 12px", fontSize: 17, fontWeight: 500, color: theme.textSoft, overflow: "hidden", whiteSpace: "nowrap" }}>{url}</div>}
        </div>
        <div style={{ width: w - 10, height: h, overflow: "hidden", position: "relative", background: "#fff" }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: focus }}>
            {src
              ? <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: focus }} />
              : <FootageSlot tone={tone} footage={footage ?? { label: "Screen recording" }} w={w - 10} h={h} />}
            {highlight && (
              <div style={{ position: "absolute", left: `${highlight.x * 100}%`, top: `${highlight.y * 100}%`, width: `${highlight.w * 100 * hl}%`, height: `${highlight.h * 100}%`, background: "rgba(255, 214, 10, 0.42)", borderRadius: 6, mixBlendMode: "multiply" }} />
            )}
          </div>
        </div>
      </div>
      {label && <div style={{ ...labelChip, position: "absolute", left: "50%", bottom: -26, transform: "translateX(-50%)", background: theme.emBg, color: theme.emText }}>{label}</div>}
    </Pop>
  );
};

/* ------------------------------------------------------------------ ShoulderStat */
/** One hero number beside the head, counting up on its word. `bare` drops the card:
 *  a huge white number with its label under it (use for the 2–3 biggest numbers of a video). */
export const ShoulderStat: React.FC<Place & Cue & {
  label: string; value: number; prefix?: string; suffix?: string; decimals?: number; text?: string; sub?: string; logo?: string; tone?: Tone; from?: number; bare?: boolean;
}> = ({ label, value, prefix = "", suffix = "", decimals = 0, text, sub, logo, tone = "accent", from = 0, bare, side, at, outAt, x, y }) => {
  const v = useCount(at + 0.12, value, 0.75, from);
  const shown = text ?? `${prefix}${v.toFixed(decimals)}${suffix}`;
  // `bare`: no card, just a huge white number beside the head with its label under it
  if (bare) {
    const shade = "0 6px 34px rgba(0,0,0,0.6), 0 2px 6px rgba(0,0,0,0.5)";
    return (
      <Pop side={side} x={x} y={y} at={at} outAt={outAt} w={520} tilt={0} dx={20}>
        <div style={{ fontFamily: theme.sans, color: "#fff", textAlign: side === "right" ? "left" : "right", textShadow: shade }}>
          <div style={{ fontSize: 176, fontWeight: 700, letterSpacing: -7, lineHeight: 1, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{shown}</div>
          <div style={{ fontSize: 42, fontWeight: 600, letterSpacing: -0.6, lineHeight: 1.15, marginTop: 6 }}><Rich text={label} /></div>
        </div>
      </Pop>
    );
  }
  return (
    <Pop side={side} x={x} y={y} at={at} outAt={outAt} w={470} dx={20}>
      <div style={{ ...sticker, borderRadius: 36, padding: "26px 34px 28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, ...micro }}>
          {logo && <Img src={staticFile(logo)} style={{ width: 34, height: 34, objectFit: "contain" }} />}
          {label}
        </div>
        <div style={{ fontSize: 132, fontWeight: 600, letterSpacing: -5, lineHeight: 1.04, color: tones[tone].color, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
          {shown}
        </div>
        {sub && <div style={{ fontSize: 30, fontWeight: 500, color: theme.inkSoft, lineHeight: 1.2, marginTop: 4 }}><Rich text={sub} on="white" /></div>}
      </div>
    </Pop>
  );
};

/* ------------------------------------------------------------------ ShoulderBars */
/** 2–4 mini bars beside the head; each bar grows and counts on its own cue. */
export const ShoulderBars: React.FC<Place & Cue & {
  title: string; max?: number; unit?: string; prefix?: string; decimals?: number;
  bars: { label: string; value: number; at: number; tone?: Tone; logo?: string }[];
}> = ({ title, bars, max, unit = "", prefix = "", decimals = 0, side, at, outAt, x, y }) => {
  const top = max ?? Math.max(...bars.map((b) => b.value)) * 1.08;
  return (
    <Pop side={side} x={x} y={y} at={at} outAt={outAt} w={560} dx={40} dy={30}>
      <div style={{ ...sticker, borderRadius: 34, padding: "26px 32px 30px" }}>
        <div style={micro}>{title}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 20 }}>
          {bars.map((b, i) => <Bar key={i} {...b} top={top} unit={unit} prefix={prefix} decimals={decimals} />)}
        </div>
      </div>
    </Pop>
  );
};
const Bar: React.FC<{ label: string; value: number; at: number; tone?: Tone; logo?: string; top: number; unit: string; prefix: string; decimals: number }> = ({ label, value, at, tone = "accent", logo, top, unit, prefix, decimals }) => {
  const v = useCount(at, value, 0.7);
  const shown = usePop(at - 0.05, 18);
  const file = logo ?? tones[tone].logo;
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 30, fontWeight: 600, marginBottom: 8 }}>
        {file ? <Logo src={file} size={32} /> : null}
        <span style={{ flex: 1, whiteSpace: "nowrap" }}>{label}</span>
        <span style={{ fontSize: 38, fontVariantNumeric: "tabular-nums", opacity: Math.min(1, shown * 1.5) }}>{prefix}{v.toFixed(decimals)}{unit}</span>
      </div>
      <div style={{ height: 22, borderRadius: 99, background: "rgba(10,10,10,0.07)", overflow: "hidden" }}>
        <div style={{ width: `${(v / top) * 100}%`, height: "100%", borderRadius: 99, background: tones[tone].color }} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ ShoulderList */
/** Short checklist beside the head. The card shows its title and empty rows at once;
 *  each row fills on its phrase (good = black tick, bad = red cross). */
export const ShoulderList: React.FC<Place & Cue & {
  title: string; items: { text: string; at: number; mood?: "good" | "bad" | "neutral" }[]; w?: number;
}> = ({ title, items, side, at, outAt, x, y, w = 560 }) => (
  <Pop side={side} x={x} y={y} at={at} outAt={outAt} w={w} dx={40} dy={40}>
    <div style={{ ...sticker, borderRadius: 34, padding: "26px 28px 28px" }}>
      <div style={{ ...micro, padding: "0 6px" }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 18 }}>
        {items.map((it, i) => <ListRow key={i} {...it} />)}
      </div>
    </div>
  </Pop>
);
const ListRow: React.FC<{ text: string; at: number; mood?: "good" | "bad" | "neutral" }> = ({ text, at, mood = "good" }) => {
  const p = usePop(at, 15);
  const on = p > 0;
  const bg = mood === "bad" ? theme.negative : theme.emBg;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, minHeight: 64, padding: "8px 16px 8px 10px", borderRadius: 20, boxSizing: "border-box", background: on ? "rgba(10,10,10,0.045)" : "transparent", border: on ? "1.5px solid transparent" : `1.5px dashed ${theme.slotBorder}` }}>
      <div style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 99, background: on ? bg : "transparent", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 0.4 + 0.6 * p : 1})` }}>
        {on && (mood === "bad" ? <X size={26} strokeWidth={3} /> : mood === "good" ? <Check size={26} strokeWidth={3} /> : <div style={{ width: 12, height: 12, borderRadius: 99, background: "#fff" }} />)}
      </div>
      <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: -0.4, lineHeight: 1.15, opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - Math.min(1, p)) * 14}px)` }}>
        <Rich text={text} on="white" />
      </div>
    </div>
  );
};
