// Where the presenter is, and every way the face cam can stay on screen.
// Edit.tsx provides the presenter's head position (per project) through context so
// on-presenter components (shoulder pop-ins, floating pills) place themselves around
// the head instead of assuming a perfectly centred framing.
import { createContext, useContext } from "react";

export const W = 1920;
export const H = 1080;

/** Head position as a fraction of the frame (also the zoom anchor for punch-ins). */
export type Face = { x: number; y: number };
export const DEFAULT_FACE: Face = { x: 0.5, y: 0.3 };

export const PresenterContext = createContext<{ face: Face }>({ face: DEFAULT_FACE });
/** Head centre in screen px (1920x1080) for the presenter at normal framing. */
export const usePresenter = () => {
  const { face } = useContext(PresenterContext);
  return { face, headX: face.x * W, headY: face.y * H };
};

/* ------------------------------------------------------------------ face-cam layouts */
// STAGE layouts: the presenter shrinks into a frame on the white stage and the beat's
// element fills the free area (`camFree`). Use with `layer: "pip"`.
// FLOAT layouts: a small face cam sits ON TOP of a full-screen graphic or recording
// (the classic "screen + face cam" look). Use with `layer: "full"` + `cam`.
export type CamPreset =
  | "pip-left" | "pip-right"      // 16:9 frame, panel beside it
  | "split-left" | "split-right"  // tall portrait tile, graphic gets the other 60 %
  | "half-left" | "half-right"    // presenter keeps half the frame at full height, a panel slides over the other half
  | "card"                        // framed presenter centred on the stage, caption strip below
  | "bubble-br" | "bubble-bl" | "bubble-tr" | "bubble-tl" | "bubble-mr" | "bubble-ml" // round face cam over a full graphic (b/t/m = bottom/top/middle)
  | "tile-br" | "tile-bl" | "tile-tr" | "tile-tl" | "tile-mr" | "tile-ml";             // rounded-window face cam over a full graphic
/** Custom frame in screen px. `zoom` = how large the presenter is inside it (1 = as shot). */
export type CamFrame = { x: number; y: number; w: number; h: number; radius?: number; zoom?: number; faceAt?: Face; float?: boolean };
export type Cam = CamPreset | CamFrame;

export type Rect = { x: number; y: number; w: number; h: number };
/** Resolved layout: frame rect + radius, and the rect the whole A-roll picture occupies. */
export type CamLayout = { frame: Rect; r: number; video: Rect; float: boolean };

export const FULL_LAYOUT: CamLayout = { frame: { x: 0, y: 0, w: W, h: H }, r: 0, video: { x: 0, y: 0, w: W, h: H }, float: false };

/** "half" layouts: the picture keeps `video` px of width, the panel covers the other `panel` px
 *  (they overlap so the panel's rounded inner corners sit on the picture). */
export const HALF = { video: 960, panel: 1018 };
const BUBBLE = 300, TILE = { w: 500, h: 330 }, EDGE = 56;
const corner = (c: string, w: number, h: number) => ({
  x: c.endsWith("r") ? W - EDGE - w : EDGE,
  y: c.startsWith("b") ? H - EDGE - h : c.startsWith("m") ? (H - h) / 2 : EDGE,
});

const presetFrame = (cam: CamPreset, face: Face): CamFrame => {
  const pipW = W * 0.47, pipH = H * 0.47;
  switch (cam) {
    case "pip-left": return { x: 80, y: (H - pipH) / 2, w: pipW, h: pipH, radius: 34, zoom: 0.47, faceAt: face };
    case "pip-right": return { x: W - 80 - pipW, y: (H - pipH) / 2, w: pipW, h: pipH, radius: 34, zoom: 0.47, faceAt: face };
    case "split-left": return { x: 70, y: 70, w: 720, h: 940, radius: 44, zoom: 1.12, faceAt: { x: 0.5, y: 0.34 } };
    case "split-right": return { x: W - 70 - 720, y: 70, w: 720, h: 940, radius: 44, zoom: 1.12, faceAt: { x: 0.5, y: 0.34 } };
    case "half-left": return { x: 0, y: 0, w: HALF.video, h: H, radius: 0, zoom: 1.18, faceAt: { x: 0.47, y: 0.3 } };
    case "half-right": return { x: W - HALF.video, y: 0, w: HALF.video, h: H, radius: 0, zoom: 1.18, faceAt: { x: 0.53, y: 0.3 } };
    case "card": return { x: (W - 1180) / 2, y: 84, w: 1180, h: 664, radius: 40, zoom: 1180 / W, faceAt: face };
    default: {
      const [kind, c] = cam.split("-");
      if (kind === "bubble") return { ...corner(c, BUBBLE, BUBBLE), w: BUBBLE, h: BUBBLE, radius: BUBBLE / 2, zoom: 0.5, faceAt: { x: 0.5, y: 0.4 }, float: true };
      return { ...corner(c, TILE.w, TILE.h), w: TILE.w, h: TILE.h, radius: 30, zoom: 0.56, faceAt: { x: 0.5, y: 0.36 }, float: true };
    }
  }
};

/** Resolve a cam (preset or custom frame) to screen geometry. The A-roll always covers the frame. */
export const camLayout = (cam: Cam, face: Face): CamLayout => {
  const f = typeof cam === "string" ? presetFrame(cam, face) : cam;
  const k = Math.max(f.zoom ?? f.w / W, f.w / W, f.h / H); // never smaller than "cover"
  const vw = W * k, vh = H * k;
  const at = f.faceAt ?? { x: 0.5, y: 0.4 };
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const left = clamp(at.x * f.w - face.x * vw, f.w - vw, 0);
  const top = clamp(at.y * f.h - face.y * vh, f.h - vh, 0);
  return {
    frame: { x: f.x, y: f.y, w: f.w, h: f.h },
    r: f.radius ?? 34,
    video: { x: f.x + left, y: f.y + top, w: vw, h: vh },
    float: f.float ?? false,
  };
};

const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const mixRect = (a: Rect, b: Rect, p: number): Rect => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p) });
/** Blend two layouts (the picture keeps covering the frame the whole way). */
export const mixLayout = (a: CamLayout, b: CamLayout, p: number): CamLayout => ({
  frame: mixRect(a.frame, b.frame, p), r: mix(a.r, b.r, p), video: mixRect(a.video, b.video, p), float: b.float,
});

/** Free area (screen px) the beat's element should fill for a STAGE layout. */
export const camFree = (cam: CamPreset): Rect => {
  switch (cam) {
    case "pip-left": return { x: 1010, y: 150, w: 830, h: 780 };
    case "pip-right": return { x: 80, y: 150, w: 830, h: 780 };
    case "split-left": return { x: 860, y: 90, w: 980, h: 900 };
    case "split-right": return { x: 80, y: 90, w: 980, h: 900 };
    case "half-left": return { x: W - HALF.panel + 84, y: 100, w: HALF.panel - 164, h: 880 };
    case "half-right": return { x: 80, y: 100, w: HALF.panel - 164, h: 880 };
    case "card": return { x: 240, y: 790, w: 1440, h: 230 };
    default: return { x: 0, y: 0, w: W, h: H };
  }
};
