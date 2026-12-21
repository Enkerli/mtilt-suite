import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readDrumModel, playDrums } from "./drummodel.js";
import { readGrooveInModel, explainGrooveWord, GROOVE_FEATURES, GROOVE_TERMS } from "./drumwords.js";
import { fitWord, wordScore, heldBackAgreement, pickAlong } from "./wordmodel.js";
import { compareWord } from "./words.js";
import type { Choice } from "./choice.js";

// The tiny fixture proves the plumbing, never the music: the "listener" below is a rule written for the test.
const m = readDrumModel(JSON.parse(readFileSync(join(__dirname, "fixtures/drum-grooves-tiny.json"), "utf8")));

describe("words for grooves", () => {
  const grooves = Array.from({ length: 30 }, (_, k) => {
    const r = playDrums(m, { bars: 4, rounds: 1, style: "funk", seed: k + 1, temperature: 1.1 });
    return { id: `seed ${k + 1}`, r, reading: readGrooveInModel(m, r, 4) };
  });
  const dim = grooves[0]!.reading.vec.length;
  const feat = (g: { reading: { vec: number[] } }, name: string) => g.reading.vec[dim - GROOVE_FEATURES.length + GROOVE_FEATURES.findIndex((f) => f.id === name)]!;

  it("reads a groove into the model's terms, with its feel as heard", () => {
    expect(dim).toBe(2 * m.hidden + 2 + GROOVE_FEATURES.length);
    expect(grooves[0]!.reading.vec.every(Number.isFinite)).toBe(true);
    const flat = playDrums(m, { bars: 4, style: "funk", seed: 1, feel: 0 });
    const g = readGrooveInModel(m, flat, 4);
    expect(g.vec[dim - 8]).toBe(0); // kick timing: on the grid with Feel at 0
    expect(g.vec[dim - 4]).toBeCloseTo(0, 9); // loudness: even
    expect(GROOVE_TERMS).toContain("laid back");
  });

  it("learns laid back from comparisons, leans on feel with the hint, and steers along it", () => {
    const late = (g: (typeof grooves)[number]) => feat(g, "snareOff") + feat(g, "kickOff");
    const choices: Choice[] = [];
    for (let k = 0; k + 1 < 24; k += 2) {
      const [a, b] = [grooves[k]!, grooves[k + 1]!];
      choices.push(late(a) > late(b) ? compareWord({ id: a.id }, { id: b.id }, { app: "gloriarp", word: "laid back", material: "groove" }) : compareWord({ id: b.id }, { id: a.id }, { app: "gloriarp", word: "laid back", material: "groove" }));
    }
    expect(choices[0]!.dimension).toBe("rhythm");
    const plain = fitWord("laid back", choices, grooves)!;
    const hinted = fitWord("laid back", choices, grooves, { hints: ["feel"] })!;
    const share = (f: typeof plain) => f.w.slice(dim - 8, dim - 2).reduce((s, x) => s + x * x, 0) / f.w.reduce((s, x) => s + x * x, 0);
    expect(share(hinted)).toBeGreaterThan(share(plain));
    const held = heldBackAgreement("laid back", choices, grooves, { hints: ["feel"] });
    expect(held.right / held.of).toBeGreaterThan(0.6);
    expect(late(pickAlong(hinted, grooves, 1).pick)).toBeGreaterThan(late(pickAlong(hinted, grooves, 0).pick));
    expect(explainGrooveWord((r) => wordScore(hinted, r), grooves.map((g) => g.reading)).length).toBeGreaterThan(0);
  });
});
