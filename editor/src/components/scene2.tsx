// Scene 2 bespoke graphics: Google's benchmark table (rebuilt so it animates),
// the long-document gap bars, and the cost-per-task bars.
// All numbers come from Google's published chart / Artificial Analysis (see scene2.tsx).
import React from "react";
import { interpolate } from "remotion";
import { theme, tones } from "../theme";
import { blurIn, enter, useCount, usePop, useRamp, useSec } from "../lib/anim";
import { Glass, Logo, Rich, Stage, Title, WhiteCard } from "./primitives";

/* ------------------------------------------------------------------ BenchTable */
export type BenchRow = { name: string; neon: number; claude: number; pct?: boolean };

const BenchCell: React.FC<{ v: number; pct?: boolean; win: number; tone: "neon" | "claude" }> = ({ v, pct, win, tone }) => (
  <div style={{ width: 190, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
    <div style={{ position: "absolute", inset: "6px 10px", borderRadius: 14, background: tones[tone].soft, border: `2px solid ${tones[tone].color}`, opacity: win }} />
    <div style={{ position: "relative", fontSize: 34, fontWeight: win > 0.5 ? 600 : 500, color: theme.ink, fontVariantNumeric: "tabular-nums" }}>
      {v.toFixed(pct === false ? 0 : 1)}{pct === false ? "" : "%"}
    </div>
  </div>
);

const BenchRowEl: React.FC<{ r: BenchRow; at: number; winsAt: number; claudeAt: number; marginAt: number; last: boolean }> = ({ r, at, winsAt, claudeAt, marginAt, last }) => {
  const p = usePop(at, 16);
  const neonWins = r.neon > r.claude;
  const wins = useRamp(winsAt, 0.35);
  const cl = useRamp(claudeAt, 0.35);
  const mg = usePop(marginAt, 14);
  const dim = neonWins ? 1 - 0.62 * cl : 1;
  const d = Math.abs(r.claude - r.neon).toFixed(1);
  return (
    <div style={{ height: 68, display: "flex", alignItems: "center", borderBottom: last ? undefined : `1.5px solid ${theme.glassBorder}`, opacity: Math.min(1, p * 1.3) * dim, transform: `translateY(${(1 - p) * 14}px)` }}>
      <div style={{ flex: 1, paddingLeft: 28, paddingRight: 12, fontSize: 31, fontWeight: 500, color: theme.ink, whiteSpace: "nowrap", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {r.name}
        {!neonWins && mg > 0 && (
          <div style={{ padding: "5px 14px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontSize: 25, fontWeight: 600, ...blurIn(mg, 6) }}>+{d}</div>
        )}
      </div>
      <BenchCell v={r.neon} pct={r.pct} tone="neon" win={neonWins ? wins : 0} />
      <BenchCell v={r.claude} pct={r.pct} tone="claude" win={neonWins ? 0 : cl} />
    </div>
  );
};

/** Two-column rebuild of Google's benchmark table (Neon vs Opus columns only).
 *  rows cascade in from `rowsAt`; Neon's wins light at `winsAt`; at `claudeAt` everything
 *  except Claude's wins dims; at `marginAt` the margins appear as chips. */
export const BenchTable: React.FC<{
  title: string; rows: BenchRow[]; rowsAt: number; winsAt: number; claudeAt: number; marginAt: number;
  tallies: { text: string; at: number }[];
}> = ({ title, rows, rowsAt, winsAt, claudeAt, marginAt, tallies }) => {
  const half = Math.ceil(rows.length / 2);
  const cols = [rows.slice(0, half), rows.slice(half)];
  const hp = usePop(rowsAt - 0.3, 16);
  const t = useSec();
  const cur = [...tallies].reverse().find((x) => t >= x.at);
  const curIdx = cur ? tallies.indexOf(cur) : -1;
  return (
    <Stage>
      <Title text={title} at={0} top={56} size={70} />
      <div style={{ position: "absolute", top: 160, left: 0, right: 0, height: 64, display: "flex", justifyContent: "center" }}>
        {tallies.map((x, i) => (
          <TallyChip key={i} text={x.text} at={x.at} visible={i === curIdx} />
        ))}
      </div>
      <div style={{ position: "absolute", top: 250, left: 70, right: 70, display: "flex", gap: 40 }}>
        {cols.map((col, ci) => (
          <Glass key={ci} style={{ flex: 1, padding: "8px 0 10px", overflow: "visible", ...enter(hp, 20) }}>
            <div style={{ height: 70, display: "flex", alignItems: "center", borderBottom: `2px solid rgba(10,10,10,0.14)` }}>
              <div style={{ flex: 1, paddingLeft: 28, fontSize: 24, fontWeight: 600, letterSpacing: 2, color: theme.textSoft }}>BENCHMARK</div>
              <div style={{ width: 190, display: "flex", justifyContent: "center" }}><Logo tone="neon" size={44} /></div>
              <div style={{ width: 190, display: "flex", justifyContent: "center" }}><Logo tone="claude" size={44} /></div>
            </div>
            {col.map((r, ri) => (
              <BenchRowEl key={ri} r={r} at={rowsAt + (ci * half + ri) * 0.11} winsAt={winsAt + (ci * half + ri) * 0.04} claudeAt={claudeAt} marginAt={marginAt} last={ri === col.length - 1} />
            ))}
          </Glass>
        ))}
      </div>
    </Stage>
  );
};
const TallyChip: React.FC<{ text: string; at: number; visible: boolean }> = ({ text, at, visible }) => {
  const p = usePop(at, 15);
  if (!visible) return null;
  return (
    <div style={{ position: "absolute", ...blurIn(p, 10) }}>
      <div style={{ padding: "12px 30px", borderRadius: 999, background: "rgba(255,255,255,0.95)", border: `1.5px solid ${theme.glassBorder}`, boxShadow: theme.shadow, fontSize: 34, fontWeight: 600, display: "flex", alignItems: "center", gap: 14, whiteSpace: "nowrap" }}>
        <Rich text={text} on="white" />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ GapBars */
/** Two horizontal bars (percent scores) that grow on their spoken numbers, plus a gap chip. */
export const GapBars: React.FC<{
  title: string; sub?: { text: string; at: number };
  bars: { tone: "neon" | "claude"; label: string; value: number; at: number }[];
  gap?: { text: string; at: number };
}> = ({ title, sub, bars, gap }) => {
  const sp = usePop(sub?.at ?? 999, 16);
  const gp = usePop(gap?.at ?? 999, 14);
  const TRACK = 880;
  return (
    <Stage>
      <Title text={title} at={0} top={120} size={80} />
      {sub && <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center", fontSize: 36, fontWeight: 500, color: theme.textSoft, ...blurIn(sp, 8) }}>{sub.text}</div>}
      <WhiteCard style={{ position: "absolute", left: 150, right: 150, top: 360, padding: "60px 70px", display: "flex", flexDirection: "column", gap: 56 }}>
        {bars.map((b, i) => <GapBar key={i} {...b} track={TRACK} labelAt={sub?.at ?? b.at - 0.4} />)}
        {gap && (
          <div style={{ position: "absolute", right: 60, top: -32, padding: "12px 28px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontSize: 36, fontWeight: 600, ...blurIn(gp, 10) }}>
            {gap.text}
          </div>
        )}
      </WhiteCard>
    </Stage>
  );
};
const GapBar: React.FC<{ tone: "neon" | "claude"; label: string; value: number; at: number; track: number; labelAt: number }> = ({ tone, label, value, at, track, labelAt }) => {
  const g = useRamp(at, 0.9);
  const v = useCount(at, value, 0.9);
  const lp = usePop(Math.min(labelAt, at - 0.4), 16);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30, ...blurIn(lp, 8) }}>
      <div style={{ width: 330, display: "flex", alignItems: "center", gap: 16, fontSize: 38, fontWeight: 600 }}>
        <Logo tone={tone} size={52} />{label}
      </div>
      <div style={{ width: track, height: 96, borderRadius: 18, background: theme.slot, position: "relative" }}>
        <div style={{ width: track * (value / 100) * g, height: "100%", borderRadius: 18, background: tones[tone].color }} />
        <div style={{ position: "absolute", left: track * (value / 100) * g + 22, top: 0, height: "100%", display: "flex", alignItems: "center", fontSize: 54, fontWeight: 600, letterSpacing: -1.5, fontVariantNumeric: "tabular-nums", opacity: g > 0 ? 1 : 0 }}>
          {v.toFixed(1)}%
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ CostBars */
/** Vertical "price" bars, height ∝ dollars, each rising on its spoken amount. */
export const CostBars: React.FC<{
  title: string; sub?: { text: string; at: number };
  bars: { tone: "neon" | "claude"; label: string; setting: string; value: number; at: number }[];
  max: number;
}> = ({ title, sub, bars, max }) => {
  const sp = usePop(sub?.at ?? 999, 16);
  return (
    <Stage>
      <Title text={title} at={0} top={90} size={80} />
      {sub && <div style={{ position: "absolute", top: 205, left: 0, right: 0, textAlign: "center", fontSize: 36, fontWeight: 500, color: theme.textSoft, ...blurIn(sp, 8) }}>{sub.text}</div>}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 160 }}>
        {bars.map((b, i) => <CostBar key={i} {...b} max={max} labelAt={sub?.at ?? b.at - 0.5} />)}
      </div>
    </Stage>
  );
};
const CostBar: React.FC<{ tone: "neon" | "claude"; label: string; setting: string; value: number; at: number; max: number; labelAt: number }> = ({ tone, label, setting, value, at, max, labelAt }) => {
  const H = 440;
  const g = useRamp(at, 0.9);
  const v = useCount(at, value, 0.9);
  const lp = usePop(Math.min(labelAt, at - 0.5), 16);
  const t = useSec();
  const glow = interpolate(t, [at + 0.9, at + 1.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ width: 380, display: "flex", flexDirection: "column", alignItems: "center", ...blurIn(lp, 10) }}>
      <div style={{ fontSize: 96, fontWeight: 600, letterSpacing: -4, fontVariantNumeric: "tabular-nums", marginBottom: 18, opacity: g > 0 ? 1 : 0 }}>${v.toFixed(2)}</div>
      <div style={{ width: 240, height: H, display: "flex", alignItems: "flex-end", borderRadius: 26, background: theme.slot, border: `1.5px dashed ${theme.slotBorder}` }}>
        <div style={{ width: "100%", height: H * (value / max) * g, borderRadius: 26, background: tones[tone].color, boxShadow: `0 0 ${50 * glow}px ${tones[tone].soft}` }} />
      </div>
      <div style={{ marginTop: 28, display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 600, whiteSpace: "nowrap" }}>
        <Logo tone={tone} size={50} />{label}
      </div>
      <div style={{ marginTop: 8, fontSize: 30, fontWeight: 500, color: theme.textSoft }}>{setting}</div>
    </div>
  );
};
