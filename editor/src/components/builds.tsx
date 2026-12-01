// Shared components for head-to-head build tests (comparison format).
// Build footage must be the creator's REAL screen recordings. Until provided, a
// clearly labelled placeholder slot is shown — never fabricate a model's output.
import React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, staticFile } from "remotion";
import { Check, ArrowUp } from "lucide-react";
import { theme, tones, Tone } from "../theme";
import { blurIn, usePop, useSec } from "../lib/anim";
import { Em, Logo, ModelChip, Rich, Stage, Title, WhiteCard } from "./primitives";
import { CamFrame } from "../lib/presenter";

type Side = "left" | "right";
/** Face cam for BuildCompare: a round cam on the seam under the two builds, so the presenter
 *  stays on screen while saying "on the left… on the right". Use `cam: SEAM_CAM` on the beat
 *  and `faceCam` on the component (it keeps the captions clear of the cam). */
export const SEAM_CAM: CamFrame = { x: 830, y: 762, w: 260, h: 260, radius: 130, zoom: 0.44, faceAt: { x: 0.5, y: 0.4 }, float: true };
export type Footage = { src?: string; kind?: "video" | "image"; startFrom?: number; label: string };

// Footage registry: label → file in public/. Projects register their real recordings
// once (see projects/<video>/footage.ts) and every slot with that label picks it up.
const REGISTRY: Record<string, string> = {};
export const registerFootage = (m: Record<string, string | undefined>) => {
  for (const [k, v] of Object.entries(m)) if (v) REGISTRY[k] = v;
};

/** A footage slot: real recording if available, otherwise a labelled placeholder. */
export const FootageSlot: React.FC<{ tone: Tone; footage: Footage; w: number; h: number }> = ({ tone, footage: f, w, h }) => {
  const reg = REGISTRY[f.label];
  const footage: Footage = f.src ? f : reg ? { ...f, src: reg, kind: /\.(png|jpe?g|webp)$/i.test(reg) ? "image" : "video" } : f;
  if (footage.src) {
    const style: React.CSSProperties = { width: w, height: h, objectFit: "cover", display: "block" };
    return footage.kind === "image"
      ? <Img src={staticFile(footage.src)} style={style} />
      : <OffthreadVideo src={staticFile(footage.src)} muted startFrom={footage.startFrom ?? 0} style={style} />;
  }
  return (
    <div style={{ width: w, height: h, background: "repeating-linear-gradient(135deg, #F4F4F2 0 22px, #EFEFEC 22px 44px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: theme.sans }}>
      <Logo tone={tone} size={Math.min(110, h * 0.22)} style={{ opacity: 0.9 }} />
      <div style={{ fontSize: Math.max(26, h * 0.06), fontWeight: 600, color: theme.ink }}>{footage.label}</div>
      <div style={{ fontSize: Math.max(20, h * 0.04), fontWeight: 500, color: theme.textSoft, padding: "6px 16px", borderRadius: 999, border: `1.5px dashed ${theme.slotBorder}` }}>screen recording goes here</div>
    </div>
  );
};

/* ------------------------------------------------------------------ BuildCompare */
export const BuildCompare: React.FC<{
  title: string;                       // e.g. "Test 1: **Website**"
  left: { tone: Tone; footage: Footage };
  right: { tone: Tone; footage: Footage };
  focus?: { at: number; side: Side | "both" }[]; // spotlight follows narration
  captions?: { side: Side; text: string; at: number; mood?: "good" | "bad" | "neutral" }[];
  verdict?: { text: string; tone?: Tone; at: number }; // badge on the seam
  at?: number;
  faceCam?: boolean; // leave room on the seam under the panels for the face cam (beat `cam: SEAM_CAM`)
}> = ({ title, left, right, focus = [], captions = [], verdict, at = 0, faceCam }) => {
  const t = useSec();
  // which side is focused now (last focus cue before t)
  let cur: Side | "both" = "both";
  let since = 0;
  for (const f of focus) if (t >= f.at) { cur = f.side; since = f.at; }
  const k = interpolate(t, [since, since + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const W = 840, H = 500;
  const panel = (side: Side, cfg: { tone: Tone; footage: Footage }, idx: number) => {
    const isFocus = cur === "both" || cur === side;
    const dim = isFocus ? 1 : 1 - 0.6 * k;
    const sc = cur === "both" ? 1 : isFocus ? 1 + 0.03 * k : 1 - 0.03 * k;
    const p = usePop(at + 0.1 + idx * 0.15, 15);
    const caps = captions.filter((c) => c.side === side && t >= c.at - 0.05).slice(-3);
    return (
      <div style={{ width: W, opacity: Math.min(1, p * 1.5) * dim, transform: `translateY(${(1 - p) * 40}px) scale(${sc})`, filter: isFocus ? undefined : `saturate(${1 - 0.7 * k})` }}>
        <WhiteCard ring={isFocus && cur !== "both" ? cfg.tone : null} style={{ overflow: "hidden", padding: 0 }}>
          <div style={{ height: 66, display: "flex", alignItems: "center", padding: "0 20px", borderBottom: `1px solid ${theme.glassBorder}`, background: "#FBFBFA" }}>
            <ModelChip tone={cfg.tone} size={26} />
          </div>
          <FootageSlot tone={cfg.tone} footage={cfg.footage} w={W} h={H} />
        </WhiteCard>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 22, minHeight: 60, justifyContent: side === "right" && faceCam ? "flex-end" : "flex-start", ...(faceCam ? (side === "left" ? { paddingRight: 150 } : { paddingLeft: 150 }) : {}) }}>
          {caps.map((c, i) => <CaptionChip key={`${c.text}${i}`} {...c} />)}
        </div>
      </div>
    );
  };
  return (
    <Stage>
      <Title text={title} at={at} top={60} size={72} />
      <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 64 }}>
        {panel("left", left, 0)}
        {panel("right", right, 1)}
      </div>
      {verdict && <VerdictBadge {...verdict} />}
    </Stage>
  );
};
const CaptionChip: React.FC<{ text: string; at: number; mood?: "good" | "bad" | "neutral" }> = ({ text, at, mood = "neutral" }) => {
  const p = usePop(at, 15);
  const dot = mood === "good" ? theme.positive : mood === "bad" ? theme.negative : theme.text;
  return (
    <div style={{ ...blurIn(p, 10), display: "flex", alignItems: "center", gap: 12, padding: "12px 22px", borderRadius: 999, background: "#fff", border: `1.5px solid ${theme.glassBorder}`, boxShadow: "0 10px 26px rgba(10,10,10,0.08)", fontSize: 30, fontWeight: 600, color: theme.ink, fontFamily: theme.sans }}>
      <div style={{ width: 14, height: 14, borderRadius: 99, background: dot }} />
      <span><Rich text={text} on="white" /></span>
    </div>
  );
};
/** Winner badge that stamps onto the seam between two panels. */
export const VerdictBadge: React.FC<{ text: string; tone?: Tone; at: number; top?: number }> = ({ text, tone, at, top = 480 }) => {
  const p = usePop(at, 9);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: "50%", top, transform: `translate(-50%, -50%) scale(${0.3 + 0.7 * p}) rotate(${(1 - p) * -12}deg)`, opacity: Math.min(1, p * 2) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 36px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontSize: 52, fontWeight: 700, fontFamily: theme.sans, boxShadow: "0 30px 70px rgba(10,10,10,0.35)", whiteSpace: "nowrap" }}>
        {tone && tones[tone].logo ? <Logo tone={tone} size={52} /> : null}
        {text}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ ScoreStrip (recurring anchor for build tests) */
export type BuildResult = "neon" | "claude" | "tie" | null;
/** Five build tiles; results fill in as they're decided. `stampIndex` stamps at `stampAt`.
 *  Deliberately shows WHO won each build (no running numbers). */
export const ScoreStrip: React.FC<{
  builds: { icon: React.ReactNode; label: string }[];
  results: BuildResult[];               // results already decided BEFORE this beat
  stamp?: { index: number; result: BuildResult; at: number };
  active?: number;                      // tile to highlight (next/current build)
  title?: string;
  totals?: { at: number; items: { tone?: Tone; label: string; value: string }[] };
  at?: number;
}> = ({ builds, results, stamp, active, title = "The **scoreboard**", totals, at = 0 }) => {
  const sp = usePop(stamp?.at ?? 999, 9);
  const tp = usePop(totals?.at ?? 999, 14);
  return (
    <Stage>
      <Title text={title} at={at} top={110} size={84} />
      <div style={{ position: "absolute", top: 300, left: 110, right: 110, display: "flex", gap: 28 }}>
        {builds.map((b, i) => {
          const res = stamp && stamp.index === i ? (sp > 0 ? stamp.result : null) : results[i];
          const isStamp = stamp && stamp.index === i;
          const isActive = active === i;
          return (
            <WhiteCard key={i} ring={isActive ? "accent" : null} style={{ flex: 1, height: 420, padding: 28, boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: res || isActive || isStamp ? 1 : 0.55 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 70, height: 70, borderRadius: 999, background: theme.emBg, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{b.icon}</div>
                <div style={{ fontSize: 28, fontWeight: 600, color: theme.textSoft }}>0{i + 1}</div>
              </div>
              <div style={{ fontSize: 36, fontWeight: 600, letterSpacing: -0.6, lineHeight: 1.12 }}>{b.label}</div>
              <div style={{ height: 96, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 20, background: res ? (res === "tie" ? "#F1F1EF" : tones[res].soft) : "transparent", border: res ? "none" : `1.5px dashed ${theme.slotBorder}`, transform: isStamp && sp > 0 ? `scale(${0.4 + 0.6 * sp}) rotate(${(1 - sp) * -10}deg)` : undefined }}>
                {res === "tie" && <div style={{ fontSize: 40, fontWeight: 700 }}>Tie</div>}
                {res && res !== "tie" && <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 34, fontWeight: 700 }}><Logo tone={res} size={44} />{res === "neon" ? "Neon" : "Claude"}</div>}
              </div>
            </WhiteCard>
          );
        })}
      </div>
      {totals && (
        <div style={{ position: "absolute", top: 790, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 28, ...blurIn(tp, 16) }}>
          {totals.items.map((it, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 34px", borderRadius: 999, background: "#fff", border: `1.5px solid ${theme.glassBorder}`, boxShadow: theme.shadow, fontSize: 44, fontWeight: 700 }}>
              {it.tone && <Logo tone={it.tone} size={46} />}
              <span>{it.label}</span><Em>{it.value}</Em>
            </div>
          ))}
        </div>
      )}
    </Stage>
  );
};

/* ------------------------------------------------------------------ PromptCard */
/** The real build prompt typing into a chat box ("same prompt, word for word"). */
export const PromptCard: React.FC<{ title: string; prompt: string; at?: number; cps?: number; apps?: Tone[]; maxChars?: number }> = ({
  title, prompt, at = 0.3, cps = 70, apps = ["neon", "claude"], maxChars = 420,
}) => {
  const t = useSec();
  const shown = Math.max(0, Math.floor((t - at) * cps));
  const text = prompt.length > maxChars ? prompt.slice(0, maxChars) + "…" : prompt;
  const typed = text.slice(0, shown);
  const done = shown >= text.length;
  const caret = Math.floor(t * 2.2) % 2 === 0 && !done;
  const p = usePop(0, 16);
  return (
    <Stage>
      <Title text={title} at={0} top={90} size={76} />
      <div style={{ position: "absolute", left: 260, right: 260, top: 250, ...blurIn(p, 30) }}>
        <WhiteCard style={{ padding: "34px 40px 30px", borderRadius: 34 }}>
          <div style={{ fontSize: 36, fontWeight: 500, lineHeight: 1.45, color: theme.ink, minHeight: 330, whiteSpace: "pre-wrap" }}>
            {typed}{caret && <span style={{ display: "inline-block", width: 3, height: 40, background: theme.ink, verticalAlign: "-8px", marginLeft: 2 }} />}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 20 }}>
            <div style={{ display: "flex", gap: 14 }}>{apps.map((a) => <ModelChip key={a} tone={a} size={24} />)}</div>
            <div style={{ width: 64, height: 64, borderRadius: 999, background: done ? theme.emBg : "rgba(10,10,10,0.12)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
              {done ? <ArrowUp size={34} strokeWidth={2.6} /> : <Check size={0} />}
            </div>
          </div>
        </WhiteCard>
      </div>
    </Stage>
  );
};

export const BUILD_TILES_NOTE = "Use the same 5 builds + icons as scene 1's TileRow (AppWindow, Fish, Rocket, Copy, Car).";
export { AbsoluteFill };
