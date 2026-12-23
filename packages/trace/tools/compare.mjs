// SPDX-License-Identifier: CC0-1.0
/**
 * Trace's benchmark: every scene in src/bench.js, clean, with noise and in a
 * room, scored for Trace, for Fieldwork's YIN, and (when librosa is installed)
 * for librosa's pYIN. Prints a Markdown table.
 *
 *   node packages/trace/tools/compare.mjs [--no-pyin] [--only voice,sax]
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { scenes, render, score, addNoise, addRoom, noisyScenes } from "../src/bench.js";
import { track, PRESETS } from "../src/track.js";
import { writeWav } from "../src/wav.js";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const usePyin = !args.includes("--no-pyin");
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
const tmp = mkdtempSync(join(tmpdir(), "trace-bench-"));

let fieldwork = null;
try { fieldwork = await import("../../fieldwork/src/analyze.js"); } catch { /* not beside it */ }

const conditions = [
  { id: "clean", f: (x) => x },
  { id: "noise 20 dB", f: (x) => addNoise(x, 20) },
  { id: "noise 10 dB", f: (x) => addNoise(x, 10) },
  { id: "room", f: (x, sr) => addRoom(x, sr) },
];

const rows = [];
for (const sc of scenes()) {
  if (only && !only.includes(sc.id)) continue;
  const r = render(sc.ph, sc.timbre, sc.opts);
  const range = PRESETS[sc.preset];
  for (const cond of conditions) {
    const x = cond.f(r.x, r.sampleRate);
    const out = { scene: sc.id, condition: cond.id };
    const t0 = Date.now();
    out.trace = score(track(x, r.sampleRate, { preset: sc.preset }), r.truth);
    out.traceMs = Date.now() - t0;
    if (fieldwork) {
      const a = fieldwork.analyzeAudio(x, r.sampleRate, { hopSeconds: 0.004, ...range });
      const curve = { t: a.frames.map((f) => f.t), hz: a.frames.map((f) => (f.voiced ? f.f0 : 0)) };
      out.fieldwork = score(curve, r.truth);
    }
    if (usePyin) {
      try {
        const wav = join(tmp, `${sc.id}-${cond.id.replace(/\W+/g, "_")}.wav`), csv = wav.replace(/\.wav$/, ".csv");
        writeFileSync(wav, writeWav(x, r.sampleRate, { float: true }));
        execFileSync("python3", ["-I", join(here, "pyin.py"), wav, String(range.fMin), String(range.fMax), "0.004", csv], { stdio: "pipe" });
        const lines = readFileSync(csv, "utf8").trim().split("\n").map((l) => l.split(",").map(Number));
        out.pyin = score({ t: lines.map((l) => l[0]), hz: lines.map((l) => l[1]) }, r.truth);
      } catch (e) { out.pyinError = String(e.message).split("\n")[0]; }
    }
    rows.push(out);
    process.stderr.write(`${sc.id} / ${cond.id} done\n`);
  }
}

// The noisier scenes (drums under a line, a second voice joining, hiss): Trace with salience (the default)
// and with YIN alone, against the line it was given.
const noisy = [];
if (!args.includes("--no-noisy")) for (const s of noisyScenes()) {
  if (only && !only.includes(s.id)) continue;
  noisy.push({ scene: s.id, label: s.label, trace: score(track(s.x, s.sampleRate, { preset: s.preset }), s.truth), yin: score(track(s.x, s.sampleRate, { preset: s.preset, salience: 0 }), s.truth) });
  process.stderr.write(`${s.id} done\n`);
}

const pct = (v) => (v == null ? "–" : (100 * v).toFixed(1));
const c = (v) => (v == null || Number.isNaN(v) ? "–" : v.toFixed(1));
const cell = (s) => (s ? `${pct(s.rpa50)} · ${pct(s.rpa10)} · ${c(s.medianCents)}` : "–");
console.log("| Scene | Condition | Trace | librosa pYIN | Fieldwork YIN | Trace voicing (recall / false alarm) |");
console.log("|---|---|---|---|---|---|");
for (const r of rows) console.log(`| ${r.scene} | ${r.condition} | ${cell(r.trace)} | ${cell(r.pyin)} | ${cell(r.fieldwork)} | ${pct(r.trace.recall)} / ${pct(r.trace.falseAlarm)} |`);
console.log("\nEach cell: share of voiced frames within 50 cents · within 10 cents · median error in cents.");
if (noisy.length) {
  console.log("\n| Noisier scene | Trace | Trace, YIN alone | Trace voicing (recall / false alarm) |\n|---|---|---|---|");
  for (const r of noisy) console.log(`| ${r.label} | ${cell(r.trace)} | ${cell(r.yin)} | ${pct(r.trace.recall)} / ${pct(r.trace.falseAlarm)} |`);
}
if (args.includes("--json")) writeFileSync(args[args.indexOf("--json") + 1], JSON.stringify(rows, null, 1));
