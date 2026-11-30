import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { theme, tones, Tone } from "../theme";
import { blurIn, usePop } from "../lib/anim";

type On = "blue" | "white";

/** Rich text: **keyword** → emphasis, {neon|text} / {claude|text} → contender color.
 *  `on` = what surface the text sits on (changes which emphasis color reads). */
export const Rich: React.FC<{ text: string; on?: On }> = ({ text, on = "blue" }) => {
  const parts = text.split(/(\*\*[^*]+\*\*|\{[a-z]+\|[^}]+\})/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**")) return <Em key={i}>{p.slice(2, -2)}</Em>;
        const m = p.match(/^\{([a-z]+)\|(.+)\}$/);
        if (m) {
          const t = tones[m[1] as Tone];
          return <span key={i} style={{ color: t ? (on === "blue" ? t.light : t.color) : undefined }}>{m[2]}</span>;
        }
        return <React.Fragment key={i}>{p}</React.Fragment>;
      })}
    </>
  );
};

/** Emphasis: white text on a black rounded block. */
export const Em: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ background: theme.emBg, color: theme.emText, padding: "0.02em 0.22em 0.06em", borderRadius: "0.18em", margin: "0 0.04em", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{children}</span>
);

/** Real brand logo from public/logos. */
export const Logo: React.FC<{ tone?: Tone; src?: string; size: number; style?: React.CSSProperties }> = ({ tone, src, size, style }) => {
  const file = src ?? (tone ? tones[tone].logo : "");
  if (!file) return null;
  return <Img src={staticFile(file)} style={{ width: size, height: size, objectFit: "contain", ...style }} />;
};

/** Full-screen stage: warm white, faint dot grid, soft center light. */
export const Stage: React.FC<{ children: React.ReactNode; light?: "center" | "top-right" | "left" }> = ({ children, light = "center" }) => {
  const pos = { center: "50% 42%", "top-right": "75% 15%", left: "25% 40%" }[light];
  return (
    <AbsoluteFill style={{ background: theme.stage, fontFamily: theme.sans, color: theme.text, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${theme.dot} 1.6px, transparent 1.6px)`, backgroundSize: "34px 34px" }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 55% at ${pos}, ${theme.stageCenter} 0%, rgba(255,255,255,0.85) 45%, rgba(246,246,244,0) 75%)` }} />
      {children}
    </AbsoluteFill>
  );
};

export const Title: React.FC<{ text: string; at?: number; size?: number; top?: number }> = ({ text, at = 0, size = 84, top = 110 }) => {
  const p = usePop(at, 18);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontSize: size, fontWeight: 600, letterSpacing: -2, lineHeight: 1.08, ...blurIn(p) }}>
      <Rich text={text} />
    </div>
  );
};

export const Kicker: React.FC<{ text: string; at?: number; top?: number }> = ({ text, at = 0, top = 60 }) => {
  const p = usePop(at);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", ...blurIn(p, 8) }}>
      <Glass style={{ padding: "12px 26px", borderRadius: 999, fontSize: 28, fontWeight: 500, color: theme.text }}>{text}</Glass>
    </div>
  );
};

/** Frosted "liquid glass" surface. */
export const Glass: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties; glow?: Tone | null }> = ({ children, style, glow }) => (
  <div
    style={{
      background: theme.glass,
      backdropFilter: theme.glassBlur,
      WebkitBackdropFilter: theme.glassBlur,
      border: `1.5px solid ${glow ? tones[glow].color : theme.glassBorder}`,
      boxShadow: `inset 0 1.5px 0 rgba(255,255,255,1), ${glow ? `0 0 40px ${tones[glow].soft},` : ""} 0 20px 50px rgba(10,10,10,0.08)`,
      borderRadius: theme.radius,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Solid white card (content). */
export const WhiteCard: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties; ring?: Tone | null }> = ({ children, style, ring }) => (
  <div
    style={{
      background: theme.white, color: theme.ink, borderRadius: theme.radius,
      border: `1.5px solid ${ring ? tones[ring].color : "rgba(10,10,10,0.06)"}`,
      boxShadow: `${ring ? `0 0 0 4px ${tones[ring].soft},` : ""} ${theme.shadow}`,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Empty slot waiting to be filled (faint glass). */
export const Slot: React.FC<{ label?: string; style?: React.CSSProperties }> = ({ label, style }) => (
  <div style={{ borderRadius: theme.radius, background: theme.slot, border: `1.5px dashed ${theme.slotBorder}`, padding: 26, fontSize: 40, fontWeight: 500, color: "rgba(10,10,10,0.22)", ...style }}>
    {label}
  </div>
);

/** Back-compat alias used by graphics: card → white card, active → ring. */
export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; active?: Tone | null }> = ({ children, style, active }) => (
  <WhiteCard style={style} ring={active}>{children}</WhiteCard>
);

/** Glass window chrome, so graphics feel like one app. */
export const Window: React.FC<{ title: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ title, children, style }) => (
  <Glass style={{ overflow: "hidden", borderRadius: 32, ...style }}>
    <div style={{ height: 58, display: "flex", alignItems: "center", padding: "0 24px", borderBottom: `1px solid ${theme.glassBorder}` }}>
      {[0, 1, 2].map((c) => (
        <div key={c} style={{ width: 15, height: 15, borderRadius: 99, background: "rgba(10,10,10,0.14)", marginRight: 9 }} />
      ))}
      <div style={{ flex: 1, textAlign: "center", fontSize: 24, fontWeight: 500, color: theme.textSoft, marginRight: 70 }}>{title}</div>
    </div>
    {children}
  </Glass>
);

/** Model identity chip: white pill + contender dot — same everywhere in the video. */
export const ModelChip: React.FC<{ tone: Tone; label?: string; size?: number }> = ({ tone, label, size = 30 }) => (
  <div
    style={{
      display: "inline-flex", alignItems: "center", gap: size * 0.4, padding: `${size * 0.32}px ${size * 0.7}px ${size * 0.32}px ${size * 0.5}px`,
      borderRadius: 999, background: theme.white, boxShadow: theme.shadow, border: `1.5px solid ${theme.glassBorder}`,
      fontSize: size, fontWeight: 600, color: theme.ink, whiteSpace: "nowrap",
    }}
  >
    {tones[tone].logo ? <Logo tone={tone} size={size * 1.05} /> : <div style={{ width: size * 0.62, height: size * 0.62, borderRadius: 99, background: tones[tone].color }} />}
    {label ?? tones[tone].label}
  </div>
);

/** Frosted white pill: captions, labels, list items over footage or stage. */
export const Pill: React.FC<{ text: string; tone?: Tone; icon?: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({
  text, tone = "accent", icon, size = 34, style,
}) => (
  <div
    style={{
      display: "inline-flex", alignItems: "center", gap: 16, padding: `${size * 0.34}px ${size * 0.8}px ${size * 0.34}px ${icon ? size * 0.36 : size * 0.8}px`,
      borderRadius: 999, background: "rgba(255,255,255,0.9)", backdropFilter: theme.glassBlur, WebkitBackdropFilter: theme.glassBlur,
      border: "1.5px solid rgba(255,255,255,1)", boxShadow: "0 16px 40px rgba(10,10,10,0.18)",
      fontSize: size, fontWeight: 500, color: theme.ink, whiteSpace: "nowrap", ...style,
    }}
  >
    {icon && (
      <div style={{ width: size * 1.1, height: size * 1.1, borderRadius: 99, background: tones[tone].color, display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>
        {icon}
      </div>
    )}
    <span><Rich text={text} on="white" /></span>
  </div>
);

/** Callout: small glass tag connected by a thin line (clean replacement for handwriting). */
export const Scribble: React.FC<{ text: string; at: number; x: number; y: number; arrow?: "down" | "left" | "right" | "none"; color?: string }> = ({
  text, at, x, y, arrow = "down",
}) => {
  const p = usePop(at, 18);
  const line = { down: { w: 2, h: 70, mt: 6 }, left: { w: 70, h: 2, mt: 0 }, right: { w: 70, h: 2, mt: 0 }, none: { w: 0, h: 0, mt: 0 } }[arrow];
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: arrow === "down" ? "column" : "row-reverse", alignItems: "center", ...blurIn(p, 8) }}>
      <Glass style={{ padding: "12px 24px", borderRadius: 999, fontSize: 32, fontWeight: 500, whiteSpace: "nowrap" }}>{text}</Glass>
      {arrow !== "none" && (
        <div style={{ width: line.w * (arrow === "down" ? 1 : p), height: line.h * (arrow === "down" ? p : 1), marginTop: line.mt, background: theme.text, borderRadius: 2, display: "flex", alignItems: "flex-end", justifyContent: arrow === "left" ? "flex-start" : "center" }}>
          <div style={{ width: 12, height: 12, borderRadius: 99, background: theme.text, margin: arrow === "down" ? "0 0 -6px 0" : "-5px 0 0 -6px" }} />
        </div>
      )}
    </div>
  );
};
