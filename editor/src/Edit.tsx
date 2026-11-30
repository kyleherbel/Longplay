import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Stage } from "./components/primitives";

export type Layer = "full" | "overlay" | "pip";
/** Camera on the A-roll: zoom (or [from, to] over the beat) and pan in px. */
export type Camera = { zoom: number | [number, number]; x?: number; y?: number; ease?: number };
export type Beat = {
  id: string;
  start: number; // seconds on the cut timeline
  end: number;
  layer: Layer;
  el?: React.ReactNode;
  camera?: Camera; // overrides the automatic punch-in while this beat is active
  note?: string; // why this beat exists (trigger) - for review
};

const PIP = { x: 80, scale: 0.47 };
const FACE = { x: 0.49, y: 0.27 }; // presenter's head (fraction of frame) = zoom anchor
const PUNCH = 1.1; // alternate cut segments are framed this much tighter (hides jump cuts)

export const Edit: React.FC<{ beats: Beat[]; aroll: string; joints: number[]; punchFrom?: number }> = ({ beats, aroll, joints, punchFrom = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const active = beats.filter((b) => t >= b.start && t < b.end);
  const full = active.some((b) => b.layer === "full");
  const pipBeat = active.find((b) => b.layer === "pip");

  // --- automatic punch-in: every other cut segment is framed tighter
  let seg = 0;
  while (seg < joints.length && joints[seg] <= t) seg++;
  const baseZoom = t >= punchFrom && seg % 2 === 1 ? PUNCH : 1;

  // --- beat camera overrides (eased in/out)
  let zoom = baseZoom, cx = 0, cy = 0;
  const camBeat = active.find((b) => b.camera);
  if (camBeat?.camera) {
    const c = camBeat.camera;
    const dur = camBeat.end - camBeat.start;
    const local = t - camBeat.start;
    const ease = c.ease ?? 0.6;
    const pin = interpolate(local, [0, ease], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    const target = Array.isArray(c.zoom)
      ? interpolate(local, [0, dur], c.zoom, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) })
      : c.zoom;
    const blend = Array.isArray(c.zoom) ? 1 : pin; // zoom ranges start exactly at `from`
    zoom = baseZoom + (target - baseZoom) * blend;
    cx = (c.x ?? 0) * pin;
    cy = (c.y ?? 0) * pin;
  }

  // --- speaker shrinks into a frame on the left for "pip" beats
  let pip = 0;
  if (pipBeat) {
    const pin = spring({ frame: frame - Math.round(pipBeat.start * fps), fps, config: { damping: 18 } });
    const pout = interpolate(t, [pipBeat.end - 0.3, pipBeat.end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    pip = Math.min(pin, pout);
    zoom = 1 + (zoom - 1) * (1 - pip);
  }
  const s = 1 - (1 - PIP.scale) * pip;
  const x = PIP.x * pip;
  const y = ((height - height * PIP.scale) / 2) * pip;

  return (
    <AbsoluteFill style={{ background: "black" }}>
      {pipBeat && <Stage>{null}</Stage>}
      {/* A-roll is ALWAYS mounted: it carries the voice. Full-screen graphics only
          cover the picture — the speaker keeps talking underneath as voiceover. */}
      <AbsoluteFill
        style={{
          opacity: full ? 0 : 1,
          transformOrigin: "0 0",
          transform: `translate(${x}px, ${y}px) scale(${s})`,
          borderRadius: (34 / s) * pip,
          overflow: "hidden",
          boxShadow: pip > 0 ? `0 ${40 * pip}px ${90 * pip}px rgba(0,0,0,0.35)` : undefined,
        }}
      >
        <AbsoluteFill style={{ transformOrigin: `${FACE.x * 100}% ${FACE.y * 100}%`, transform: `translate(${cx}px, ${cy}px) scale(${zoom})` }}>
          <OffthreadVideo src={staticFile(aroll)} style={{ width, height }} />
        </AbsoluteFill>
      </AbsoluteFill>
      {beats.filter((b) => b.el).map((b) => {
        const from = Math.round(b.start * fps);
        const dur = Math.max(1, Math.round((b.end - b.start) * fps));
        return (
          <Sequence key={b.id} from={from} durationInFrames={dur} layout="none" name={`${b.layer}:${b.id}`}>
            <BeatWrap layer={b.layer} dur={dur}>{b.el}</BeatWrap>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/** Overlays fade out quickly at the end of their beat; full graphics hard-cut. */
const BeatWrap: React.FC<{ layer: Layer; dur: number; children: React.ReactNode }> = ({ layer, dur, children }) => {
  const f = useCurrentFrame();
  const opacity = layer === "full" ? 1 : interpolate(f, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};
