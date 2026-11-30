// Edit QA: validates the assembled beat plan against the style-guide pacing rules.
// Run: npm run qa   (bundles this file for node with fonts stubbed)
import { PROJECTS } from "./projects/registry";

const only = process.argv[2];
for (const P of PROJECTS.filter((p) => !only || p.id === only)) {
console.log(`\n=== ${P.id} ===`);
type B = (typeof P.beats)[number];
const beats: B[] = [...P.beats].sort((a, b) => a.start - b.start);
const D = P.duration;
const mmss = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const problems: string[] = [];

// 1. sanity
for (const b of beats) {
  if (!(b.end > b.start)) problems.push(`beat ${b.id}: end <= start`);
  if (b.start < 0 || b.end > D + 0.01) problems.push(`beat ${b.id}: outside video`);
}
// 2. full-screen beats must not overlap each other; overlays must not sit on full beats
const full = beats.filter((b) => b.layer === "full" || b.layer === "pip");
for (let i = 1; i < full.length; i++) {
  if (full[i].start < full[i - 1].end - 0.02) problems.push(`overlap: ${full[i - 1].id} (${mmss(full[i - 1].start)}-${mmss(full[i - 1].end)}) & ${full[i].id} (${mmss(full[i].start)})`);
}
for (const o of beats.filter((b) => b.layer === "overlay" && b.el)) {
  const f = full.find((x) => o.start < x.end - 0.05 && o.end > x.start + 0.05);
  if (f) problems.push(`overlay ${o.id} (${mmss(o.start)}) sits on full beat ${f.id}`);
}
// 3. plain talking-head stretches (no beat with an element, no camera override)
const covered = beats.filter((b) => b.el || b.camera).map((b) => [b.start, b.end] as const).sort((a, b) => a[0] - b[0]);
let t = 0;
const gaps: [number, number][] = [];
for (const [s, e] of covered) {
  if (s - t > 0) gaps.push([t, s]);
  t = Math.max(t, e);
}
if (D - t > 0) gaps.push([t, D]);
const long = gaps.filter(([s, e]) => e - s > 8);
for (const [s, e] of long) problems.push(`plain talking head ${mmss(s)}-${mmss(e)} (${(e - s).toFixed(1)}s > 8s)`);
// 4. pacing per minute
const perMin: string[] = [];
for (let m = 0; m < Math.ceil(D / 60); m++) {
  const n = beats.filter((b) => b.el && b.start >= m * 60 && b.start < (m + 1) * 60).length;
  const clean = gaps.reduce((acc, [s, e]) => acc + Math.max(0, Math.min(e, (m + 1) * 60) - Math.max(s, m * 60)), 0);
  perMin.push(`${String(m).padStart(2, "0")}m ${String(n).padStart(2)} beats  ${"█".repeat(n)}  plain-face ${clean.toFixed(0)}s`);
  if (n < 4 && (m + 1) * 60 < D) problems.push(`minute ${m}: only ${n} beats (sparse — graphics or overlays needed)`);
}
const totals = { full: 0, overlay: 0, pip: 0, plain: gaps.reduce((a, [s, e]) => a + e - s, 0) };
for (const b of beats) if (b.el) totals[b.layer] += b.end - b.start;

console.log(`beats: ${beats.length} | duration ${mmss(D)}`);
console.log(`screen time: full cut-ins ${(100 * totals.full / D).toFixed(0)}% · overlays ${(100 * totals.overlay / D).toFixed(0)}% · pip ${(100 * totals.pip / D).toFixed(0)}% · plain talking head ${(100 * totals.plain / D).toFixed(0)}%`);
console.log(perMin.join("\n"));
console.log(problems.length ? `\n${problems.length} problem(s):\n- ` + problems.join("\n- ") : "\nno problems");
}
