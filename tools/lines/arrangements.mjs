#!/usr/bin/env node
/**
 * Arrangements for teaching arrangement words (smooth, open, busy...): Consort's arranger harmonizes the first four
 * bars of melodies from the line corpus (Consort melodies over ProgGenie progressions), for a choir (SATB) or a
 * sax section, with its voice-leading weights pushed toward or away from smoothness at random, so the pool runs
 * from carefully led to jumpy. Read by tools/lines/arrwords.py.
 *
 *   node tools/lines/arrangements.mjs corpus.jsonl out.jsonl [count=300] [seed=1]
 *
 * Each melody is arranged four times (the arranger's own weights, then three leans), so a word can choose among
 * versions of the same melody. One JSON object per row: { melody, section, bpm, seconds, lean, parts: [{ id, notes: [[start, dur, pitch]] }], chords: [[t, sym]] }
 * with times in seconds.
 */
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { arrange, SATB, SAX_SOLI, defaultWeights } from "../../packages/arrange/dist/index.js";
import { mulberry32 } from "../../packages/proggen/src/index.js";

const args = process.argv.slice(2);
const [inp, out] = args.filter((a) => !a.includes("="));
const kv = Object.fromEntries(args.filter((a) => a.includes("=")).map((a) => a.split("=")));
const count = Number(kv.count ?? 300), seed0 = Number(kv.seed ?? 1);
const rows0 = readFileSync(inp, "utf8").split("\n").filter(Boolean).map((r) => JSON.parse(r));
const SMOOTHING = ["motion", "leap", "innerLeap", "bassMotion", "par58", "hidden58", "overlap", "awkward", "leadingTone", "seventhRes", "moveOnPassing", "outerSimilar", "parallel", "switch"];
const TPB = 480, BEATS = 16;

const rows = []; let skipped = 0;
for (let i = 0; i < count; i++) {
  const m = Math.floor(i / 4), v = i % 4;
  const rm = mulberry32(seed0 * 7919 + m), r = mulberry32(seed0 * 104729 + i);
  const src = rows0[Math.floor(rm() * rows0.length)];
  const mel = src.notes.filter((n) => n.t < BEATS).map((n) => ({ pitch: n.p, startTick: Math.round(n.t * TPB), durationTicks: Math.round(Math.min(n.d, BEATS - n.t) * TPB) }));
  const ch = src.chords.filter((c) => c.t < BEATS);
  if (mel.length < 6 || !ch.length) { skipped++; continue; }
  const frames = ch.map((c, j) => ({ start: Math.round(c.t * TPB), end: Math.round((j + 1 < ch.length ? ch[j + 1].t : BEATS) * TPB), chord: { symbol: c.sym, rootPc: c.root, pcs: c.pcs } }));
  const section = rm() < 0.7 ? SATB : SAX_SOLI;
  const lean = v === 0 ? 0 : 2 * r() - 1;                     // -1 away from smoothness, +1 toward it
  const w = defaultWeights();
  if (v) for (const k of SMOOTHING) if (k in w) w[k] = w[k] * Math.exp(2.2 * lean + 0.6 * (r() - 0.5));
  if (lean < -0.4) { w.motion = -0.05 * r(); w.leap = -0.3 * r(); w.innerLeap = -0.3 * r(); }
  try {
    const res = arrange(mel, frames, { section, ticksPerBeat: TPB, weights: w });
    const bpm = 72 + Math.round(24 * rm()), spb = 60 / bpm;
    rows.push(JSON.stringify({ melody: m, section: section === SATB ? "choir" : "sax section", bpm, seconds: +(BEATS * spb).toFixed(3), lean: +lean.toFixed(3),
      parts: res.parts.map((p) => ({ id: p.part.id, lead: !!p.part.lead, notes: p.notes.map((n) => [+(n.startTick / TPB * spb).toFixed(3), +(n.durationTicks / TPB * spb).toFixed(3), n.pitch]) })),
      chords: ch.map((c) => [+(c.t * spb).toFixed(3), c.sym]) }));
  } catch (e) { skipped++; if (process.env.DEBUG) console.error(e); }
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, rows.join("\n") + "\n");
console.log(`wrote ${rows.length} arrangements to ${out} (${skipped} skipped)`);
