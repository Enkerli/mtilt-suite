#!/usr/bin/env node
/**
 * Progressions for teaching chord words (tools/lines/chordwords.py), from the suite's own generators.
 *
 *   node tools/lines/chords.mjs out.jsonl [count=600] [seed=1]
 *
 * Each row: ProgGenie writes four chords from its corpus statistics (major or minor, a random key, a random
 * temperature, so some are plain and some wander), and about half get some of Consort's chord colours
 * (approach dominants, substitutes, chromatic mediants, constant structure, modal colour...) at a random
 * amount. One JSON object per row: { key, tonic, mode, labels, colours, chords: [{ root, pcs, sym }] }.
 * Tensions and voicings are added in Python, so the same progression can be heard plain or spiced.
 */
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { generateLabels, realizeLabel, mulberry32 } from "../../packages/proggen/src/index.js";
import { framesFromLeadsheet, colourFrames } from "../../packages/arrange/dist/index.js";

const args = process.argv.slice(2);
const out = args.find((a) => !a.includes("=")) ?? "chords.jsonl";
const kv = Object.fromEntries(args.filter((a) => a.includes("=")).map((a) => a.split("=")));
const count = Number(kv.count ?? 600), seed0 = Number(kv.seed ?? 1);
const table = JSON.parse(readFileSync(new URL("../../packages/proggen/src/data/transitions.json", import.meta.url)));
const KEYS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const COLOURS = ["approach", "substitute", "mediant", "constant", "modal", "augmented", "alternate"];

const rows = []; let skipped = 0;
for (let i = 0; i < count; i++) {
  const r = mulberry32(seed0 * 100019 + i);
  const mode = r() < 0.6 ? "major" : "minor"; const k = Math.floor(r() * 12); const key = KEYS[k];
  try {
    const labels = generateLabels(table[mode], mode, { length: 4, seed: seed0 * 13 + i, method: r() < 0.5 ? "markov-cadence" : "markov", temperature: 0.7 + 1.0 * r() });
    const chords = labels.map((l) => realizeLabel(l, { tonic: key, mode })).filter(Boolean);
    if (chords.length < 4) { skipped++; continue; }
    let frames = framesFromLeadsheet(chords.map((c) => c.symbol).join(" | "), { ticksPerBeat: 480, beatsPerBar: 4 });
    const used = [];
    if (r() < 0.5) {
      const amounts = {};
      for (const c of COLOURS) if (r() < 0.35) { amounts[c] = [1 / 3, 2 / 3, 1][Math.floor(r() * 3)]; }
      const res = colourFrames(frames, amounts, { tonicPc: k, mode, seed: seed0 * 17 + i });
      frames = res.frames; for (const e of res.edits) if (!used.includes(e.colour)) used.push(e.colour);
    }
    rows.push(JSON.stringify({ key, tonic: k, mode, labels, colours: used,
      chords: frames.map((f) => ({ root: f.chord.rootPc, pcs: f.chord.pcs, sym: f.chord.symbol })) }));
  } catch (e) { skipped++; if (process.env.DEBUG) console.error(e); }
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, rows.join("\n") + "\n");
console.log(`wrote ${rows.length} progressions to ${out} (${skipped} skipped)`);
