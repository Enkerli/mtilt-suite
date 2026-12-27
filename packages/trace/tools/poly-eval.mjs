#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
/**
 * Polyphonic evaluation: one score for the ensemble tracker over everything with a known answer, so that each
 * change shows whether it helped and where.
 *
 *   node packages/trace/tools/poly-eval.mjs [--quick] [--only name,…] [--record [history]] [--note text] [--md]
 *                                           [--seconds 12] [--model judge.js] [--json out.json] [--opts '{…}']
 *
 * The material, each with every voice's true pitch curve:
 *   - CC0 scores from the test corpus (four SATB chorales and anthems, Gibbons's five-part Silver Swan), sung
 *     by the synthetic choir, played on a real Steinway B, and played by real saxophones (VCSL's tenor and
 *     saxello, each part from its nearest recorded note);
 *   - rich piano chords (sevenths to thirteenths, clusters, quartal), four and five notes, on the Steinway;
 *   - a five-part sax soli progression on the real saxophones;
 *   - the benchmark's close-harmony quartet and sax section (synthesised).
 * Items that need VCSL are skipped where it isn't found (VCSL_DIR, or Fieldwork's checkout).
 *
 * `--opts '{"loo":true}'` passes options to the ensemble tracker, to try one before making it the default.
 *
 * Per item: each voice within 50 and 10 cents (share of its sounding frames), the chords' names and full
 * voicings (share of time). The summary is the mean over items. `--record` writes eval/poly-scores.json and
 * adds a line to eval/history.jsonl (commit, date, summary); `--quick` runs the subset the tests guard.
 */
import { readFileSync, writeFileSync, appendFileSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execSync } from "node:child_process";
import { readScoreMidi, lines, excerpt, scoreChords } from "../src/scores.js";
import { fromScore, ensemble, score } from "../src/bench.js";
import { trackEnsemble } from "../src/ensemble.js";
import { chordsOf } from "../src/chords.js";
import { chordAgreement } from "./score-bench.mjs";
import { loadSampleSet, playSampled, findVcsl } from "../src/sampled.js";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");
const corpusDir = join(root, "packages/fieldwork/sources");
const evalDir = join(here, "../eval");

/** Rich chords, lowest note first: what a pianist voices, where an unquantized tracker earns its keep. */
export const PIANO_CHORDS = {
  4: [[48, 55, 59, 64], [45, 55, 60, 64], [50, 60, 65, 69], [43, 53, 59, 64], [41, 52, 57, 64], [44, 54, 60, 62], [46, 56, 62, 67], [40, 50, 55, 59], [43, 48, 53, 58], [48, 59, 62, 64]],
  5: [[36, 52, 55, 59, 62], [45, 55, 60, 64, 71], [38, 53, 57, 60, 64], [43, 53, 59, 64, 69], [41, 57, 60, 64, 67], [37, 53, 59, 63, 67], [44, 55, 60, 63, 67], [40, 50, 55, 59, 66], [43, 48, 53, 58, 63], [36, 52, 57, 62, 67]],
};
/** Five-part sax soli, lowest first (bari, tenor 2, tenor 1, alto 2, alto 1). */
export const SAX_SOLI = [[38, 53, 57, 60, 64], [43, 53, 59, 64, 69], [36, 52, 59, 62, 67], [45, 55, 61, 64, 70], [38, 53, 57, 60, 64], [37, 53, 59, 63, 67], [36, 52, 57, 62, 67]];

/** Chords held one after another, as score lines (voice i = the i-th lowest note). */
export function chordLines(chords, dur = 1.6, gap = 0.08) {
  const k = chords[0].length;
  return Array.from({ length: k }, (_, v) => ({ name: `voice ${v + 1}`, notes: chords.map((c, i) => ({ t0: i * dur, t1: (i + 1) * dur - gap, midi: c[v] })) }));
}

const SAX_PARTS = { 4: ["tenorNV", "tenor", "saxello", "saxello"], 5: ["tenorNV", "tenor", "tenor", "saxello", "saxello"] };

let OPTS = {};
function scoreItem(e, ls, voices) {
  const { voices: got } = trackEnsemble(e.x, e.sampleRate, { ...OPTS, voices });
  const per = got.map((v, i) => score(v, e.truths[i]));
  const chords = chordAgreement(chordsOf(got), scoreChords(ls));
  return { voices: per.map((s) => ({ in50: +s.rpa50.toFixed(3), in10: +s.rpa10.toFixed(3) })), names: +chords.names.toFixed(3), voicings: +chords.voicings.toFixed(3) };
}

/** Every item: { id, title, needs ("vcsl" or null), run() → result }. */
export function items({ seconds = 12, quick = false } = {}) {
  const reg = JSON.parse(readFileSync(join(corpusDir, "test-corpus.json"), "utf8"));
  const scores = reg.items.filter((x) => x.kind === "score" && x.file?.endsWith(".mid") && !x.melody);
  const out = [];
  let sets = null;
  const vcsl = findVcsl();
  const S = (name) => {
    sets ??= {};
    return (sets[name] ??= loadSampleSet(name, { vcsl, cacheDir: join(root, "build/trace-samples") }));
  };
  for (const it of scores) {
    const ls = () => excerpt(lines(readScoreMidi(readFileSync(join(corpusDir, it.file)))), 0, seconds).filter((l) => l.notes.length);
    const short = it.id;
    out.push({ id: `${short}/sung`, title: `${it.title.split(":")[0]}, sung (synthetic choir)`, needs: null, run: () => { const l = ls(); return scoreItem(fromScore(l), l, l.length); } });
    out.push({ id: `${short}/piano`, title: `${it.title.split(":")[0]}, on a real Steinway`, needs: "vcsl", run: () => { const l = ls(); return scoreItem(playSampled(l, [S("piano")]), l, l.length); } });
    out.push({ id: `${short}/saxes`, title: `${it.title.split(":")[0]}, on real saxophones`, needs: "vcsl", run: () => { const l = ls(); const parts = SAX_PARTS[l.length] ?? SAX_PARTS[5]; return scoreItem(playSampled(l, parts.map(S)), l, l.length); } });
  }
  for (const k of [4, 5]) out.push({ id: `piano-chords-${k}`, title: `Rich piano chords, ${k} notes, real Steinway`, needs: "vcsl", run: () => { const l = chordLines(PIANO_CHORDS[k]); return scoreItem(playSampled(l, [S("piano")]), l, k); } });
  out.push({ id: "sax-soli-5", title: "Sax soli, five parts, real saxophones", needs: "vcsl", run: () => { const l = chordLines(SAX_SOLI, 1.4, 0.03); return scoreItem(playSampled(l, SAX_PARTS[5].map(S)), l, 5); } });
  for (const kind of ["quartet", "sax"]) out.push({
    id: `bench-${kind}`, title: kind === "sax" ? "Benchmark sax section (synthesised)" : "Benchmark close-harmony quartet (synthesised)", needs: null,
    run: () => {
      const e = ensemble({ kind }); let t = 0;
      const l = e.chords[0].midis.map((_, v) => ({ notes: e.chords.map((c) => ({ t0: c.t0, t1: c.t1, midi: c.midis[v] })) }));
      return scoreItem(e, l, e.parts);
    },
  });
  if (quick) return out.filter((x) => QUICK.includes(x.id));
  return out.map((x) => ({ ...x, skip: x.needs === "vcsl" && !vcsl }));
}

/** What the tests guard: fast, and needing nothing outside the repository. */
export const QUICK = ["bach-bwv269/sung", "bench-quartet"];

export function summary(results) {
  const r = results.filter((x) => x.result);
  const mean = (f) => r.reduce((s, x) => s + f(x.result), 0) / (r.length || 1);
  const vmean = (k) => (res) => res.voices.reduce((s, v) => s + v[k], 0) / res.voices.length;
  return { items: r.length, in50: +mean(vmean("in50")).toFixed(3), in10: +mean(vmean("in10")).toFixed(3), weakest: +mean((res) => Math.min(...res.voices.map((v) => v.in50))).toFixed(3), names: +mean((x) => x.names).toFixed(3), voicings: +mean((x) => x.voicings).toFixed(3) };
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
  const only = opt("only", "")?.split(",").filter(Boolean);
  const md = args.includes("--md");
  OPTS = JSON.parse(opt("opts", "{}"));
  // --model file.js: try a judge other than the one in the repository (a training round's candidate)
  if (opt("model", "")) OPTS.model = (await import(pathToFileURL(resolve(opt("model", ""))).href)).default;
  const pct = (v) => (100 * v).toFixed(0);
  let list = items({ seconds: Number(opt("seconds", 12)), quick: args.includes("--quick") });
  if (only.length) list = list.filter((x) => only.some((o) => x.id.includes(o)));
  const results = [];
  if (md) console.log("| Material | Voices, lowest first (within 50 · 10 cents) | Chord names | Voicings |\n|---|---|---|---|");
  for (const it of list) {
    if (it.skip) { console.error(`${it.id}: skipped (no VCSL)`); continue; }
    const t0 = Date.now(), result = it.run();
    results.push({ id: it.id, title: it.title, result });
    const vs = result.voices.map((v) => `${pct(v.in50)} · ${pct(v.in10)}`).join(", ");
    if (md) console.log(`| ${it.title} | ${vs} | ${pct(result.names)}% | ${pct(result.voicings)}% |`);
    else console.log(`${it.id.padEnd(30)} ${vs.padEnd(44)} names ${pct(result.names)}%  voicings ${pct(result.voicings)}%  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  const s = summary(results);
  console.log(`\nsummary over ${s.items}: within 50 ${pct(s.in50)}%, within 10 ${pct(s.in10)}%, weakest voice ${pct(s.weakest)}%, chord names ${pct(s.names)}%, voicings ${pct(s.voicings)}%`);
  if (opt("json", "")) writeFileSync(opt("json", ""), JSON.stringify({ summary: s, results: results.map(({ id, result }) => ({ id, ...result })) }, null, 1) + "\n");
  if (args.includes("--record")) {
    // `--record history` only adds the line to history.jsonl (for runs of something other than the defaults)
    mkdirSync(evalDir, { recursive: true });
    let commit = "";
    try { commit = execSync("git rev-parse --short HEAD", { cwd: root }).toString().trim(); } catch {}
    const note = opt("note", "");
    if (opt("record", "") !== "history") writeFileSync(join(evalDir, "poly-scores.json"), JSON.stringify({ commit, date: new Date().toISOString().slice(0, 10), summary: s, results: results.map(({ id, result }) => ({ id, ...result })) }, null, 1) + "\n");
    appendFileSync(join(evalDir, "history.jsonl"), JSON.stringify({ commit, date: new Date().toISOString(), note, ...s }) + "\n");
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
