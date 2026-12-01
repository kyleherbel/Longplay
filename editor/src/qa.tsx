// Edit QA: validates the assembled beat plan against the style-guide rules.
// Run: npm run qa   (bundles this file for node with fonts stubbed)
//  1. sanity + overlaps
//  2. pacing (plain talking-head stretches, beats per minute)
//  3. presence — how much of the video the presenter is actually on screen
//  4. variety — which components carry the edit, and runs of the same one
import React from "react";
import { PROJECTS } from "./projects/registry";
import { camOf } from "./Edit";

const args = process.argv.slice(2);
const only = args.find((a) => !a.startsWith("--"));
const LIST = args.includes("--list"); // npm run qa -- <project> --list  → every beat, in order
const mmss = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const pct = (x: number, of: number) => `${((100 * x) / of).toFixed(0)}%`;

/** Component names inside a beat's element (looks through fragments and wrappers). */
const kinds = (el: React.ReactNode, depth = 0): string[] => {
  if (!React.isValidElement(el)) return Array.isArray(el) ? el.flatMap((c) => kinds(c, depth)) : [];
  const type = el.type as { name?: string; displayName?: string } | string | symbol;
  const kids = (el.props as { children?: React.ReactNode }).children;
  if (typeof type === "function" || typeof type === "object") {
    const name = (type as { displayName?: string; name?: string }).displayName ?? (type as { name?: string }).name;
    if (name) return [name];
  }
  return depth < 3 ? React.Children.toArray(kids).flatMap((c) => kinds(c, depth + 1)) : [];
};

let failed = false;
for (const P of PROJECTS.filter((p) => !only || p.id === only)) {
  console.log(`\n=== ${P.id} ===`);
  type B = (typeof P.beats)[number];
  const beats: B[] = [...P.beats].sort((a, b) => a.start - b.start);
  const D = P.duration;
  const problems: string[] = [];
  const notes: string[] = [];

  // 1. sanity
  for (const b of beats) {
    if (!(b.end > b.start)) problems.push(`beat ${b.id}: end <= start`);
    if (b.start < 0 || b.end > D + 0.01) problems.push(`beat ${b.id}: outside video`);
    if (b.cam && b.layer === "overlay") problems.push(`beat ${b.id}: \`cam\` does nothing on an overlay (use layer "pip" or "full")`);
  }
  // full-screen beats must not overlap each other; overlays must not sit on full beats
  const full = beats.filter((b) => b.layer === "full" || b.layer === "pip");
  for (let i = 1; i < full.length; i++) {
    if (full[i].start < full[i - 1].end - 0.02) problems.push(`overlap: ${full[i - 1].id} (${mmss(full[i - 1].start)}-${mmss(full[i - 1].end)}) & ${full[i].id} (${mmss(full[i].start)})`);
  }
  for (const o of beats.filter((b) => b.layer === "overlay" && b.el)) {
    const f = full.find((x) => o.start < x.end - 0.05 && o.end > x.start + 0.05);
    if (f) problems.push(`overlay ${o.id} (${mmss(o.start)}) sits on full beat ${f.id}`);
  }

  // 2. plain talking-head stretches (no beat with an element, no camera override)
  const covered = beats.filter((b) => b.el || b.camera).map((b) => [b.start, b.end] as const).sort((a, b) => a[0] - b[0]);
  let t = 0;
  const gaps: [number, number][] = [];
  for (const [s, e] of covered) {
    if (s - t > 0) gaps.push([t, s]);
    t = Math.max(t, e);
  }
  if (D - t > 0) gaps.push([t, D]);
  for (const [s, e] of gaps.filter(([s, e]) => e - s > 8)) problems.push(`plain talking head ${mmss(s)}-${mmss(e)} (${(e - s).toFixed(1)}s > 8s)`);

  // 3. presence: is the presenter on screen?  hidden = full cut-in with no face cam
  const hiddenBeats = beats.filter((b) => b.layer === "full" && !b.cam && b.el);
  const hidden: [number, number][] = [];
  for (const b of hiddenBeats) {
    const last = hidden[hidden.length - 1];
    if (last && b.start <= last[1] + 0.25) last[1] = Math.max(last[1], b.end);
    else hidden.push([b.start, b.end]);
  }
  const time = { hidden: 0, cam: 0, overlay: 0, plain: gaps.reduce((a, [s, e]) => a + e - s, 0) };
  for (const b of beats) {
    if (!b.el) continue;
    if (b.layer === "overlay") time.overlay += b.end - b.start;
    else if (camOf(b)) time.cam += b.end - b.start;
    else time.hidden += b.end - b.start;
  }
  if (D > 120 && time.hidden / D > 0.6) problems.push(`presenter hidden for ${pct(time.hidden, D)} of the video (> 60%): turn some full cut-ins into face-cam layouts (cam: "bubble-br", "split-left"…) or on-presenter overlays`);
  for (const [s, e] of hidden.filter(([s, e]) => e - s > 40)) problems.push(`presenter off screen ${mmss(s)}-${mmss(e)} (${(e - s).toFixed(0)}s > 40s): add a face cam to one of these cut-ins or return to the presenter`);
  const longestHidden = hidden.reduce((m, [s, e]) => Math.max(m, e - s), 0);

  // pacing per minute
  const perMin: string[] = [];
  for (let m = 0; m < Math.ceil(D / 60); m++) {
    const inMin = beats.filter((b) => b.el && b.start >= m * 60 && b.start < (m + 1) * 60);
    const clean = gaps.reduce((acc, [s, e]) => acc + Math.max(0, Math.min(e, (m + 1) * 60) - Math.max(s, m * 60)), 0);
    const mix = inMin.map((b) => (b.layer === "overlay" ? "o" : camOf(b) ? "c" : "F")).join("");
    perMin.push(`${String(m).padStart(2, "0")}m ${String(inMin.length).padStart(2)} beats  ${mix.padEnd(16)} plain-face ${clean.toFixed(0)}s`);
    if (inMin.length < 4 && (m + 1) * 60 < D) problems.push(`minute ${m}: only ${inMin.length} beats (sparse — graphics or overlays needed)`);
    if (inMin.length >= 5 && !inMin.some((b) => b.layer === "overlay" || camOf(b)) && (m + 1) * 60 < D) notes.push(`minute ${m}: every beat hides the presenter — add an on-presenter beat`);
  }

  // 4. variety
  const withKinds = beats.filter((b) => b.el).map((b) => ({ b, k: [...new Set(kinds(b.el))] }));
  const count: Record<string, number> = {};
  for (const { k } of withKinds) for (const name of k) count[name] = (count[name] ?? 0) + 1;
  const onFace = withKinds.filter(({ b }) => b.layer === "overlay");
  const faceCount: Record<string, number> = {};
  for (const { k } of onFace) for (const name of k) faceCount[name] = (faceCount[name] ?? 0) + 1;
  const faceKinds = Object.keys(faceCount).length;
  if (onFace.length >= 12 && faceKinds < 5) problems.push(`only ${faceKinds} kinds of on-presenter overlay in ${onFace.length} overlay beats — mix shoulder pop-ins, floating pills, captions, HUD chips (components/shoulder.tsx, overlays.tsx)`);
  for (const [name, n] of Object.entries(faceCount)) {
    if (onFace.length >= 12 && n / onFace.length > 0.45) notes.push(`${name} is ${pct(n, onFace.length)} of all on-presenter beats — vary it`);
  }
  for (let i = 2; i < onFace.length; i++) {
    const [a, b, c] = [onFace[i - 2], onFace[i - 1], onFace[i]];
    const same = a.k.length === 1 && a.k.join() === b.k.join() && b.k.join() === c.k.join();
    if (same && c.b.start - a.b.start < 60) notes.push(`${a.k[0]} three times in a row (${mmss(a.b.start)}, ${mmss(b.b.start)}, ${mmss(c.b.start)}) — swap one for a different on-presenter element`);
  }

  if (LIST) {
    for (const { b, k } of beats.map((b) => ({ b, k: [...new Set(kinds(b.el))] }))) {
      const how = b.layer === "overlay" ? "overlay" : camOf(b) ? `${b.layer}+${typeof camOf(b) === "string" ? camOf(b) : "cam"}` : "FULL";
      console.log(`${mmss(b.start).padStart(7)} ${(b.end - b.start).toFixed(1).padStart(5)}s  ${how.padEnd(16)} ${b.id.padEnd(22)} ${k.join(" + ") || (b.camera ? "(camera move)" : "")}`);
    }
    console.log("");
  }
  console.log(`beats: ${beats.length} | duration ${mmss(D)}`);
  console.log(`presenter: hidden behind full cut-ins ${pct(time.hidden, D)} · in a face-cam layout ${pct(time.cam, D)} · on screen with overlays ${pct(time.overlay, D)} · plain ${pct(time.plain, D)}`);
  console.log(`longest stretch without the presenter: ${longestHidden.toFixed(0)}s | face-cam beats: ${beats.filter((b) => camOf(b)).length} | on-presenter overlay kinds: ${faceKinds}`);
  console.log(`per minute (F = full cut-in, c = face-cam layout, o = overlay on the presenter):`);
  console.log(perMin.join("\n"));
  const top = (c: Record<string, number>) => Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ×${n}`).join(", ");
  console.log(`on-presenter components: ${top(faceCount) || "none"}`);
  console.log(`all components: ${top(count)}`);
  if (notes.length) console.log(`\n${notes.length} note(s):\n- ` + notes.join("\n- "));
  console.log(problems.length ? `\n${problems.length} problem(s):\n- ` + problems.join("\n- ") : "\nno problems");
  if (problems.length) failed = true;
}
if (failed) process.exitCode = 1;
