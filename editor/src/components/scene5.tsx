// Scene 5 components. RocketBrief = an ORIGINAL diagram of what the rocket prompt asks
// for (launch → stage separation → orbit). It visualises the PROMPT, not either model's
// output (it is titled "What I asked for" and drawn in the neutral house style).
import React from "react";
import { interpolate } from "remotion";
import { theme } from "../theme";
import { blurIn, usePop, useSec } from "../lib/anim";
import { Kicker, Pill, Stage, Title, WhiteCard } from "./primitives";

const INK = theme.ink;
const SOFT = "rgba(10,10,10,0.14)";

/** Simple flat rocket (nose up), drawn around (0,0) = base centre. */
const Rocket: React.FC<{ flame?: number; upperOnly?: boolean; t: number }> = ({ flame = 0, upperOnly, t }) => {
  const flick = 1 + 0.12 * Math.sin(t * 40);
  return (
    <g>
      {flame > 0 && (
        <path d={`M -14 0 Q 0 ${70 * flame * flick} 14 0 Z`} fill="rgba(10,10,10,0.18)" />
      )}
      {!upperOnly && <rect x={-16} y={-58} width={32} height={58} rx={6} fill={INK} />}
      {!upperOnly && <path d="M -16 -14 L -30 0 L -16 0 Z M 16 -14 L 30 0 L 16 0 Z" fill={INK} />}
      <g transform={upperOnly ? "translate(0,58)" : undefined}>
        <rect x={-14} y={-118} width={28} height={56} rx={5} fill="#fff" stroke={INK} strokeWidth={4} />
        <path d="M -14 -118 Q 0 -150 14 -118 Z" fill={INK} />
        <circle cx={0} cy={-96} r={6} fill="none" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

const Panel: React.FC<{ n: number; label: string; at: number; children: (t: number) => React.ReactNode }> = ({ n, label, at, children }) => {
  const t = useSec();
  const p = usePop(at, 15);
  const lit = t >= at;
  const local = Math.max(0, t - at);
  return (
    <div style={{ width: 470, opacity: lit ? Math.min(1, p * 1.4) : 0.28, transform: `translateY(${(1 - Math.min(1, lit ? p : 0)) * 30}px) scale(${lit ? 0.94 + 0.06 * p : 0.94})` }}>
      <WhiteCard ring={lit ? "accent" : null} style={{ height: 420, overflow: "hidden", padding: 0, position: "relative" }}>
        <svg width={470} height={420} viewBox="0 0 470 420">{children(local)}</svg>
      </WhiteCard>
      <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 16, justifyContent: "center", fontSize: 40, fontWeight: 600 }}>
        <div style={{ width: 52, height: 52, borderRadius: 99, background: lit ? theme.emBg : SOFT, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>{n}</div>
        {label}
      </div>
    </div>
  );
};

export const RocketBrief: React.FC<{
  steps: { launch: number; separate: number; orbit: number };
  labelPill?: number;
}> = ({ steps, labelPill = 999 }) => {
  const t = useSec();
  const pp = usePop(labelPill, 15);
  const arrow = (at: number) => {
    const k = interpolate(t, [at - 0.1, at + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <svg width={70} height={40} style={{ marginTop: 190, opacity: 0.25 + 0.75 * k }}>
        <line x1={6} y1={20} x2={6 + 50 * k} y2={20} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        {k > 0.9 && <path d="M 48 10 L 60 20 L 48 30" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
    );
  };
  return (
    <Stage>
      <Kicker text="What I asked for" at={0} top={56} />
      <Title text="Launch → **separation** → orbit" at={0.1} top={130} size={76} />
      <div style={{ position: "absolute", top: 290, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "flex-start", gap: 18 }}>
        <Panel n={1} label="Launch" at={steps.launch}>
          {(l) => {
            const rise = interpolate(l, [0.3, 3], [0, 230], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => x * x });
            return (
              <g>
                <line x1={60} y1={370} x2={410} y2={370} stroke={INK} strokeWidth={4} strokeLinecap="round" />
                <rect x={205} y={370} width={60} height={14} rx={3} fill={SOFT} />
                {[0, 1, 2, 3, 4].map((i) => {
                  const r = interpolate(l, [0.3 + i * 0.25, 1.5 + i * 0.25], [0, 30 + i * 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                  return <circle key={i} cx={235 + (i % 2 ? 1 : -1) * (20 + i * 12)} cy={360 - i * 4} r={r} fill="rgba(10,10,10,0.07)" />;
                })}
                <g transform={`translate(235, ${368 - rise})`}><Rocket t={l} flame={l > 0.2 ? 1 : 0} /></g>
              </g>
            );
          }}
        </Panel>
        {arrow(steps.separate)}
        <Panel n={2} label="Stage separation" at={steps.separate}>
          {(l) => {
            const sep = interpolate(l, [0.4, 2.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <g>
                <g transform={`translate(235, ${300 - sep * 70})`}><Rocket t={l} upperOnly flame={sep > 0 ? 0.8 : 0} /></g>
                <g transform={`translate(${235 + sep * 30}, ${300 + sep * 110}) rotate(${sep * 35})`}>
                  <rect x={-16} y={-58} width={32} height={58} rx={6} fill={INK} opacity={1 - sep * 0.4} />
                  <path d="M -16 -14 L -30 0 L -16 0 Z M 16 -14 L 30 0 L 16 0 Z" fill={INK} opacity={1 - sep * 0.4} />
                </g>
                {sep > 0.05 && <path d={`M ${205} ${300 - sep * 10} l -18 6 M ${265} ${300 - sep * 10} l 18 6`} stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.5} />}
              </g>
            );
          }}
        </Panel>
        {arrow(steps.orbit)}
        <Panel n={3} label="Orbit" at={steps.orbit}>
          {(l) => {
            const draw = interpolate(l, [0.1, 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const a = -Math.PI / 2 + l * 1.6;
            const R = 140;
            const C = 2 * Math.PI * R;
            const x = 235 + R * Math.cos(a), y = 210 + R * Math.sin(a);
            return (
              <g>
                <circle cx={235} cy={210} r={R} fill="none" stroke={INK} strokeWidth={3} strokeDasharray={`${C * draw} ${C}`} transform="rotate(-90 235 210)" opacity={0.35} />
                <circle cx={235} cy={210} r={78} fill={INK} />
                <path d="M 190 180 q 20 -18 40 -4 q 14 12 34 2 M 200 240 q 24 10 46 -6" stroke="rgba(255,255,255,0.45)" strokeWidth={6} fill="none" strokeLinecap="round" />
                {draw > 0.5 && (
                  <g transform={`translate(${x}, ${y}) rotate(${(a * 180) / Math.PI + 180}) scale(0.42) translate(0, 60)`}>
                    <Rocket t={l} upperOnly />
                  </g>
                )}
              </g>
            );
          }}
        </Panel>
      </div>
      <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center", ...blurIn(pp, 12) }}>
        <Pill text="+ a **short label** for each step" size={36} />
      </div>
    </Stage>
  );
};
