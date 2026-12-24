// SPDX-License-Identifier: CC0-1.0
// The harmonized corpus, end to end: chords, Consort, WindCore, Trace. See tools/harmonize-corpus.mjs.
//
// By default it takes the CC0 scores in the suite's test corpus (their top lines) and two lines made here.
// CORPUS_MIDI=<folder> runs every single line in it (and, with HARMONIZE_TOPS=1, every top line of a score in
// three or more parts); HARMONIZE_OUT=<folder> keeps each piece's MIDI arrangements, WindCore renders and an
// index.json; HARMONIZE_LIMIT=<n> stops after n pieces.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import * as H from "./harmonize-corpus.mjs";
import { writeWav } from "../packages/trace/src/wav.js";
import { readScoreMidi } from "../packages/trace/src/scores.js";
import { createSMF } from "../packages/midi/src/index.ts";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const scoresDir = here("../packages/fieldwork/sources/test-corpus/scores/");
const table = H.loadTable();
const fixtures = Object.fromEntries(H.TEXTURES.map((t) => [t, H.loadFixture(t)]));

/** A single line written here: a tune in 3/4 in F, the shape of a carol (notes only, nothing borrowed). */
function madeLine() {
  const tune = [[65, 1], [65, 1], [67, 1], [69, 2], [67, 1], [65, 1], [64, 1], [62, 1], [60, 3], [65, 1], [67, 1], [69, 1], [70, 2], [69, 1], [67, 2], [65, 1], [65, 3]];
  let at = 0;
  const notes = tune.map(([pitch, beats]) => { const n = { pitch, startTick: at * H.TPB, durationTicks: beats * H.TPB - 20, velocity: 90 }; at += beats; return n; });
  const bytes = createSMF(notes, { bpm: 100, ticksPerBeat: H.TPB });
  return bytes;
}

describe("a single line, harmonized and arranged", () => {
  const line = H.readLine(madeLine(), { bars: 8 });
  it("reads it as a single line, with a tempo", () => {
    expect(line.single).toBe(true);
    expect(line.melody.length).toBe(17);
    expect(line.secondsPerQuarter).toBeCloseTo(0.6, 1);
  });
  it("suggests chord versions that differ, and every texture arranges them", () => {
    const vs = H.harmonizeLine({ ...line, quarters: 3, key: { tonic: "F", mode: "major" } }, { table });
    expect(vs.length).toBeGreaterThan(1);
    expect(new Set(vs.map((v) => v.suggestion.leadsheet)).size).toBe(vs.length);
    for (const name of H.TEXTURES) {
      const a = H.arrangeLine({ ...line, quarters: 3 }, vs[0].suggestion, fixtures[name]);
      expect(a.status, `${name}: ${a.diagnostics.map((d) => d.code).join(", ")}`).toBe("ok");
      expect(a.version.parts.length).toBeGreaterThan(2);
    }
  });
  it("moves a line by octaves into the lead's range, folding only what still sticks out", () => {
    const sax = fixtures["sax-soli"].texture, lead = H.leadPart(sax);
    const low = line.melody.map((n) => ({ ...n, pitch: n.pitch - 24 }));
    const f = H.fitToLead(low, sax);
    expect(f.shift).toBe(24);
    expect(f.folded).toBe(0);
    for (const n of f.melody) { expect(n.pitch).toBeGreaterThanOrEqual(lead.range[0]); expect(n.pitch).toBeLessThanOrEqual(lead.range[1]); }
    const wide = [...line.melody, { ...line.melody[0], pitch: 98 }];
    expect(H.fitToLead(wide, sax).folded).toBeGreaterThan(0);
  });
  it("writes the arrangement as a MIDI file a DAW opens as a section: a track a part, the meter, the chords, breath", () => {
    const [v] = H.harmonizeLine({ ...line, quarters: 3, key: { tonic: "F", mode: "major" } }, { table, count: 1 });
    const a = H.arrangeLine({ ...line, quarters: 3 }, v.suggestion, fixtures["sax-soli"]);
    const bytes = H.arrangementSmf(a.version.parts, v.suggestion, { secondsPerQuarter: 0.6, quarters: 3, title: "made here" });
    const back = readScoreMidi(bytes);
    expect(back.length).toBe(5);
    expect(back.map((t) => t.name)).toEqual(a.version.parts.map((p) => p.name));
    expect(back.meter).toEqual({ num: 3, den: 4, quarters: 3 });
    expect(new TextDecoder().decode(bytes)).toContain(v.suggestion.chords[0].symbol);
    expect(bytes.some((x, i) => (x & 0xf0) === 0xb0 && bytes[i + 1] === 2)).toBe(true);
  });
  it("writes a part as WindCore's note file: controls, then notes in seconds", () => {
    const txt = H.windcoreNotes({ id: "a", name: "Alto", notes: line.melody }, { secondsPerQuarter: 0.5, place: 0, parts: 5 });
    expect(txt).toMatch(/^control bell 0\.62$/m);
    expect(txt.match(/^note /gm).length).toBe(17);
    expect(txt).toMatch(/^note 0\.0000 0\.4\d+ 65 90$/m);
  });
});

describe("a composer's melody, harmonized again", () => {
  it("names the score's own chords and holds a suggestion against them: Bach, O Haupt voll Blut", () => {
    const line = H.readLine(readFileSync(join(scoresDir, "bach-o-haupt-voll-blut.mid")), { bars: 4, top: true });
    expect(line.single).toBe(false);
    expect(line.key).toEqual({ tonic: "D", mode: "minor" });
    const [v] = H.harmonizeLine(line, { table, count: 1 });
    const comp = H.composerChords(line.tracks, v.suggestion);
    const a = H.agreementWith(v.suggestion, comp);
    expect(a.covered).toBeGreaterThan(0.8);
    expect(a.shared).toBeGreaterThan(0.3); // the harmonizer and Bach share pitch classes, if not always roots
  });
});

const player = H.windcorePlayer();
describe.skipIf(!player)("played on WindCore and traced", () => {
  it("a sax soli of the line: five WindCore horns, each part followed by Trace", () => {
    const line = H.readLine(madeLine(), { bars: 8 });
    const [v] = H.harmonizeLine({ ...line, quarters: 3, key: { tonic: "F", mode: "major" } }, { table, count: 1, style: "contemporary" });
    const a = H.arrangeLine({ ...line, quarters: 3 }, v.suggestion, fixtures["sax-soli"]);
    expect(a.status).toBe("ok");
    const r = H.renderParts(a.version.parts, { player, secondsPerQuarter: line.secondsPerQuarter, dir: join(tmpdir(), "harmonize-corpus-test") });
    expect(r.stems.length).toBe(5);
    const voices = H.traceParts(r.mix, r.sampleRate, a.version.parts, line.secondsPerQuarter);
    const median = voices.map((x) => x.in50).sort((p, q) => p - q)[2];
    expect(median, voices.map((x) => `${x.name} ${(100 * x.in50).toFixed(0)}`).join(", ")).toBeGreaterThan(0.6);
  }, 120000);
});

// The whole corpus, on request
const dir = process.env.CORPUS_MIDI, out = process.env.HARMONIZE_OUT;
describe.skipIf(!dir)("the corpus", () => {
  it("harmonizes and arranges every line; keeps the files when asked", () => {
    const tops = process.env.HARMONIZE_TOPS === "1", limit = Number(process.env.HARMONIZE_LIMIT || Infinity);
    const index = [];
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".mid")).sort()) {
      if (index.length >= limit) break;
      let line;
      try { line = H.readLine(readFileSync(join(dir, f)), { bars: 8, top: tops }); } catch { continue; }
      if (!line || (tops && (line.single || line.parts < 3))) continue;
      const item = { file: f, melodyNotes: line.melody.length, beatsPerBar: line.quarters, key: line.key, textures: {} };
      const fn = H.harmonizeLine(line, { table, style: "functional" }), ct = H.harmonizeLine(line, { table, style: "contemporary" });
      item.chords = { functional: fn.map((v) => ({ lean: v.lean, leadsheet: v.suggestion.leadsheet })), contemporary: ct.map((v) => ({ lean: v.lean, leadsheet: v.suggestion.leadsheet })) };
      if (tops) item.againstComposer = H.agreementWith(fn[0].suggestion, H.composerChords(line.tracks, fn[0].suggestion));
      for (const name of H.TEXTURES) {
        const sug = name === "sax-soli" ? ct[0].suggestion : fn[0].suggestion;
        const a = H.arrangeLine(line, sug, fixtures[name]);
        item.textures[name] = { status: a.status, shift: a.shift, folded: a.folded };
        if (a.status !== "ok" || !out) continue;
        const base = join(out, f.replace(/\.mid$/, ""));
        mkdirSync(base, { recursive: true });
        writeFileSync(join(base, `${name}.mid`), H.arrangementSmf(a.version.parts, sug, { secondsPerQuarter: line.secondsPerQuarter, quarters: line.quarters, title: f.replace(/\.mid$/, "") }));
        if (player) {
          const r = H.renderParts(a.version.parts, { player, secondsPerQuarter: line.secondsPerQuarter, dir: join(base, name) });
          writeFileSync(join(base, `${name}.wav`), writeWav(r.mix, r.sampleRate));
        }
      }
      index.push(item);
    }
    if (out) { mkdirSync(out, { recursive: true }); writeFileSync(join(out, "index.json"), JSON.stringify(index, null, 1)); }
    expect(index.length).toBeGreaterThan(0);
    const ok = index.filter((x) => Object.values(x.textures).some((t) => t.status === "ok")).length;
    console.log(`${index.length} lines; ${ok} arranged in at least one texture`);
  }, 3600000);
});
