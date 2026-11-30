// Scene 6 components (video01, builds 4 + 5).
import React from "react";
import { Easing, Img, interpolate, staticFile } from "remotion";
import { theme } from "../theme";
import { blurIn, usePop, useSec } from "../lib/anim";
import { Glass, Rich, Stage, Title } from "./primitives";

type Box = { x: number; y: number; w: number; h: number };

/** The REFERENCE screenshot (the input both models were given), in a browser frame.
 *  The view pans between `views` (crops in screenshot px) and a black ring + label
 *  moves to each `marks` box on its spoken word. */
export const ReferenceShot: React.FC<{
  src: string; imgW: number; url: string; title: string; tag?: string;
  views: { at: number; crop: Box }[];   // crop aspect is forced to the frame
  marks: { at: number; box: Box; label: string }[];
}> = ({ src, imgW, url, title, tag, views, marks }) => {
  const t = useSec();
  const enterP = usePop(0, 16);
  const tagP = usePop(0.35, 14);
  const frameW = 1500, frameH = 760;
  // current crop: ease between consecutive views over 0.7 s
  const crop = (() => {
    let c = views[0].crop;
    for (let i = 1; i < views.length; i++) {
      const k = interpolate(t, [views[i].at, views[i].at + 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
      if (k <= 0) break;
      const n = views[i].crop;
      c = { x: c.x + (n.x - c.x) * k, y: c.y + (n.y - c.y) * k, w: c.w + (n.w - c.w) * k, h: c.h };
    }
    return c;
  })();
  const scale = frameW / crop.w;
  // current mark: ring glides from one box to the next
  let mi = -1;
  for (let i = 0; i < marks.length; i++) if (t >= marks[i].at) mi = i;
  const ringIn = usePop(marks[0]?.at ?? 999, 13);
  let box: Box | null = null;
  if (mi >= 0) {
    const cur = marks[mi].box;
    const prev = mi > 0 ? marks[mi - 1].box : cur;
    const k = interpolate(t, [marks[mi].at, marks[mi].at + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    box = { x: prev.x + (cur.x - prev.x) * k, y: prev.y + (cur.y - prev.y) * k, w: prev.w + (cur.w - prev.w) * k, h: prev.h + (cur.h - prev.h) * k };
  }
  const labelP = interpolate(t, [marks[Math.max(0, mi)]?.at ?? 999, (marks[Math.max(0, mi)]?.at ?? 999) + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = interpolate(t, [0, 8], [1, 1.04]);
  const toF = (b: Box) => ({ left: (b.x - crop.x) * scale, top: (b.y - crop.y) * scale, width: b.w * scale, height: b.h * scale });
  return (
    <Stage>
      <Title text={title} at={0} top={46} size={70} />
      <div style={{ position: "absolute", left: (1920 - frameW) / 2, top: 170, width: frameW, ...blurIn(enterP, 30) }}>
        <Glass style={{ borderRadius: 26, overflow: "hidden", background: "#fff" }}>
          <div style={{ height: 56, display: "flex", alignItems: "center", gap: 10, padding: "0 22px", borderBottom: `1px solid ${theme.glassBorder}`, background: "#FAFAFA" }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 99, background: "rgba(10,10,10,0.14)" }} />)}
            <div style={{ marginLeft: 22, flex: 1, height: 34, borderRadius: 10, background: "rgba(10,10,10,0.05)", display: "flex", alignItems: "center", padding: "0 16px", fontSize: 21, color: theme.textSoft, fontFamily: theme.sans }}>{url}</div>
          </div>
          <div style={{ width: frameW, height: frameH, overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: "50% 50%" }}>
              <Img src={staticFile(src)} style={{ position: "absolute", left: -crop.x * scale, top: -crop.y * scale, width: imgW * scale, display: "block" }} />
              {box && (
                <div style={{ position: "absolute", ...toF(box), borderRadius: 22, border: `6px solid ${theme.ink}`, boxShadow: "0 0 0 9999px rgba(246,246,244,0.42)", transform: `scale(${0.92 + 0.08 * ringIn})`, opacity: Math.min(1, ringIn * 1.5), boxSizing: "content-box", marginLeft: -12, marginTop: -12, padding: 6 }} />
              )}
            </div>
          </div>
        </Glass>
        {tag && (
          <div style={{ position: "absolute", right: -30, top: -26, padding: "12px 26px", borderRadius: 999, background: theme.emBg, color: theme.emText, fontSize: 30, fontWeight: 600, transform: `rotate(3deg) scale(${0.6 + 0.4 * tagP})`, opacity: Math.min(1, tagP * 1.5), boxShadow: "0 14px 34px rgba(10,10,10,0.3)" }}>{tag}</div>
        )}
      </div>
      {mi >= 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", justifyContent: "center", ...blurIn(labelP, 10) }}>
          <div style={{ padding: "14px 34px", borderRadius: 999, background: "#fff", border: `1.5px solid ${theme.glassBorder}`, boxShadow: theme.shadow, fontSize: 40, fontWeight: 600 }}>
            <Rich text={marks[mi].label} on="white" />
          </div>
        </div>
      )}
    </Stage>
  );
};
