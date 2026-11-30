// Dev-only: renders shared components in isolation for visual checks.
import React from "react";
import { Sequence } from "remotion";
import { BuildCompare, PromptCard, ScoreStrip } from "./components/builds";
import { BUILDS, resultsBefore } from "./projects/video01/shared";

export const Playground: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={150}>
      <BuildCompare title="Test 1: **Website**" left={{ tone: "neon", footage: { label: "Neon's website" } }} right={{ tone: "claude", footage: { label: "Claude's website" } }}
        focus={[{ at: 1, side: "left" }]} captions={[{ side: "left", text: "Sky scroll animation", at: 1.5, mood: "good" }, { side: "left", text: "Too much text", at: 2.2, mood: "bad" }]} verdict={{ text: "Claude wins", tone: "claude", at: 3 }} />
    </Sequence>
    <Sequence from={150} durationInFrames={150}>
      <ScoreStrip builds={BUILDS} results={resultsBefore(2)} stamp={{ index: 2, result: "neon", at: 1 }} totals={{ at: 2, items: [{ tone: "claude", label: "Claude", value: "3 wins" }, { tone: "neon", label: "Neon", value: "1 win" }, { label: "Tie", value: "1" }] }} />
    </Sequence>
    <Sequence from={300} durationInFrames={150}>
      <PromptCard title="The **prompt**" prompt="Build a one-page website for Aurora Trails, a made-up tour company that runs northern lights trips to Iceland." />
    </Sequence>
  </>
);
