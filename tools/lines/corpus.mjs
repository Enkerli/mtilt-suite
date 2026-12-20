#!/usr/bin/env node
/**
 * Line corpus from the suite's own generators, for the line model (tools/lines/README.md).
 *
 *   node tools/lines/corpus.mjs out.jsonl [count=2000] [seed=1]
 *
 * Each line: ProgGenie's engine writes an 8-bar progression from its corpus statistics (major or minor,
 * a random key), and Consort's melody generator writes a line over it, with its rhythm style, density,
 * range and variety drawn at random so the corpus is not one recipe. One JSON object per line:
 *   { source, key, tpb, bpm, notes: [{ t, d, p }], chords: [{ t, root, pcs }] }
 * with times in beats. No breath or velocity: the generators write none, so the model learns
 * expression only from takes.
 */
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createRequire } from "node:module";
import { generateLabels, realizeLabel, mulberry32 } from "../../packages/proggen/src/index.js";
import { framesFromLeadsheet } from "../../packages/arrange/dist/index.js";
import { generateMelody } from "../../packages/melody/dist/index.js";

const args = process.argv.slice(2);
const out = args.find((a) => !a.includes("=")) ?? "lines.jsonl";
const kv = Object.fromEntries(args.filter((a) => a.includes("=")).map((a) => a.split("=")));
const count = Number(kv.count ?? 2000), seed0 = Number(kv.seed ?? 1);
const require = createRequire(import.meta.url);
const table = JSON.parse(readFileSync(new URL("../../packages/proggen/src/data/transitions.json", import.meta.url)));
const KEYS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

const rows = [];
let skipped = 0;
for (let i = 0; i < count; i++) {
  const r = mulberry32(seed0 * 100003 + i);
  const mode = r() < 0.65 ? "major" : "minor";
  const key = KEYS[Math.floor(r() * 12)];
  try {
    const labels = generateLabels(table[mode], mode, { length: 8, seed: seed0 * 7 + i, method: r() < 0.5 ? "markov-cadence" : "markov", temperature: 0.8 + 0.6 * r() });
    const chords = labels.map((l) => realizeLabel(l, { tonic: key, mode })).filter(Boolean);
    if (chords.length < 4) { skipped++; continue; }
    const tpb = 480;
    const frames = framesFromLeadsheet(chords.map((c) => c.symbol).join(" | "), { ticksPerBeat: tpb, beatsPerBar: 4 });
    const lo = 55 + Math.floor(r() * 10);
    const m = generateMelody(frames, {
      ticksPerBeat: tpb, beatsPerBar: 4, seed: seed0 * 31 + i, tries: 24,
      range: [lo, lo + 14 + Math.floor(r() * 8)], density: 2 + 3.5 * r(),
      rhythm: r() < 0.5 ? "eighths" : "figures", chromatic: 0.4 * r(), variety: 0.5 + 0.5 * r(),
      // Fewer repeated notes than Consort's own default (Alex, 2026-12-20: "way fewer of those, throughout"):
      // the line model learns how often to repeat from this corpus.
      weights: { repeats: 1.0 },
    });
    rows.push(JSON.stringify({
      source: "consort-melody", key, mode, tpb, bpm: Math.round(70 + 70 * r()),
      notes: m.notes.map((n) => ({ t: n.startTick / tpb, d: n.durationTicks / tpb, p: n.pitch })),
      chords: frames.map((f) => ({ t: f.start / tpb, root: f.chord.rootPc, pcs: f.chord.pcs, sym: f.chord.symbol })),
    }));
  } catch (e) { skipped++; if (process.env.DEBUG) console.error(e); }
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, rows.join("\n") + "\n");
console.log(`wrote ${rows.length} lines to ${out} (${skipped} skipped)`);
