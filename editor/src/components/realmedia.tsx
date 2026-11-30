// Components for REAL material: official photos, recreated charts from published
// data, and proof screenshots. Rule: every number shown comes from a cited source.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useVideoConfig } from "remotion";
import { theme, tones, Tone } from "../theme";
import { blurIn, usePop, useRamp, useSec } from "../lib/anim";
import { Glass, Logo, Pill, Rich, Stage, Title } from "./primitives";

/** Small "Source: …" tag, bottom-left. */
// Creator rule: sources are NOT shown on screen (clunky). The `source` props stay as
// metadata so they can be listed in the video description.
export const SourceTag: React.FC<{ text: string; at?: number; dark?: boolean }> = () => null;
export const SourceTagVisible: React.FC<{ text: string; at?: number; dark?: boolean }> = ({ text, at = 0.3, dark }) => {
  const p = usePop(at, 18);
  return (
    <div style={{ position: "absolute", left: 60, bottom: 50, fontFamily: theme.sans, ...blurIn(p, 6) }}>
      <div style={{ padding: "10px 20px", borderRadius: 999, fontSize: 24, fontWeight: 500, background: dark ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.85)", color: dark ? "rgba(255,255,255,0.85)" : theme.textSoft, backdropFilter: "blur(12px)", border: `1px solid ${dark ? "rgba(255,255,255,0.15)" : theme.glassBorder}` }}>
        {text}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ PhotoCutIn */
/** Full-bleed real image with a slow push-in. */
export const PhotoCutIn: React.FC<{ src: string; dur: number; source: string; caption?: { text: string; at: number }; zoom?: [number, number]; focus?: string }> = ({
  src, dur, source, caption, zoom = [1.04, 1.14], focus = "50% 50%",
}) => {
  const t = useSec();
  const s = interpolate(t, [0, dur], zoom, { easing: Easing.inOut(Easing.quad) });
  const cp = usePop(caption?.at ?? 999, 16);
  return (
    <AbsoluteFill style={{ background: "black", overflow: "hidden" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s})`, transformOrigin: focus }} />
      {caption && (
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 110 }}>
          <div style={blurIn(cp, 12)}><Pill text={caption.text} size={40} /></div>
        </AbsoluteFill>
      )}
      <SourceTag text={source} dark />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ ProofShot */
/** Real page screenshot in a browser frame; push-in toward `focus`, highlight box on cue. */
export const ProofShot: React.FC<{
  src: string; url: string; dur: number; imgW: number; imgH: number;
  crop: { x: number; y: number; w: number; h: number };   // region of the screenshot to show (px)
  highlight?: { x: number; y: number; w: number; h: number; at: number }; // in screenshot px
  source?: string;
}> = ({ src, url, dur, imgW, crop, highlight, source }) => {
  const t = useSec();
  const enterP = usePop(0, 16);
  const frameW = 1500, frameH = 860;
  const scale = frameW / crop.w;
  const push = interpolate(t, [0, dur], [1, 1.06], { easing: Easing.inOut(Easing.quad) });
  const hl = useRamp(highlight?.at ?? 999, 0.45);
  return (
    <Stage>
      <div style={{ position: "absolute", left: (1920 - frameW) / 2, top: 120, width: frameW, ...blurIn(enterP, 30) }}>
        <Glass style={{ borderRadius: 26, overflow: "hidden", background: "#fff" }}>
          <div style={{ height: 56, display: "flex", alignItems: "center", gap: 10, padding: "0 22px", borderBottom: `1px solid ${theme.glassBorder}`, background: "#FAFAFA" }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 99, background: "rgba(10,10,10,0.14)" }} />)}
            <div style={{ marginLeft: 22, flex: 1, height: 34, borderRadius: 10, background: "rgba(10,10,10,0.05)", display: "flex", alignItems: "center", padding: "0 16px", fontSize: 21, color: theme.textSoft, fontFamily: theme.sans }}>{url}</div>
          </div>
          <div style={{ width: frameW, height: frameH, overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", left: -crop.x * scale, top: -crop.y * scale, width: imgW * scale, transform: `scale(${push})`, transformOrigin: `${((crop.x + crop.w / 2) / imgW) * 100}% ${crop.y * scale + frameH / 2}px` }}>
              <Img src={staticFile(src)} style={{ width: "100%", display: "block" }} />
              {highlight && (
                <div style={{ position: "absolute", left: highlight.x * scale - 10, top: highlight.y * scale - 6, width: (highlight.w * scale + 20) * hl, height: highlight.h * scale + 12, background: "rgba(255, 214, 10, 0.38)", borderRadius: 8, mixBlendMode: "multiply" }} />
              )}
            </div>
          </div>
        </Glass>
      </div>
      {source && <SourceTag text={source} />}
    </Stage>
  );
};

/* ------------------------------------------------------------------ DataChart */
export type Series = {
  name: string; tone?: Tone; color?: string; points: { x: number; y: number; label?: string }[];
  drawAt: number; drawDur?: number; dim?: boolean;
};
/** Animated line/scatter chart recreated from published data. */
export const DataChart: React.FC<{
  title: string; kicker?: string; source: string;
  x: { label: string; min: number; max: number; ticks: number[]; fmt?: (v: number) => string };
  y: { label: string; min: number; max: number; ticks: number[] };
  series: Series[];
  callouts?: { series: number; index: number; text: string; at: number; side?: "top" | "bottom" }[];
  at?: number;
}> = ({ title, kicker, source, x, y, series, callouts = [], at = 0 }) => {
  const { fps } = useVideoConfig();
  const t = useSec();
  const W = 1560, H = 640, L = 120, B = 90, R = 40, T = 30;
  const px = (v: number) => L + ((v - x.min) / (x.max - x.min)) * (W - L - R);
  const py = (v: number) => H - B - ((v - y.min) / (y.max - y.min)) * (H - B - T);
  const axes = useRamp(at + 0.1, 0.5);
  void fps;
  return (
    <Stage>
      <Title text={title} at={at} top={70} size={70} />
      {kicker && <div style={{ position: "absolute", top: 165, left: 0, right: 0, textAlign: "center", fontSize: 30, fontWeight: 500, color: theme.textSoft, opacity: axes }}>{kicker}</div>}
      {/* legend */}
      <div style={{ position: "absolute", top: 225, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 36 }}>
        {series.map((s, i) => {
          const p = interpolate(t, [s.drawAt - 0.1, s.drawAt + 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const c = s.color ?? (s.tone ? tones[s.tone].color : theme.text);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 30, fontWeight: 600, color: s.dim ? theme.textSoft : theme.text, opacity: 0.25 + 0.75 * p }}>
              {s.tone && tones[s.tone].logo ? <Logo tone={s.tone} size={34} /> : <div style={{ width: 18, height: 18, borderRadius: 99, background: c }} />}
              {s.name}
            </div>
          );
        })}
      </div>
      <Glass style={{ position: "absolute", left: (1920 - W) / 2, top: 300, width: W, height: H, padding: 0, background: "rgba(255,255,255,0.75)" }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, fontFamily: theme.sans }}>
          {y.ticks.map((v) => (
            <g key={v} opacity={axes}>
              <line x1={L} x2={W - R} y1={py(v)} y2={py(v)} stroke="rgba(10,10,10,0.07)" strokeWidth={1.5} />
              <text x={L - 20} y={py(v) + 9} textAnchor="end" fontSize={26} fill={theme.textSoft}>{v}</text>
            </g>
          ))}
          {x.ticks.map((v) => (
            <text key={v} x={px(v)} y={H - B + 42} textAnchor="middle" fontSize={26} fill={theme.textSoft} opacity={axes}>{x.fmt ? x.fmt(v) : v}</text>
          ))}
          <text x={(L + W - R) / 2} y={H - 16} textAnchor="middle" fontSize={26} fontWeight={600} fill={theme.text} opacity={axes}>{x.label}</text>
          <text transform={`translate(34, ${(T + H - B) / 2}) rotate(-90)`} textAnchor="middle" fontSize={26} fontWeight={600} fill={theme.text} opacity={axes}>{y.label}</text>
          {series.map((s, si) => {
            const c = s.color ?? (s.tone ? tones[s.tone].color : theme.text);
            const d = s.points.map((p, i) => `${i ? "L" : "M"} ${px(p.x)} ${py(p.y)}`).join(" ");
            const prog = interpolate(t, [s.drawAt, s.drawAt + (s.drawDur ?? 1.1)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
            return (
              <g key={si} opacity={s.dim ? 0.35 : 1}>
                <path d={d} fill="none" stroke={c} strokeWidth={s.dim ? 4 : 6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />
                {s.points.map((p, i) => {
                  const appear = interpolate(prog, [i / Math.max(1, s.points.length - 1) - 0.02, i / Math.max(1, s.points.length - 1) + 0.06], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                  if (prog <= 0) return null;
                  return <circle key={i} cx={px(p.x)} cy={py(p.y)} r={(s.dim ? 8 : 11) * appear} fill="#fff" stroke={c} strokeWidth={5} />;
                })}
              </g>
            );
          })}
        </svg>
        {callouts.map((c, i) => <Callout key={i} {...c} s={series[c.series]} px={px} py={py} />)}
      </Glass>
      <SourceTag text={source} at={at + 0.6} />
    </Stage>
  );
};
const Callout: React.FC<{ s: Series; index: number; text: string; at: number; side?: "top" | "bottom"; px: (v: number) => number; py: (v: number) => number }> = ({ s, index, text, at, side = "top", px, py }) => {
  const p = usePop(at, 14);
  const pt = s.points[index];
  const c = s.color ?? (s.tone ? tones[s.tone].color : theme.text);
  const x = px(pt.x), y = py(pt.y);
  return (
    <>
      <div style={{ position: "absolute", left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 99, border: `3px solid ${c}`, opacity: p * (1 - Math.max(0, p - 1)), transform: `scale(${0.6 + 0.6 * p})` }} />
      <div style={{ position: "absolute", left: x, top: side === "top" ? y - 92 : y + 34, transform: `translateX(-50%) scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 1.4) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontSize: 30, fontWeight: 600, whiteSpace: "nowrap", fontFamily: theme.sans }}>
          {s.tone && tones[s.tone].logo && <Logo tone={s.tone} size={28} />}
          <Rich text={text} />
        </div>
      </div>
    </>
  );
};
