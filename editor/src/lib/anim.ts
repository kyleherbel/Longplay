import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/** Seconds since the start of the current Sequence. */
export const useSec = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

/** 0→1 spring that starts at `at` seconds (relative to the Sequence). */
export const usePop = (at: number, damping = 14) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(at * fps), fps, config: { damping, stiffness: 170, mass: 0.8 } });
};

/** Linear 0→1 ramp from `at` over `dur` seconds, eased out. */
export const useRamp = (at: number, dur = 0.35) => {
  const t = useSec();
  return interpolate(t, [at, at + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
};

/** Count from `from` to `to` starting at `at`, over `dur` seconds. */
export const useCount = (at: number, to: number, dur = 0.7, from = 0) => {
  const t = useSec();
  return interpolate(t, [at, at + dur], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
};

/** Soft-focus entrance (blur → sharp), the signature text move of the glass look. */
export const blurIn = (p: number, rise = 14) => ({
  opacity: Math.min(1, p * 1.3),
  filter: `blur(${(1 - Math.min(1, p)) * 14}px)`,
  transform: `translateY(${(1 - p) * rise}px)`,
});

/** Standard entrance: fade + rise + slight scale. */
export const enter = (p: number, rise = 24) => ({
  opacity: Math.min(1, p * 1.4),
  transform: `translateY(${(1 - p) * rise}px) scale(${0.92 + 0.08 * p})`,
});
