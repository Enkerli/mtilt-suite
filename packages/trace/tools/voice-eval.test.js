// SPDX-License-Identifier: CC0-1.0
// The real-singing test (tools/voice-eval.mjs) on stand-ins laid out like vocadito and the Choral Singing Dataset,
// so its reading, mixing and scoring stay right without the sets themselves (which aren't in the repository).
import { describe, it, expect, beforeAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { writeWav } from "../src/wav.js";
import { readF0, sampleAt, score, summary, multiPitch, findVocadito, findCsd, quartets, runSolo, runQuartet, quartetSummary, PARTS } from "./voice-eval.mjs";

/** A sung-like tone: ten harmonics on a known curve (Hz at t, 0 = silent), and that curve every 5.8 ms. */
function sung(f0, seconds, sampleRate) {
  const n = Math.round(seconds * sampleRate), x = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const f = f0(i / sampleRate);
    if (f > 0) {
      ph += (2 * Math.PI * f) / sampleRate;
      for (let k = 1; k <= 10; k++) x[i] += (0.3 / k) * Math.sin(k * ph);
    }
  }
  const rows = ["time,f0"]; // a header, as some sets have
  for (let t = 0; t < seconds; t += 0.0058) rows.push(`${t.toFixed(4)},${f0(t).toFixed(3)}`);
  return { x, csv: rows.join("\n") };
}
const line = (midi, depth, rate, gapAt) => (t) => (t > gapAt && t < gapAt + 0.3 ? 0 : 440 * 2 ** ((midi - 69 + (depth / 1200) * Math.sin(2 * Math.PI * rate * t)) / 12));

let root;
beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "voice-eval-test-"));
  const v = join(root, "vocadito");
  mkdirSync(join(v, "Audio"), { recursive: true }); mkdirSync(join(v, "Annotations/F0"), { recursive: true }); mkdirSync(join(v, "Annotations/Notes"), { recursive: true });
  const a = sung(line(64, 40, 5.5, 1.2), 3, 44100);
  writeFileSync(join(v, "Audio/vocadito_1.wav"), writeWav(a.x, 44100));
  writeFileSync(join(v, "Annotations/F0/vocadito_1_f0.csv"), a.csv);
  writeFileSync(join(v, "Annotations/Notes/vocadito_1_notesA1.csv"), "0.1,64,0.5\n");
  const c = join(root, "csd/ChoralSingingDataset/CSD_ER");
  for (const d of ["audio_wav_22050_mono", "annotations_csv_F0_PYIN", "annotations_csv_notes"]) mkdirSync(join(c, d), { recursive: true });
  const midis = { bass: 43, tenor: 52, alto: 60, soprano: 67 };
  PARTS.forEach((p, i) => {
    const s = sung(line(midis[p], 20 + 5 * i, 4.8 + 0.4 * i, 0.8 + 0.4 * i), 3, 22050);
    writeFileSync(join(c, `audio_wav_22050_mono/CSD_ER_${p}_1.wav`), writeWav(s.x, 22050));
    writeFileSync(join(c, `annotations_csv_F0_PYIN/CSD_ER_${p}_1.csv`), s.csv);
    writeFileSync(join(c, `annotations_csv_notes/CSD_ER_${p}_1.csv`), "0,1,60\n");
  });
});

describe("reading", () => {
  it("reads an f0 file, header skipped, silence as 0", () => {
    const r = readF0("time,f0\n0,0\n0.01,220\n0.02,-110\n");
    expect([...r.t]).toEqual([0, 0.01, 0.02]);
    expect([...r.hz]).toEqual([0, 220, 0]);
  });
  it("finds vocadito's recordings and leaves its notes aside", () => {
    const v = findVocadito(join(root, "vocadito"));
    expect(v.map((x) => x.id)).toEqual(["vocadito_1"]);
    expect(v[0].f0).toMatch(/F0/);
  });
  it("finds each choir singer with their f0 file, not their notes, and makes the quartet", () => {
    const s = findCsd(join(root, "csd"));
    expect(s.map((x) => x.part).sort()).toEqual([...PARTS].sort());
    for (const x of s) expect(x.f0).toMatch(/F0_PYIN/);
    const q = quartets(s);
    expect(q).toHaveLength(1);
    expect(q[0].singers.map((x) => x.part)).toEqual(PARTS);
  });
});

describe("scoring", () => {
  it("reads a curve between its frames and keeps its silences", () => {
    const c = { t: [0, 0.01, 0.02, 0.03], hz: [100, 200, 0, 0] };
    expect(sampleAt(c, 0.005)).toBeCloseTo(Math.SQRT2 * 100, 3);
    expect(sampleAt(c, 0.024)).toBe(0);
    expect(sampleAt(c, 0.5)).toBe(0);
  });
  it("counts octave errors as pitch misses that chroma forgives", () => {
    const ref = { t: [0, 0.01, 0.02, 0.03], hz: [200, 200, 200, 0] };
    const est = { t: [0, 0.01, 0.02, 0.03], hz: [200, 400, 203, 150] };
    const s = summary(score(ref, est));
    expect(s.rpa50).toBeCloseTo(2 / 3, 3);
    expect(s.rca50).toBe(1);
    expect(s.octave).toBeCloseTo(1 / 3, 3);
    expect(s.falseAlarm).toBe(1);
  });
  it("finds a sung pitch in whichever voice holds it", () => {
    const refs = [{ t: [0], hz: [100] }, { t: [0], hz: [200] }];
    const m = multiPitch(refs, [{ t: [0], hz: [201] }, { t: [0], hz: [100] }]);
    expect(m).toMatchObject({ sung: 2, traced: 2, found50: 2, found10: 2 });
  });
});

describe("running", () => {
  it("traces a solo recording close to its reference", () => {
    const [it0] = findVocadito(join(root, "vocadito"));
    const r = runSolo(it0);
    const s = summary(r.trace);
    expect(s.rpa50).toBeGreaterThan(0.9);
    expect(s.medianCents).toBeLessThan(10);
  }, 60000);
  it("traces a quartet and scores each voice", () => {
    const [q] = quartets(findCsd(join(root, "csd")));
    const r = runQuartet(q, { seconds: 3, presets: [null] });
    const s = quartetSummary([r]).default;
    expect(s.multi.recall50).toBeGreaterThan(0.6);
    expect(s.perPart.bass.rpa50).toBeGreaterThan(0.6);
  }, 120000);
});
