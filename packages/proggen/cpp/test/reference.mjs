// Reference cases from the JS engine, for reference_test.cpp.
//   node packages/proggen/cpp/test/reference.mjs > cases.txt
// One case per line group; fields separated by tabs.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generateLabels, mulberry32, nextChordSuggestions, realizeLabel, rhythmPlan, voiceProgression } from "../../src/generate.js";
import { TONICS } from "../tools/export_tables.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const data = (f) => JSON.parse(readFileSync(join(here, "../../src/data", f), "utf8"));
const transitions = data("transitions.json");
const trigrams = data("trigrams.json");
const vl = JSON.parse(readFileSync(join(here, "../../../theory/vectors/voice-leading.json"), "utf8"));

const out = [];
const emit = (...f) => out.push(f.join("\t"));

for (const c of vl.cases) emit("VL", c.from.join(","), c.to.join(","), c.size);

for (const rhythm of ["quarter", "half", "whole", "double", "quad", "varied"]) {
  for (const bars of [1, 2, 3, 4, 8, 16]) {
    for (const seed of [1, 2, 7, 42, 1234]) {
      const plan = rhythmPlan(bars, rhythm, seed).map((b) => (b.repeat ? "%" : b.durs.join(""))).join(" ");
      emit("RHYTHM", rhythm, bars, seed, plan);
    }
  }
}

const rng = mulberry32(20261223);
const pickOf = (a) => a[Math.floor(rng() * a.length)];
const methods = ["markov", "markov-cadence", "circle"];
const varieties = ["faithful", "fresh", "bold"];
const temps = [1, 1, 0.5, 0.75, 1.3, 2];
const smarts = [0, 0, 0.6, 1];
const leads = ["strict", "loose", "none"];
const shapes = ["close", "open", "drop2", "drop3", "spread", "rootless", "shell"];

for (let n = 0; n < 3000; n++) {
  const mode = n % 2 ? "minor" : "major";
  const method = n < 2400 ? (n % 10 === 9 ? "markov-cadence" : "markov") : pickOf(methods);
  const variety = pickOf(varieties);
  const temperature = pickOf(temps);
  const smart = pickOf(smarts);
  const seed = Math.floor(rng() * 1e6);
  const length = 2 + Math.floor(rng() * 31);
  const tonic = Math.floor(rng() * 12);
  const lead = pickOf(leads);
  const shape = pickOf(shapes);
  const table = transitions[mode];
  const labels = generateLabels(table, mode, { length, seed, method, temperature, variety, trigrams: trigrams[mode], smart });
  const key = { tonic: TONICS[mode][tonic], mode };
  const chords = labels.map((l) => realizeLabel(l, key));
  const voiced = voiceProgression(chords, { mode: lead, shape });
  const at = Math.floor(rng() * labels.length);
  const sug = nextChordSuggestions(table, key, labels[at], voiced[at].notes)
    .map((s) => `${s.label}:${s.symbol}:${s.notes.join(",")}:${s.movement}:${s.weight}`).join("|");
  emit("GEN", mode, method, variety, temperature, smart, seed, length, tonic, lead, shape, at,
    labels.join("|"), chords.map((c) => c.symbol).join("|"),
    voiced.map((v) => v.notes.join(",") + "/" + v.bass).join(" "), sug);
}

process.stdout.write(out.join("\n") + "\n");
