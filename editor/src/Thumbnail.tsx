// Launch thumbnail: presenter centered, two real Longplay graphics popping in on the shoulders.
// Needs three images you supply in editor/public/thumb/ (media stays local, so they are not in the repo):
//   face.png  — a 16:9 still of the presenter      left.png / right.png — 16:9 stills of two graphics
// Render: npx remotion still src/index.ts Thumbnail out/thumbnail.png
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { theme } from "./theme";

const ShoulderPreview: React.FC<{ src: string; label: string; side: "left" | "right" }> = ({ src, label, side }) => {
  const w = 760, h = 428;
  const left = side === "left" ? 40 : 1920 - 40 - w;
  const tilt = side === "left" ? -6 : 6;
  return (
    <div style={{ position: "absolute", left, top: 470, width: w, transform: `rotate(${tilt}deg)` }}>
      <div style={{ width: w, height: h, borderRadius: 30, overflow: "hidden", border: "8px solid #fff", boxShadow: "0 50px 110px rgba(0,0,0,0.6), 0 10px 30px rgba(0,0,0,0.35)" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: -40, transform: "translateX(-50%)", padding: "14px 30px", borderRadius: 999, background: theme.emBg, color: "#fff", fontFamily: theme.sans, fontSize: 40, fontWeight: 700, whiteSpace: "nowrap", boxShadow: "0 16px 40px rgba(0,0,0,0.45)", letterSpacing: -0.5 }}>
        {label}
      </div>
    </div>
  );
};

export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#000", fontFamily: theme.sans }}>
    {/* presenter, slightly pushed in on the face */}
    <AbsoluteFill style={{ transform: "scale(1.12)", transformOrigin: "49% 22%" }}>
      <Img src={staticFile("thumb/face.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
    {/* gentle vignette so the cards pop */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 70% at 50% 30%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.45) 100%)" }} />
    <ShoulderPreview src="thumb/left.png" label="AI motion graphics" side="left" />
    <ShoulderPreview src="thumb/right.png" label="Edited for you" side="right" />
    {/* brand chip */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 44, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 34px 14px 16px", borderRadius: 999, background: "rgba(255,255,255,0.95)", boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
        <div style={{ width: 62, height: 62, borderRadius: 18, background: theme.emBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 0, height: 0, borderTop: "14px solid transparent", borderBottom: "14px solid transparent", borderLeft: "22px solid #fff", marginLeft: 6 }} />
        </div>
        <div style={{ fontSize: 52, fontWeight: 700, letterSpacing: -1.5, color: theme.text }}>Longplay</div>
      </div>
    </div>
  </AbsoluteFill>
);
