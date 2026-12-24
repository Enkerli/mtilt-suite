// SPDX-License-Identifier: CC0-1.0
// The suite's MIDI pieces on real public-domain music (tools/corpus-midi-stress.mjs). By default the test
// corpus's six CC0 scores; with CORPUS_MIDI=<folder> every MIDI file there (the Mutopia harvest:
// tools/scores/mutopia.py), printing a summary per piece and check. CORPUS_MODEL=<score-lines.json> uses a
// trained model in place of the small fixture; CORPUS_LIMIT=<n> takes the first n files.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { stressFile, summarise, loadModel, readPiece, leadsheet, plainChord } from "./corpus-midi-stress.mjs";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const fxDir = here("../packages/consort-engine/fixtures/");
const consortFixtures = Object.fromEntries(readdirSync(fxDir).filter((f) => f.endsWith(".request.json")).map((f) => [f.replace(".request.json", ""), JSON.parse(readFileSync(fxDir + f, "utf8"))]));
const model = loadModel(process.env.CORPUS_MODEL || here("../packages/learner/src/fixtures/score-lines-tiny.json"));
const corpus = here("../packages/fieldwork/sources/test-corpus/scores/");

describe("reading a score for the MIDI pieces", () => {
  it("chord symbols both the arranger and the score-line model read", () => {
    expect(plainChord([0, 4, 7], 0)).toBe("C");
    expect(plainChord([2, 5, 9, 0], 2)).toBe("Dm7");
    expect(plainChord([7, 11, 2, 5], 7)).toBe("G7");
    expect(plainChord([11, 2, 5, 9], 11)).toBe("Bm7b5");
  });
  it("a Bach chorale: melody, bass, chords every half bar, a lead sheet", () => {
    const p = readPiece(readFileSync(corpus + "bach-o-haupt-voll-blut.mid"));
    expect(p.parts).toBe(4);
    expect(p.melody.length).toBeGreaterThan(8);
    expect(p.bass.length).toBeGreaterThan(8);
    expect(p.chords.length).toBe(Math.ceil(p.beats / 2));
    expect(leadsheet(p.chords, p.beats).split("|").length).toBe(Math.ceil(p.beats / 4));
  });
});

describe("Consort, Practise and GloriArp on the test corpus's CC0 scores", () => {
  const files = readdirSync(corpus).filter((f) => f.endsWith(".mid")).sort();
  const reports = files.map((f) => stressFile(readFileSync(corpus + f), { file: f, consortFixtures, model }));
  const s = summarise(reports);
  it("every check ran", () => {
    for (const k of ["Consort · satb", "Consort · barbershop", "Consort · sax-soli", "Consort · counter-two-lines", "Practise · reply as lead", "Practise · fill gaps", "GloriArp · score lines (melody)", "GloriArp · analysis (melody)"])
      expect(s[k]?.runs, k).toBeGreaterThan(0);
  });
  it("Practise and GloriArp never fail on real music", () => {
    for (const [k, v] of Object.entries(s)) if (!k.startsWith("Consort")) expect(v.failed, `${k}: ${v.examples.join("; ")}`).toBe(0);
  });
  it("Consort arranges every one of them in every texture once the melody is in the lead's range", () => {
    for (const [k, v] of Object.entries(s)) if (k.startsWith("Consort") && (k.includes("moved") || k.endsWith("counter-two-lines"))) expect(v.failed, `${k}: ${v.examples.join("; ")}`).toBe(0);
  });
});

const folder = process.env.CORPUS_MIDI;
describe.skipIf(!folder)("a folder of CC0 MIDI (CORPUS_MIDI)", () => {
  it("runs every file and prints what failed", () => {
    const files = readdirSync(folder).filter((f) => /\.midi?$/i.test(f)).sort().slice(0, Number(process.env.CORPUS_LIMIT || 1e9));
    const reports = files.map((f) => stressFile(readFileSync(join(folder, f)), { file: f, consortFixtures, model }));
    for (const [k, v] of Object.entries(summarise(reports)))
      console.log(`${k.padEnd(40)} ${v.runs} runs, ${v.failed} failed, mean ${(v.ms / v.runs).toFixed(0)} ms, slowest ${v.slowest.toFixed(0)} ms${v.examples.length ? "\n    " + v.examples.join("\n    ") : ""}`);
    expect(reports.length).toBe(files.length);
  }, 3600000);
});
