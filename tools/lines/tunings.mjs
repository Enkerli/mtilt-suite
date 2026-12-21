#!/usr/bin/env node
/**
 * The suite's adaptive just intonation (packages/theory, intonation.ts) for each progression of chords.jsonl,
 * for teaching tuning words (tools/lines/tunewords.py). Three readings per progression, one per setting of the
 * harmonic seventh: "all" (every minor seventh is 7/4, the suite's default), "dominant" (only over a major third),
 * "none" (five-limit: 9/5). One JSON object per row of chords.jsonl, in the same order:
 *   { all: [offsets per chord], dominant: [...], none: [...] }   offsets: { pitch class: cents from equal temperament }
 *
 *   node tools/lines/tunings.mjs chords.jsonl tunings.jsonl
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { tuneProgression } from "../../packages/theory/dist/index.js";

const [inp, out] = process.argv.slice(2);
const rows = readFileSync(inp, "utf8").split("\n").filter(Boolean).map((r) => JSON.parse(r));
const round = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(2)]));
const res = rows.map((r) => {
  const chords = r.chords.map((c) => ({ rootPc: c.root, pcs: c.pcs }));
  const o = {};
  for (const s of ["all", "dominant", "none"]) o[s] = tuneProgression(chords, { harmonicSeventh: s }).map((x) => round(x.offsets));
  return JSON.stringify(o);
});
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, res.join("\n") + "\n");
console.log(`wrote ${res.length} readings to ${out}`);
