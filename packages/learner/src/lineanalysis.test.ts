import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { analyzeLine, describeAnalysis, type LineNote } from "./lineanalysis.js";
import { readScoreModel, playScoreLines } from "./scoremodel.js";

const C = 0b000010010001; // C E G
const n = (on: number, pitch: number, dur = 12): LineNote => ({ on, dur, pitch, root: 0, mask: C });

describe("what a line does", () => {
  it("measures density, span, steps, leaps and a leap turning back", () => {
    // C E G c (leap of 5) then B A G E: an arch with a leap that turns back
    const a = analyzeLine([n(0, 60), n(12, 64), n(24, 67), n(36, 72), n(48, 71), n(60, 69), n(72, 67), n(84, 64)]);
    expect(a.density).toBe(1);
    expect(a.span).toBe(12);
    expect(a.contour).toBe("arch");
    expect(a.bigLeaps).toBeCloseTo(1 / 7, 2);
    expect(a.leapsTurnBack).toBe(1);
    expect(a.chordTonesOnBeats).toBe(0.75);
    expect(a.endsStable).toBe(true);
    expect(a.repeats).toBe(0);
  });

  it("counts syncopation and motifs", () => {
    const sync = analyzeLine([n(0, 60, 6), n(6, 62, 12), n(18, 64, 6), n(24, 65, 12)]);
    expect(sync.syncopation).toBe(0.25);   // the D on the off-beat eighth, held over the beat
    // the figure C D E (eighths) twice, the second a step higher: a sequence
    const motif = analyzeLine([n(0, 60, 6), n(6, 62, 6), n(12, 64, 6), n(18, 65, 6), n(24, 62, 6), n(30, 64, 6), n(36, 66, 6), n(42, 67, 6)]);
    expect(motif.motifs).toBeGreaterThan(0.3);
    expect(describeAnalysis(motif).join(" ")).toContain("motifs reused");
  });
});

const m = readScoreModel(JSON.parse(readFileSync(join(__dirname, "fixtures/score-lines-tiny.json"), "utf8")));
const base = { progression: "C | Am | F | G7", bars: 4, mode: "melody" as const };

describe("steering from melodic theory", () => {
  const mean = (shape: object, key: "leapsTurnBack" | "chordTonesOnBeats" | "motifs") => {
    let x = 0;
    for (let seed = 1; seed <= 25; seed++) x += analyzeLine(playScoreLines(m, { ...base, seed, temperature: 1.2, shape }).line)[key];
    return x / 25;
  };
  it("turns leaps back, lands chord tones on beats and brings motifs back when asked", () => {
    expect(mean({ beatTones: 1 }, "chordTonesOnBeats")).toBeGreaterThanOrEqual(mean({}, "chordTonesOnBeats"));
    expect(mean({ motifs: 1 }, "motifs")).toBeGreaterThan(mean({}, "motifs"));
    expect(mean({ turnBack: 1 }, "leapsTurnBack")).toBeGreaterThanOrEqual(mean({}, "leapsTurnBack"));
  });
  it("gives the line with its chords, for analysis", () => {
    const r = playScoreLines(m, { ...base, seed: 3 });
    expect(r.line).toHaveLength(r.notes.length);
    expect(r.line[0]!.on).toBe(0);
  });
});

describe("morphing between two lines", () => {
  it("starts like the first and ends like the second", () => {
    const a = playScoreLines(m, { ...base, seed: 11 }).line, b = playScoreLines(m, { ...base, seed: 12 }).line;
    const near = (x: LineNote[], y: LineNote[], from: number, to: number) => {
      let d = 0, k = 0;
      for (const p of x) if (p.on >= from && p.on < to) {
        const q = [...y].reverse().find((z) => z.on <= p.on) ?? y[0]!;
        d += Math.abs(p.pitch - q.pitch); k++;
      }
      return d / Math.max(1, k);
    };
    let startA = 0, startB = 0, endA = 0, endB = 0;
    for (let seed = 1; seed <= 10; seed++) {
      const mid = playScoreLines(m, { ...base, seed, morph: { a, b, amount: 0.5 } }).line;
      startA += near(mid, a, 0, 48); startB += near(mid, b, 0, 48);
      endA += near(mid, a, 144, 192); endB += near(mid, b, 144, 192);
    }
    expect(startA).toBeLessThan(startB);
    expect(endB).toBeLessThan(endA);
  });
});
