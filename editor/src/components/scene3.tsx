// Scene 3 components: price for app users, the test rules, Canvas vs Artifacts,
// the send→ready timer, and the community card (also reused by scene 7).
// All `at` values are SECONDS relative to the start of the beat.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { ArrowDown, ArrowUp, Check, Gamepad2, Globe, Timer } from "lucide-react";
import { theme, tones, Tone } from "../theme";
import { blurIn, enter, usePop, useRamp, useSec } from "../lib/anim";
import { Em, Glass, Logo, ModelChip, Pill, Rich, Stage, Title, WhiteCard } from "./primitives";

/* ------------------------------------------------------------------ PlanCompare */
type Plan = { logo: string; name: string; price: string; per: string; incl: { tone: Tone; text: string } };
/** Two subscription plans side by side (real prices), "≈" badge on the seam. */
export const PlanCompare: React.FC<{ title: string; plans: [Plan, Plan]; at?: number[]; equalAt?: number; caption?: { text: string; at: number } }> = ({
  title, plans, at = [-1, -1], equalAt = 999, caption,
}) => {
  const eq = usePop(equalAt, 10);
  const cp = usePop(caption?.at ?? 999, 16);
  return (
    <Stage>
      <Title text={title} at={0} top={100} size={84} />
      <div style={{ position: "absolute", top: 280, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 150 }}>
        {plans.map((p, i) => <PlanCard key={i} {...p} at={at[i]} />)}
      </div>
      {eq > 0 && (
        <div style={{ position: "absolute", left: "50%", top: 520, transform: `translate(-50%, -50%) scale(${0.3 + 0.7 * eq}) rotate(${(1 - eq) * -14}deg)`, opacity: Math.min(1, eq * 2) }}>
          <div style={{ width: 150, height: 150, borderRadius: 999, background: theme.emBg, color: theme.emText, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 96, fontWeight: 600, boxShadow: "0 30px 70px rgba(10,10,10,0.35)" }}>≈</div>
        </div>
      )}
      {caption && (
        <div style={{ position: "absolute", top: 880, left: 0, right: 0, display: "flex", justifyContent: "center", ...blurIn(cp, 12) }}>
          <Pill text={caption.text} size={44} />
        </div>
      )}
    </Stage>
  );
};
const PlanCard: React.FC<Plan & { at: number }> = ({ logo, name, price, per, incl, at }) => {
  const p = usePop(at, 14);
  const ip = usePop(at + 0.35, 14);
  return (
    <WhiteCard style={{ width: 660, height: 500, padding: "44px 48px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", ...enter(p, 40) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Logo src={logo} size={64} />
        <div style={{ fontSize: 50, fontWeight: 600, letterSpacing: -1.2 }}>{name}</div>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
        <div style={{ fontSize: 124, fontWeight: 600, letterSpacing: -5, lineHeight: 1, whiteSpace: "nowrap" }}>{price}</div>
        <div style={{ fontSize: 38, fontWeight: 500, color: theme.textSoft, whiteSpace: "nowrap" }}>{per}</div>
      </div>
      <div style={{ ...blurIn(ip, 8) }}><ModelChip tone={incl.tone} label={incl.text} size={34} /></div>
    </WhiteCard>
  );
};

/* ------------------------------------------------------------------ RulesBoard */
export type Rule = { icon?: React.ReactNode; logos?: string[]; text: string; at: number };
/** The test rules, ticking in one per spoken rule. Up to 5 rows. */
export const RulesBoard: React.FC<{ title: string; rows: Rule[]; slots?: number; at?: number }> = ({ title, rows, slots = rows.length, at = 0 }) => (
  <Stage light="left">
    <Title text={title} at={at} top={80} size={84} />
    <div style={{ position: "absolute", top: 240, left: 300, right: 300, display: "flex", flexDirection: "column", gap: 22 }}>
      {Array.from({ length: slots }).map((_, i) => (rows[i] ? <RuleRow key={i} n={i + 1} {...rows[i]} /> : <EmptyRow key={i} n={i + 1} />))}
    </div>
  </Stage>
);
const EmptyRow: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ height: 136, borderRadius: theme.radius, background: theme.slot, border: `1.5px dashed ${theme.slotBorder}`, display: "flex", alignItems: "center", padding: "0 44px", fontSize: 34, fontWeight: 500, color: "rgba(10,10,10,0.22)", boxSizing: "border-box" }}>0{n}</div>
);
const RuleRow: React.FC<Rule & { n: number }> = ({ n, icon, logos, text, at }) => {
  const p = usePop(at, 14);
  const tick = usePop(at + 0.25, 10);
  if (p <= 0) return <EmptyRow n={n} />;
  return (
    <WhiteCard style={{ display: "flex", alignItems: "center", gap: 32, padding: "0 40px", height: 136, boxSizing: "border-box", ...blurIn(p, 10) }}>
      <div style={{ fontSize: 30, fontWeight: 600, color: theme.textSoft, width: 40 }}>0{n}</div>
      {logos ? (
        <div style={{ display: "flex", gap: 10 }}>{logos.map((l) => <Logo key={l} src={l} size={64} />)}</div>
      ) : (
        <div style={{ width: 78, height: 78, borderRadius: 999, background: theme.emBg, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>{icon}</div>
      )}
      <div style={{ flex: 1, fontSize: 50, fontWeight: 600, letterSpacing: -1 }}><Rich text={text} on="white" /></div>
      <div style={{ width: 56, height: 56, borderRadius: 999, background: theme.positive, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tick})`, opacity: Math.min(1, tick * 2) }}>
        <Check size={34} color="#fff" strokeWidth={3} />
      </div>
    </WhiteCard>
  );
};

/* ------------------------------------------------------------------ AppPair (Canvas vs Artifacts) */
/** Generic chat-app window (illustrative, not a copy of either app's UI): chat on the
 *  left, a side panel on the right that opens and shows what it built. */
const AppWin: React.FC<{ logo: string; app: string; panel: string; w: number; h: number; openAt: number; siteAt: number; gameAt: number; nextAt?: number }> = ({
  logo, app, panel, w, h, openAt, siteAt, gameAt, nextAt = 999,
}) => {
  const open = useRamp(openAt, 0.6);
  const site = usePop(siteAt, 14);
  const game = usePop(gameAt, 14);
  const nx = usePop(nextAt, 12);
  const chatW = interpolate(open, [0, 1], [w, w * 0.38]);
  const k = w / 1300; // scale everything with the window
  const bubble = (wd: number, right?: boolean, dark?: boolean) => (
    <div style={{ alignSelf: right ? "flex-end" : "flex-start", width: wd * k, height: 34 * k, borderRadius: 17 * k, background: dark ? "rgba(10,10,10,0.82)" : "rgba(10,10,10,0.08)", marginBottom: 16 * k }} />
  );
  return (
    <Glass style={{ width: w, height: h, borderRadius: 30 * k + 6, overflow: "hidden", background: "#fff" }}>
      <div style={{ height: 76 * k + 10, display: "flex", alignItems: "center", gap: 16 * k, padding: `0 ${28 * k}px`, borderBottom: `1px solid ${theme.glassBorder}`, background: "#FAFAF9" }}>
        <Logo src={logo} size={46 * k + 6} />
        <div style={{ fontSize: 34 * k + 6, fontWeight: 600 }}>{app}</div>
      </div>
      <div style={{ display: "flex", height: h - (76 * k + 10) }}>
        <div style={{ width: chatW, padding: 30 * k, boxSizing: "border-box", display: "flex", flexDirection: "column", borderRight: open > 0 ? `1.5px solid ${theme.glassBorder}` : undefined, position: "relative" }}>
          <div style={{ fontSize: 24 * k + 6, fontWeight: 600, color: theme.textSoft, marginBottom: 22 * k }}>Chat</div>
          {bubble(300, true, true)}
          {bubble(380)}
          {bubble(260)}
          {bubble(330)}
          <div style={{ marginTop: "auto", height: 64 * k, borderRadius: 32 * k, border: `1.5px solid ${theme.glassBorder}`, display: "flex", alignItems: "center", justifyContent: "flex-end", padding: `0 ${10 * k}px` }}>
            <div style={{ width: 44 * k, height: 44 * k, borderRadius: 99, background: theme.emBg, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}><ArrowUp size={26 * k} /></div>
          </div>
        </div>
        {open > 0 && (
          <div style={{ flex: 1, padding: 30 * k, boxSizing: "border-box", opacity: open, background: "#FCFCFB", position: "relative" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: `${8 * k + 2}px ${20 * k + 4}px`, borderRadius: 999, background: theme.emBg, color: theme.emText, fontSize: 30 * k + 8, fontWeight: 600, marginBottom: 26 * k }}>{panel}</div>
            <div style={{ display: "flex", gap: 26 * k }}>
              <div style={{ flex: 1.4, ...enter(site, 30) }}>
                <WhiteCard style={{ padding: 22 * k, borderRadius: 22 * k }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 * k, marginBottom: 18 * k }}><Globe size={34 * k + 6} /><div style={{ fontSize: 28 * k + 8, fontWeight: 600 }}>Website</div></div>
                  <div style={{ height: 150 * k, borderRadius: 14 * k, background: "linear-gradient(180deg, #EDEDEB, #F7F7F5)", marginBottom: 14 * k }} />
                  {[0.9, 0.7, 0.8].map((f, i) => <div key={i} style={{ height: 16 * k, width: `${f * 100}%`, borderRadius: 8, background: "rgba(10,10,10,0.09)", marginBottom: 10 * k }} />)}
                </WhiteCard>
              </div>
              <div style={{ flex: 1, ...enter(game, 30) }}>
                <WhiteCard style={{ padding: 22 * k, borderRadius: 22 * k, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 * k }}>
                  <Gamepad2 size={90 * k + 10} strokeWidth={1.8} />
                  <div style={{ fontSize: 28 * k + 8, fontWeight: 600 }}>Game</div>
                </WhiteCard>
              </div>
            </div>
          </div>
        )}
      </div>
      {nextAt < 999 && nx > 0 && (
        <div style={{ position: "absolute", left: chatW - 20, top: h * 0.46, transform: `translate(-100%, 0) scale(${nx})`, opacity: nx }}>
          <Pill text="**Right next to** the chat" size={32 * k + 6} />
        </div>
      )}
    </Glass>
  );
};

export const AppPair: React.FC<{
  gemini: { openAt: number; siteAt: number; gameAt: number; nextAt: number };
  claudeAt: number; sameAt: number;
}> = ({ gemini, claudeAt, sameAt }) => {
  const t = useSec();
  const split = interpolate(t, [claudeAt - 0.1, claudeAt + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const c = usePop(claudeAt + 0.25, 14);
  const s = usePop(sameAt, 12);
  // single window 1300 wide centered → two windows 820 wide
  const w = interpolate(split, [0, 1], [1300, 820]);
  const h = w * 0.56;
  const leftX = interpolate(split, [0, 1], [(1920 - 1300) / 2, 110]);
  const top = interpolate(split, [0, 1], [240, 330]);
  const title = split < 0.5 ? "What is **Canvas**?" : "Canvas ≈ **Artifacts**";
  return (
    <Stage>
      <Title text={title} at={0} top={90} size={80} />
      <div style={{ position: "absolute", left: leftX, top }}>
        <AppWin logo="logos/gemini-icon.svg" app="Gemini app" panel="Canvas" w={w} h={h} {...gemini} nextAt={split > 0 ? 999 : gemini.nextAt} />
      </div>
      {split > 0 && (
        <div style={{ position: "absolute", left: 1920 - 110 - 820, top: 330, ...enter(c, 40) }}>
          <AppWin logo="logos/claude-icon.svg" app="Claude app" panel="Artifacts" w={820} h={820 * 0.56} openAt={claudeAt + 0.5} siteAt={claudeAt + 0.8} gameAt={claudeAt + 1.0} />
        </div>
      )}
      {s > 0 && (
        <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", ...blurIn(s, 12) }}>
          <Pill text="A **direct comparison**" size={44} />
        </div>
      )}
    </Stage>
  );
};

/* ------------------------------------------------------------------ SendTimer */
/** Every build timed from "send" to "ready": two lanes fill (no invented times). */
export const SendTimer: React.FC<{ title: string; sendAt: number; readyAt: number; at?: number }> = ({ title, sendAt, readyAt, at = 0 }) => {
  const t = useSec();
  const sp = usePop(sendAt, 12);
  const rp = usePop(readyAt, 12);
  const fill = interpolate(t, [sendAt + 0.1, readyAt], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const ang = Math.max(0, t - sendAt) * 240;
  const wp = usePop(at + 0.15, 14);
  return (
    <Stage>
      <Title text={title} at={at} top={100} size={84} />
      <div style={{ position: "absolute", left: 895, top: 250, ...blurIn(wp, 10) }}>
        <div style={{ position: "relative", width: 130, height: 130 }}>
          <Timer size={130} strokeWidth={1.6} />
          <div style={{ position: "absolute", left: 63, top: 48, width: 4, height: 32, background: theme.text, borderRadius: 4, transformOrigin: "50% 100%", transform: `rotate(${ang}deg)`, opacity: t > sendAt ? 1 : 0 }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 460, left: 200, right: 200, display: "flex", flexDirection: "column", gap: 70 }}>
        {(["neon", "claude"] as Tone[]).map((tone, i) => (
          <div key={tone} style={{ display: "flex", alignItems: "center", gap: 30, ...enter(usePop(at + 0.2 + i * 0.15, 14), 30) }}>
            <div style={{ width: 360 }}><ModelChip tone={tone} size={34} /></div>
            <Node label="Sent" p={sp} icon={<ArrowUp size={36} strokeWidth={2.6} />} />
            <div style={{ flex: 1, height: 12, borderRadius: 99, background: "rgba(10,10,10,0.08)", overflow: "hidden" }}>
              <div style={{ width: `${fill * 100}%`, height: "100%", background: tones[tone].color, borderRadius: 99 }} />
            </div>
            <Node label="Ready" p={rp} icon={<Check size={36} strokeWidth={3} />} />
          </div>
        ))}
      </div>
    </Stage>
  );
};
const Node: React.FC<{ label: string; p: number; icon: React.ReactNode }> = ({ label, p, icon }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: 120, position: "relative" }}>
    <div style={{ width: 84, height: 84, borderRadius: 999, background: p > 0.05 ? theme.emBg : "transparent", border: p > 0.05 ? "none" : `2px dashed ${theme.slotBorder}`, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.6 + 0.4 * Math.min(1, p)})` }}>
      {p > 0.05 && icon}
    </div>
    <div style={{ position: "absolute", top: 96, fontSize: 30, fontWeight: 600, color: p > 0.05 ? theme.text : theme.textSoft }}>{label}</div>
  </div>
);

/* ------------------------------------------------------------------ CommunityCard */
/** Real community page (creator's own Skool card) + what you get, landing per phrase. */
export const CommunityCard: React.FC<{
  img: string; imgW: number; imgH: number; dark?: boolean;
  kicker: string; title: string;
  items: { text: string; at: number; icon?: React.ReactNode }[];
  price?: { text: string; sub: string; at: number };
  link: { text: string; at: number };
  at?: number;
}> = ({ img, imgW, imgH, kicker, title, items, price, link, at = 0 }) => {
  const t = useSec();
  const ip = usePop(at, 16);
  const kp = usePop(at + 0.15, 16);
  const tp = usePop(at + 0.25, 16);
  const lp = usePop(link.at, 11);
  const pp = usePop(price?.at ?? 999, 11);
  const W = 560, H = (W / imgW) * imgH;
  const push = interpolate(t, [0, 15], [1, 1.04]);
  return (
    <Stage light="left">
      <div style={{ position: "absolute", left: 170, top: 540 - H / 2 - 20, width: W, transform: `rotate(${interpolate(ip, [0, 1], [-10, -2.5])}deg) translateY(${(1 - ip) * 60}px) scale(${(0.9 + 0.1 * ip) * push})`, opacity: Math.min(1, ip * 1.5) }}>
        <div style={{ borderRadius: 30, overflow: "hidden", border: "8px solid #fff", boxShadow: "0 40px 90px rgba(10,10,10,0.22)" }}>
          <Img src={staticFile(img)} style={{ width: W, height: H, display: "block" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 870, right: 110, top: 150, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 }}>
        <div style={{ ...blurIn(kp, 8) }}><Glass style={{ padding: "12px 26px", borderRadius: 999, fontSize: 30, fontWeight: 600 }}>{kicker}</Glass></div>
        <div style={{ fontSize: 96, fontWeight: 600, letterSpacing: -3, lineHeight: 1.04, ...blurIn(tp, 14) }}><Rich text={title} /></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 10 }}>
          {items.map((it, i) => <ItemIn key={i} {...it} />)}
        </div>
        {price && pp > 0 && (
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 6, ...enter(pp, 20) }}>
            <div style={{ fontSize: 110, fontWeight: 600, letterSpacing: -4, lineHeight: 1 }}><Em>{price.text}</Em></div>
            <div style={{ fontSize: 42, fontWeight: 500, color: theme.textSoft }}>{price.sub}</div>
          </div>
        )}
      </div>
      {lp > 0 && (
        <div style={{ position: "absolute", left: 870, bottom: 90, transform: `scale(${0.5 + 0.5 * lp})`, transformOrigin: "0% 50%", opacity: Math.min(1, lp * 2) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 36px 20px 22px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontSize: 44, fontWeight: 600, boxShadow: "0 24px 60px rgba(10,10,10,0.3)" }}>
            <div style={{ width: 58, height: 58, borderRadius: 99, background: "#fff", color: theme.emBg, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${Math.sin(t * 6) * 4}px)` }}><ArrowDown size={36} strokeWidth={3} /></div>
            {link.text}
          </div>
        </div>
      )}
    </Stage>
  );
};
const ItemIn: React.FC<{ text: string; at: number; icon?: React.ReactNode }> = ({ text, at, icon }) => {
  const p = usePop(at, 14);
  if (p <= 0) return null;
  return <div style={blurIn(p, 10)}><Pill text={text} icon={icon} size={40} /></div>;
};

export { AbsoluteFill };
