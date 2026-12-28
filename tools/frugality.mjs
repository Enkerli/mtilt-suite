#!/usr/bin/env node
// SPDX-License-Identifier: CC0-1.0
// Digital frugality (sobriété numérique) for the suite's learned models (docs/FRUGALITY.md): for each one, how many
// numbers it holds, how big it is on disk, what it learned from, how long it trains and where it runs, against a
// budget every model that ships with the suite has to meet.
//
//   node tools/frugality.mjs             the table
//   node tools/frugality.mjs --markdown  the table as FRUGALITY.md writes it
//   node tools/frugality.mjs --check     exits 1 when a shipped model is over budget
import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");

/** The budget for a model that ships with the suite. Training time and speed are declared, and read by a person. */
export const BUDGET = {
  params: 250_000,
  bytes: 1_500_000,
  trainMinutes: 30,
  words: "at most 250,000 numbers and 1.5 MB on disk; trains in 30 minutes or less on a laptop's processor, with no graphics card; answers a note in a few milliseconds on an iPad or a Raspberry Pi; learned only from material whose licence lets the model be shared, or it stays private",
};

const product = (s) => s.reduce((a, b) => a * b, 1);
/** Numbers in a weights object written by the suite's trainers ({ name: { shape, data } }). */
const weightParams = (w) => Object.values(w).reduce((s, t) => s + product(t.shape), 0);
/** Numbers in plain arrays and nested arrays. */
const numbers = (x) => (typeof x === "number" ? 1 : Array.isArray(x) ? x.reduce((s, y) => s + numbers(y), 0)
  : x && typeof x === "object" ? Object.values(x).reduce((s, y) => s + numbers(y), 0) : 0);

/** The score-lines model at its trained size, from the shapes of the tiny one in the tests (tools/scores/train.py). */
function scoreLinesParams(h) {
  const tiny = JSON.parse(read("packages/learner/src/fixtures/score-lines-tiny.json"));
  const s = Object.fromEntries(Object.entries(tiny.weights).map(([k, v]) => [k, v.shape]));
  const h0 = tiny.hidden, nIn = s["gru.weight_ih_l0"][1];
  const head = (name) => { const [out, inn] = s[`${name}.weight`]; return out * (inn - h0 + h) + out; };
  const iv2 = product(s["iv2.weight"]) + s["iv2.bias"][0];
  // iv2 reads iv1's output, not the GRU's, so it keeps its size.
  return 3 * h * nIn + 3 * h * h + 6 * h + head("ioi") + head("iv1") + iv2 + head("gate");
}

export const MODELS = [
  {
    id: "score-lines", name: "Lines from public-domain scores", where: "GloriArp, Take from",
    params: () => scoreLinesParams(192), bytes: () => Math.ceil((scoreLinesParams(192) * 4 * 4) / 3),
    kind: "GRU, 192 units, three heads", shipped: false,
    learnedFrom: "PDMX scores by composers who died by 1950 and traditional tunes (CC BY 4.0), OpenScore Lieder and Mutopia (CC0); a private form adds folk collections",
    training: "best after about 2 minutes on a Mac's processor; stops by itself (20-minute cap)", trainMinutes: 20,
    runsOn: "browser and plugin pages (TypeScript)",
    note: "Trained on the musicker's own computer and kept in the suite library; size estimated from the trainer's shapes",
  },
  {
    id: "drum-grooves", name: "Drum grooves", where: "GloriArp",
    file: "tools/drums/models/grooves-gmd.json", params: (j) => weightParams(j.weights), kind: "GRU, 128 units", shipped: true,
    learnedFrom: "Groove MIDI Dataset (CC BY 4.0), 887 grooves", training: "8 minutes at most on a laptop's processor", trainMinutes: 8,
    runsOn: "browser and plugin pages",
  },
  {
    id: "trace-cands", name: "Trace's candidate judge", where: "Trace, ensemble tracking",
    file: "packages/trace/src/models/cands.js", params: (text) => {
      const j = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
      return numbers(j.mu) + numbers(j.sd) + numbers(j.w1) + numbers(j.b1) + numbers(j.w2) + numbers(j.b2);
    }, raw: true, kind: "small network, 30 features, 16 units", shipped: true,
    learnedFrom: "142 CC0 Mutopia pieces rendered with CC0 samples", training: "seconds to a minute (train-round.mjs keeps it only if the score rises)", trainMinutes: 5,
    runsOn: "browser, plugin, command line",
  },
  {
    id: "fieldwork-shape", name: "Fieldwork's shape model", where: "Fieldwork, each sound study",
    params: () => 5 * 40 + 40 + 40 * 40 + 40 + 40 * 48 + 48, bytes: () => (5 * 40 + 40 + 40 * 40 + 40 + 40 * 48 + 48) * 8,
    kind: "small network, 5 inputs, two layers of 40", shipped: true,
    learnedFrom: "each study's own recordings (open or private route, kept with the study)", training: "40 passes, seconds", trainMinutes: 1,
    runsOn: "browser, plugin; C++ on the boards", note: "One per study; size of one, as numbers in JSON",
  },
  {
    id: "learn-once-groove", name: "Learn once: a groove", where: "Pocket.pd, Together.html",
    file: "packages/learn-once/examples/groove.json", params: (j) => numbers(j.cells) + numbers(j.nextCounts), kind: "real bars and a transition table", shipped: true,
    learnedFrom: "your own drum loop (the example: the kit's authored fixture)", training: "under a second", trainMinutes: 1,
    runsOn: "Pd vanilla and plugdata (iPad too), any browser, a MIDI file",
  },
  {
    id: "learn-once-voice", name: "Learn once: a breath voice", where: "Breath.pd, Together.html",
    file: "packages/learn-once/examples/voice.json", params: (j) => numbers(j.amplitudes), kind: "a table of harmonic amplitudes", shipped: true,
    learnedFrom: "one render of the WindCore probe (the example: a synthetic reed)", training: "a few seconds", trainMinutes: 1,
    runsOn: "Pd vanilla and plugdata (iPad too), any browser",
  },
];

/** Every model measured: { ...model, params, bytes, over: [reasons] }. */
export function measure() {
  return MODELS.map((m) => {
    let params, bytes;
    if (m.file) {
      const text = read(m.file);
      params = m.params(m.raw ? text : JSON.parse(text));
      bytes = statSync(join(ROOT, m.file)).size;
    } else { params = m.params(); bytes = m.bytes(); }
    const over = [];
    if (params > BUDGET.params) over.push(`${params.toLocaleString("en")} numbers`);
    if (bytes > BUDGET.bytes) over.push(`${kb(bytes)} on disk`);
    if (m.trainMinutes > BUDGET.trainMinutes) over.push(`${m.trainMinutes} minutes of training`);
    return { ...m, params, bytes, over };
  });
}

const kb = (b) => (b >= 1e6 ? `${(b / 1e6).toFixed(2)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

/** The table FRUGALITY.md holds, between its two markers. */
export function markdown(rows = measure()) {
  return [
    "| Model | Where | Numbers | On disk | Learned from | Training | Runs on | Budget |",
    "|---|---|---:|---:|---|---|---|---|",
    ...rows.map((r) => `| ${r.name} | ${r.where} | ${r.params.toLocaleString("en")} | ${kb(r.bytes)} | ${r.learnedFrom} | ${r.training} | ${r.runsOn} | ${r.over.length ? `over: ${r.over.join(", ")}` : "within"}${r.shipped ? "" : " (not shipped)"} |`),
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const rows = measure();
  if (process.argv.includes("--markdown")) console.log(markdown(rows));
  else for (const r of rows) console.log(`${r.over.length ? "✗" : "✓"} ${r.name}: ${r.params.toLocaleString("en")} numbers, ${kb(r.bytes)}${r.over.length ? ` (over: ${r.over.join(", ")})` : ""}`);
  if (process.argv.includes("--check")) {
    const bad = rows.filter((r) => r.shipped && r.over.length);
    if (bad.length) { console.error(`Over budget: ${bad.map((r) => r.name).join(", ")}`); process.exit(1); }
  }
}
