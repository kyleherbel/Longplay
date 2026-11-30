// Elements that pop in BESIDE the presenter (over the A-roll), After-Effects style:
// springy overshoot, slight rotation settle, soft blur-in. Positions are screen px
// for a centered presenter; per-video `FACE` tells where the head is.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Rich } from "./primitives";

export type Side = "left" | "right";
// Default slots for a centered talking head at 1920x1080 (head ≈ x 935, y 290).
export const SLOTS: Record<Side, { x: number; y: number }> = {
  left: { x: 430, y: 300 },
  right: { x: 1470, y: 300 },
};

const usePopIn = (at: number, outAt?: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pin = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 11, stiffness: 140, mass: 0.9 } });
  const pout = outAt === undefined ? 0 : spring({ frame: frame - Math.round(outAt * fps), fps, config: { damping: 20, stiffness: 220 } });
  return { pin, pout };
};

/** Rounded-square app-logo tile + label, popping beside the head. */
export const ShoulderTile: React.FC<{ logo: string; label: string; side: Side; at: number; outAt?: number; size?: number; x?: number; y?: number }> = ({
  logo, label, side, at, outAt, size = 230, x, y,
}) => {
  const { pin, pout } = usePopIn(at, outAt);
  const p = pin * (1 - pout);
  if (p <= 0.001) return null;
  const slot = SLOTS[side];
  const cx = x ?? slot.x, cy = y ?? slot.y;
  const rot = interpolate(pin, [0, 1], [side === "right" ? 14 : -14, 0]);
  return (
    <div style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, width: size, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${0.4 + 0.6 * p}) rotate(${rot}deg)`, opacity: Math.min(1, p * 2), filter: `blur(${(1 - Math.min(1, pin)) * 8}px)` }}>
      <div style={{ width: size, height: size, borderRadius: size * 0.24, background: "rgba(255,255,255,0.94)", border: "1.5px solid rgba(255,255,255,1)", boxShadow: "0 30px 70px rgba(0,0,0,0.35), inset 0 2px 0 #fff", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: theme.glassBlur }}>
        <Img src={staticFile(logo)} style={{ width: size * 0.56, height: size * 0.56, objectFit: "contain" }} />
      </div>
      <div style={{ padding: "8px 20px", borderRadius: 999, background: "rgba(255,255,255,0.92)", color: theme.ink, fontFamily: theme.sans, fontSize: 32, fontWeight: 600, whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>
        <Rich text={label} on="white" />
      </div>
    </div>
  );
};

/** Tilted real-photo card dropping in beside the head (e.g. an official launch image). */
export const ShoulderCard: React.FC<{ src: string; label?: string; side: Side; at: number; outAt?: number; w?: number; h?: number; x?: number; y?: number; tilt?: number }> = ({
  src, label, side, at, outAt, w = 640, h = 360, x, y, tilt,
}) => {
  const { pin, pout } = usePopIn(at, outAt);
  const p = pin * (1 - pout);
  if (p <= 0.001) return null;
  const slot = SLOTS[side];
  const cx = x ?? slot.x + (side === "right" ? 110 : -110), cy = y ?? slot.y + 70;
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
