// README / social banner, rendered in Longplay's own house style.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Scissors, Sparkles, Volume2, Wand2 } from "lucide-react";
import { theme } from "./theme";
import { Em, Stage } from "./components/primitives";

const Chip: React.FC<{ icon: React.ReactNode; text: string }> = ({ icon, text }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 26px 14px 16px", borderRadius: 999, background: "#fff", border: `1.5px solid ${theme.glassBorder}`, boxShadow: theme.shadow, fontSize: 30, fontWeight: 600 }}>
    <div style={{ width: 46, height: 46, borderRadius: 999, background: theme.emBg, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
    {text}
  </div>
);

export const Banner: React.FC = () => (
  <Stage>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 26, fontFamily: theme.sans }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 96, height: 96, borderRadius: 28, background: theme.emBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 0, height: 0, borderTop: "22px solid transparent", borderBottom: "22px solid transparent", borderLeft: "36px solid #fff", marginLeft: 8 }} />
        </div>
        <div style={{ fontSize: 150, fontWeight: 600, letterSpacing: -6, color: theme.text }}>Longplay</div>
      </div>
      <div style={{ fontSize: 46, fontWeight: 500, color: theme.textSoft, letterSpacing: -0.5 }}>
        The long-form <Em>AI video editor</Em> for YouTube
      </div>
      <div style={{ display: "flex", gap: 20, marginTop: 34 }}>
        <Chip icon={<Scissors size={24} />} text="AI cutting" />
        <Chip icon={<Wand2 size={24} />} text="Motion graphics" />
        <Chip icon={<Sparkles size={24} />} text="Real material" />
        <Chip icon={<Volume2 size={24} />} text="Phone-ready audio" />
      </div>
    </AbsoluteFill>
  </Stage>
);
