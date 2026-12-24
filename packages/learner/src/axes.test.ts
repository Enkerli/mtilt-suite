import { describe, expect, it } from "vitest";
import { lineAxes, grooveAxes, chordAxes, percentiles, axisProfile, transferScore, describeProfile, describeAxes, pickByScore } from "./axes.js";

const C = { symbol: "C", rootPc: 0, pcs: [0, 4, 7] };
const Cdim = { symbol: "Cdim7", rootPc: 0, pcs: [0, 3, 6, 9] };
const G7 = { symbol: "G7", rootPc: 7, pcs: [7, 11, 2, 5] };
const line = (ps: number[], dur = 12) => ps.map((p, k) => ({ on: k * dur, dur, pitch: p, root: 0, mask: 0b10010001 }));

describe("shared axes", () => {
  it("measures each axis in lines, grooves and chords, each its own way", () => {
    expect(lineAxes(line([84, 86, 88, 86, 84, 88, 91, 88], 6)).bright).toBeGreaterThan(lineAxes(line([40, 38, 36, 38, 40, 36, 35, 36], 24)).bright);
    expect(lineAxes(line([60, 64, 67, 64, 60, 64, 67, 64])).onward).toBeLessThan(lineAxes(line([60, 62, 64, 66, 68, 70, 72, 74])).onward);
    const hats = { bars: 1, hits: [0, 2, 4, 6, 8, 10, 12, 14].map((s) => ({ step: s, voice: 2, vel: 0.5, off: 0 })) };
    const kicks = { bars: 1, hits: [0, 4, 8, 12].map((s) => ({ step: s, voice: 0, vel: 0.9, off: 0 })) };
    expect(grooveAxes(hats).bright).toBeGreaterThan(grooveAxes(kicks).bright);
    expect(grooveAxes(kicks).heavy).toBeGreaterThan(grooveAxes(hats).heavy);
    expect(chordAxes([C, C]).bright).toBeGreaterThan(chordAxes([Cdim, Cdim]).bright);
    expect(chordAxes([G7, Cdim]).tense).toBeGreaterThan(chordAxes([C, C]).tense);
    expect(chordAxes([Cdim]).rough).toBeGreaterThan(chordAxes([C]).rough);
  });

  it("carries a word from lines to grooves through where things sit on the axes", () => {
    // A word that, for lines, goes with brightness (a rule for the test, not a meaning).
    const lines = Array.from({ length: 12 }, (_, k) => line([60 + 2 * k, 62 + 2 * k, 64 + 2 * k, 62 + 2 * k, 60 + 2 * k, 64 + 2 * k]));
    const la = lines.map(lineAxes);
    const scores = lines.map((l) => l[0]!.pitch);
    const profile = axisProfile(scores, la);
    expect(profile.bright).toBeGreaterThan(0.8);
    expect(describeProfile(profile)[0]).toBe("bright");
    // Grooves: more hats is brighter; the guess prefers them.
    const grooves = Array.from({ length: 8 }, (_, k) => ({ bars: 1, hits: [
      ...Array.from({ length: k + 1 }, (_, j) => ({ step: 2 * j, voice: 2, vel: 0.5, off: 0 })),
      { step: 0, voice: 0, vel: 0.9, off: 0 }, { step: 8, voice: 0, vel: 0.9, off: 0 },
    ] }));
    const ga = grooves.map((g) => grooveAxes(g));
    const guess = (i: number) => transferScore(profile, percentiles(ga[i]!, ga));
    expect(guess(7)).toBeGreaterThan(guess(0));
    expect(pickByScore([0, 1, 2, 3, 4, 5, 6, 7], guess, 1).pick).toBe(7);
    expect(describeAxes(percentiles(ga[7]!, ga))).toContain("bright");
  });
});
