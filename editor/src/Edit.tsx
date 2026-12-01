import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Stage } from "./components/primitives";
import { Cam, camLayout, DEFAULT_FACE, Face, FULL_LAYOUT, mixLayout, PresenterContext } from "./lib/presenter";

/** How a beat shares the screen with the presenter:
 *  - "overlay": the element sits ON the presenter (pills, shoulder pop-ins, captions, HUD).
 *  - "pip":     the presenter shrinks into a frame on the stage, the element fills the rest.
 *               `cam` picks the frame: "pip-left" (default), "pip-right", "split-left",
 *               "split-right", "card", or a custom frame.
 *  - "full":    the element covers the picture. Add `cam: "bubble-br"` (or bl/tr/tl,
 *               "tile-*") to keep a small face cam floating on top of it. */
export type Layer = "full" | "overlay" | "pip";
/** Camera on the A-roll: zoom (or [from, to] over the beat) and pan in px.
 *  `whip: true` = fast zoom with motion blur, for the 2–3 key numbers / phrases of a video.
 *  `x` shifts the presenter sideways (e.g. zoom 1.3, x -170) to make room for a larger card. */
export type Camera = { zoom: number | [number, number]; x?: number; y?: number; ease?: number; whip?: boolean };
export type Beat = {
  id: string;
  start: number; // seconds on the cut timeline
  end: number;
  layer: Layer;
  el?: React.ReactNode;
  camera?: Camera; // overrides the automatic punch-in while this beat is active
  cam?: Cam; // face-cam layout (see Layer)
  /** Full graphics hard-cut by default. "rise" / "drop" slide the whole graphic in from below /
   *  out downward as one slab — for section handoffs only (a few per video). */
  enter?: "cut" | "rise";
  exit?: "cut" | "drop";
  note?: string; // why this beat exists (trigger) - for review
};

const PUNCH = 1.1; // alternate cut segments are framed this much tighter (hides jump cuts)
const JOIN = 0.05; // beats closer than this are "back to back" (no exit/entrance between them)
const RISE = 0.5, DROP = 0.4; // seconds a slab transition takes
const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The face-cam layout a beat asks for (undefined = presenter full-frame or hidden). */
export const camOf = (b: Beat): Cam | undefined => (b.layer === "pip" ? b.cam ?? "pip-left" : b.layer === "full" ? b.cam : undefined);
const sameCam = (a?: Cam, b?: Cam) => JSON.stringify(a) === JSON.stringify(b);

export const Edit: React.FC<{ beats: Beat[]; aroll?: string; joints: number[]; punchFrom?: number; face?: Face }> = ({
  beats, aroll, joints, punchFrom = 0, face = DEFAULT_FACE,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const active = beats.filter((b) => t >= b.start && t < b.end);
  const camBeats = beats.filter((b) => camOf(b));
  const camBeat = active.find((b) => camOf(b));
  // the presenter is hidden once a full graphic covers the frame (not while its slab is still moving)
  const hidden = active.some((b) => b.layer === "full" && !b.cam && !(b.enter === "rise" && t < b.start + RISE) && !(b.exit === "drop" && t > b.end - DROP));

  // --- automatic punch-in: every other cut segment is framed tighter
  let seg = 0;
  while (seg < joints.length && joints[seg] <= t) seg++;
  const baseZoom = t >= punchFrom && seg % 2 === 1 ? PUNCH : 1;

  // --- beat camera overrides (eased in/out)
  let zoom = baseZoom, cx = 0, cy = 0, whipBlur = 0;
  const moveBeat = active.find((b) => b.camera);
  if (moveBeat?.camera) {
    const c = moveBeat.camera;
    const dur = moveBeat.end - moveBeat.start;
    const local = t - moveBeat.start;
    const ease = c.ease ?? (c.whip ? 0.3 : 0.6);
    const pin = interpolate(local, [0, ease], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    if (c.whip) whipBlur = Math.sin(pin * Math.PI) * 9;
    const target = Array.isArray(c.zoom)
      ? interpolate(local, [0, dur], c.zoom, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) })
      : c.zoom;
    const blend = Array.isArray(c.zoom) ? 1 : pin; // zoom ranges start exactly at `from`
    zoom = baseZoom + (target - baseZoom) * blend;
    cx = (c.x ?? 0) * pin;
    cy = (c.y ?? 0) * pin;
  }

  // --- face cam: where the presenter's picture sits right now
  let L = FULL_LAYOUT;
  let reduced = 0; // 0 = full-frame presenter, 1 = fully in a reduced layout
  let pop = 1; // entrance scale of a floating face cam that cuts in with its graphic
  let tilt = 0; // degrees, while a floating cam travels to / from its corner
  let ring = 1; // white ring + shadow of a floating cam
  if (camBeat) {
    const to = camLayout(camOf(camBeat)!, face);
    const prev = camBeats.find((b) => b !== camBeat && Math.abs(b.end - camBeat.start) < JOIN);
    const next = camBeats.find((b) => b !== camBeat && Math.abs(b.start - camBeat.end) < JOIN);
    const covers = (b: Beat) => b !== camBeat && (b.layer === "full" || b.layer === "pip");
    const fromGraphic = beats.some((b) => covers(b) && Math.abs(b.end - camBeat.start) < JOIN);
    const toGraphic = beats.some((b) => covers(b) && Math.abs(b.start - camBeat.end) < JOIN);
    const since = frame - Math.round(camBeat.start * fps);
    const prevTo = prev ? camLayout(camOf(prev)!, face) : undefined;
    if (to.float) {
      reduced = 1;
      L = to;
      if (prevTo?.float) {
        // carried over from the previous beat; glide if the dock changed
        if (!sameCam(camOf(prev!), camOf(camBeat))) L = mixLayout(prevTo, to, interpolate(since, [0, 15], [0, 1], { ...clampOpt, easing: Easing.out(Easing.cubic) }));
      } else if (!fromGraphic) {
        // coming from the presenter: the full frame shrinks and tumbles into its corner
        const g = spring({ frame: since, fps, config: { damping: 17, stiffness: 110, mass: 0.9 } });
        L = mixLayout(FULL_LAYOUT, to, g);
        tilt = Math.sin(Math.min(1, g) * Math.PI) * 8;
        ring = Math.min(1, g * 1.5);
        reduced = Math.min(1, g);
      } else {
        // coming from another graphic: hard cut with it, then pop
        pop = spring({ frame: since - 3, fps, config: { damping: 13, stiffness: 180, mass: 0.7 } });
      }
      if (!toGraphic) {
        // going back to the presenter: grow out of the corner to full frame
        const o = interpolate(t, [camBeat.end - 0.5, camBeat.end], [1, 0], { ...clampOpt, easing: Easing.inOut(Easing.cubic) });
        L = mixLayout(FULL_LAYOUT, L, o);
        tilt -= Math.sin(o * Math.PI) * 8 * (o < 1 ? 1 : 0);
        ring *= o;
        reduced = Math.min(reduced, o);
      }
    } else {
      // stage layouts: the presenter glides from wherever they were into the frame, and back out
      const from = prevTo && !prevTo.float ? prevTo : FULL_LAYOUT;
      const pin = spring({ frame: since, fps, config: { damping: 18 } });
      const stays = next && !camLayout(camOf(next)!, face).float;
      const pout = stays ? 1 : interpolate(t, [camBeat.end - 0.3, camBeat.end], [1, 0], clampOpt);
      L = mixLayout(FULL_LAYOUT, mixLayout(from, to, pin), pout);
      reduced = from === FULL_LAYOUT ? Math.min(pin, pout) : pout;
    }
  }
  zoom = 1 + (zoom - 1) * (1 - reduced);
  cx *= 1 - reduced;
  cy *= 1 - reduced;
  const floating = !!camBeat && L.float;

  return (
    <PresenterContext.Provider value={{ face }}>
      <AbsoluteFill style={{ background: "black" }}>
        {camBeat && !floating && <Stage>{null}</Stage>}
        {/* A-roll is ALWAYS mounted: it carries the voice. Full-screen graphics only
            cover the picture — the speaker keeps talking underneath as voiceover. */}
        <div
          style={{
            position: "absolute", left: L.frame.x, top: L.frame.y, width: L.frame.w, height: L.frame.h,
            borderRadius: L.r, overflow: "hidden", zIndex: floating ? 2 : 0,
            opacity: hidden ? 0 : floating ? Math.min(1, pop * 3) : 1,
            transform: floating ? `scale(${0.55 + 0.45 * pop}) rotate(${tilt}deg)` : undefined,
            boxShadow: floating
              ? `0 0 0 ${6 * ring}px rgba(255,255,255,0.97), 0 26px 60px rgba(10,10,10,${0.38 * ring})`
              : reduced > 0 ? `0 ${40 * reduced}px ${90 * reduced}px rgba(0,0,0,0.35)` : undefined,
          }}
        >
          <div
            style={{
              position: "absolute", left: L.video.x - L.frame.x, top: L.video.y - L.frame.y, width: L.video.w, height: L.video.h,
              transformOrigin: `${face.x * 100}% ${face.y * 100}%`, transform: `translate(${cx}px, ${cy}px) scale(${zoom})`,
              filter: whipBlur > 0.3 ? `blur(${whipBlur}px)` : undefined,
            }}
          >
            {aroll ? <OffthreadVideo src={staticFile(aroll)} style={{ width: "100%", height: "100%" }} /> : <PresenterPlaceholder face={face} />}
          </div>
        </div>
        {beats.filter((b) => b.el).map((b) => {
          const from = Math.round(b.start * fps);
          const dur = Math.max(1, Math.round((b.end - b.start) * fps));
          return (
            <Sequence key={b.id} from={from} durationInFrames={dur} layout="none" name={`${b.layer}:${b.id}`}>
              <BeatWrap layer={b.layer} dur={dur} enter={b.enter} exit={b.exit}>{b.el}</BeatWrap>
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </PresenterContext.Provider>
  );
};

/** Overlays fade out quickly at the end of their beat; full graphics hard-cut (or move as a slab).
 *  Stacking: stage/full graphics (1) < floating face cam (2) < overlays (3). */
const BeatWrap: React.FC<{ layer: Layer; dur: number; enter?: Beat["enter"]; exit?: Beat["exit"]; children: React.ReactNode }> = ({ layer, dur, enter, exit, children }) => {
  const f = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const opacity = layer === "full" ? 1 : interpolate(f, [dur - 6, dur], [1, 0], clampOpt);
  let y = 0;
  if (layer === "full" && enter === "rise") y = interpolate(f, [0, RISE * fps], [height, 0], { ...clampOpt, easing: Easing.out(Easing.cubic) });
  if (layer === "full" && exit === "drop") y += interpolate(f, [dur - DROP * fps, dur], [0, height], { ...clampOpt, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity, zIndex: layer === "overlay" ? 3 : 1, transform: y ? `translateY(${y}px)` : undefined, boxShadow: y ? "0 -30px 90px rgba(0,0,0,0.35)" : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

/** Stand-in presenter so components can be previewed without any footage (Showcase / Playground). */
const PresenterPlaceholder: React.FC<{ face: Face }> = ({ face }) => (
  <AbsoluteFill style={{ background: "linear-gradient(160deg, #3A3F4B 0%, #23262E 55%, #191B21 100%)" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 22% 38% at 20% 45%, rgba(255,170,90,0.28), transparent 70%), radial-gradient(ellipse 18% 34% at 84% 52%, rgba(90,160,255,0.26), transparent 70%)" }} />
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <g transform={`translate(${face.x * 1920}, ${face.y * 1080})`} fill="#6E7482">
        <path d="M -560 790 C -560 400, -330 300, -150 270 L 150 270 C 330 300, 560 400, 560 790 Z" fill="#4A4F5C" />
        <rect x={-62} y={150} width={124} height={150} rx={50} />
        <ellipse cx={0} cy={30} rx={168} ry={215} />
      </g>
    </svg>
  </AbsoluteFill>
);
