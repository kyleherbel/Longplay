// Shared facts for video01 so every scene shows the same structure.
import React from "react";
import { AppWindow, Car, Copy, Fish, Rocket } from "lucide-react";
import { BuildResult } from "../../components/builds";

const I = { size: 38, strokeWidth: 2.2 };
export const BUILDS = [
  { icon: <AppWindow {...I} />, label: "Website" },
  { icon: <Fish {...I} />, label: "3D aquarium" },
  { icon: <Rocket {...I} />, label: "Animated explainer" },
  { icon: <Copy {...I} />, label: "Copy a real website" },
  { icon: <Car {...I} />, label: "3D racing game" },
];
// Verdicts exactly as the creator gives them on camera (per build).
// NOTE: the spoken running totals (1-2, 2-2, 3-2) don't add up; the scoreboard shows
// per-build winners only, and the final totals as wins: Claude 3, Neon 1, 1 tie.
export const RESULTS: BuildResult[] = ["claude", "tie", "neon", "claude", "claude"];
export const resultsBefore = (i: number): BuildResult[] => RESULTS.map((r, k) => (k < i ? r : null));
export const ROADMAP = ["What Google released", "The numbers", "Price & test rules", "The 5 builds", "Should you switch?"];
