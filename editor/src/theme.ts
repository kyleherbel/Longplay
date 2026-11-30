import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

// Per-creator theme. Members swap these values for their own brand kit.
// video01 look (creator feedback 2026-11-30): WHITE stage, BLACK text, BLACK accents,
// frosted-glass surfaces; color comes only from real brand logos / brand colors.
const inter = loadInter("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] });

export const theme = {
  // stage
  stage: "#F6F6F4",
  stageCenter: "#FFFFFF",
  dot: "rgba(10, 10, 10, 0.07)",
  // text on stage (and on white cards — same thing now)
  text: "#0A0A0A",
  textSoft: "#6B6B73",
  accent: "#0A0A0A",
  ink: "#0A0A0A",
  inkSoft: "#6B6B73",
  accentInk: "#0A0A0A",
  // emphasis chip: inverted black block
  emBg: "#0A0A0A",
  emText: "#FFFFFF",
  // surfaces
  glass: "linear-gradient(145deg, rgba(255,255,255,0.92), rgba(255,255,255,0.62))",
  glassBorder: "rgba(10, 10, 10, 0.08)",
  glassBlur: "blur(24px) saturate(140%)",
  white: "#FFFFFF",
  shadow: "0 1px 0 rgba(255,255,255,0.9) inset, 0 22px 60px rgba(10, 10, 10, 0.10), 0 2px 8px rgba(10,10,10,0.04)",
  slot: "rgba(10, 10, 10, 0.035)",
  slotBorder: "rgba(10, 10, 10, 0.07)",
  // semantic
  negative: "#E5484D",
  positive: "#12A150",
  sans: inter.fontFamily,
  numbers: inter.fontFamily,
  hand: inter.fontFamily,
  radius: 28,
};

// Contender identity = REAL logos (see Logo) + their brand color for chart lines/dots.
export const tones = {
  neon: { color: "#3C7BF4", light: "#3C7BF4", soft: "rgba(60, 123, 244, 0.12)", label: "Gemini 4 Neon", logo: "logos/gemini-icon.svg" },
  claude: { color: "#D97757", light: "#D97757", soft: "rgba(217, 119, 87, 0.14)", label: "Claude Opus 5.5", logo: "logos/claude-icon.svg" },
  neutral: { color: "#6B6B73", light: "#6B6B73", soft: "rgba(10, 10, 10, 0.06)", label: "", logo: "" },
  accent: { color: "#0A0A0A", light: "#0A0A0A", soft: "rgba(10, 10, 10, 0.08)", label: "", logo: "" },
  negative: { color: "#E5484D", light: "#E5484D", soft: "rgba(229, 72, 77, 0.12)", label: "", logo: "" },
  positive: { color: "#12A150", light: "#12A150", soft: "rgba(18, 161, 80, 0.12)", label: "", logo: "" },
} as const;

export type Tone = keyof typeof tones;
