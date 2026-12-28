#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * Sung ensembles, from duets to the full choir: what the "sung" preset is judged on.
 *
 *   node packages/trace/tools/choir-eval.mjs [--opts '{"preset":"sung"}'] [--seconds 12]
 *
 * Each CC0 score of the test corpus is sung by the synthetic choir (bench.js fromScore: each voice on its own
 * vowel, with its own vibrato, drift and scoops) in full, as a trio (its lowest three voices) and as a duet (its
 * outer voices), plus the benchmark's close-harmony quartet. Prints, per group, each voice within 50 and 10 cents
 * (share of its sounding frames), averaged over voices and pieces. Needs nothing outside the repository.
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readScoreMidi, lines, excerpt } from "../src/scores.js";
import { fromScore, ensemble, score } from "../src/bench.js";
import { trackEnsemble } from "../src/ensemble.js";

const here = dirname(fileURLToPath(import.meta.url));
const corpus = join(here, "../../fieldwork/sources");
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const opts = JSON.parse(opt("opts", "{}")), seconds = Number(opt("seconds", 12));

const reg = JSON.parse(readFileSync(join(corpus, "test-corpus.json"), "utf8"));
const scores = reg.items.filter((x) => x.kind === "score" && x.file?.endsWith(".mid") && !x.melody);
const groups = { full: [], trio: [], duet: [] };
const run = (e, V) => {
  const { voices } = trackEnsemble(e.x, e.sampleRate, { ...opts, voices: V });
  const s = voices.map((v, i) => score(v, e.truths[i]));
  return [s.reduce((a, x) => a + x.rpa50, 0) / V, s.reduce((a, x) => a + x.rpa10, 0) / V];
};
const median = (l) => { const m = l.notes.map((n) => n.midi).sort((a, b) => a - b); return m[m.length >> 1]; };
for (const it of scores) {
  const ls = excerpt(lines(readScoreMidi(readFileSync(join(corpus, it.file)))), 0, seconds).filter((l) => l.notes.length);
  const low = [...ls].sort((a, b) => median(a) - median(b));
  const sets = { full: low, trio: low.slice(0, 3), duet: [low[0], low.at(-1)] };
  for (const g of Object.keys(sets)) groups[g].push([it.id, ...run(fromScore(sets[g]), sets[g].length)]);
}
const q = ensemble({ kind: "quartet" });
groups.full.push(["bench-quartet", ...run(q, q.parts)]);
const pct = (v) => (100 * v).toFixed(0);
for (const g of Object.keys(groups)) {
  const m = (i) => groups[g].reduce((a, x) => a + x[i], 0) / groups[g].length;
  console.log(`${g.padEnd(5)} within 50 ${pct(m(1))}%, within 10 ${pct(m(2))}%   (${groups[g].map((x) => `${x[0]} ${pct(x[1])}`).join(", ")})`);
}
