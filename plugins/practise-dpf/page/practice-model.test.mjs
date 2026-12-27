// Practise's replies from a score-line model: the tiny model train.py made for the learner's tests (it proves
// the plumbing, not the music).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { practiceModel, progressionOf } from "./practice-model.mjs";

const json = readFileSync(join(__dirname, "../../../packages/learner/src/fixtures/score-lines-tiny.json"), "utf8");

describe("a score-line model in Practise", () => {
  const m = practiceModel(json, "Tiny");
  const chords = [{ start: 0, len: 4, name: "Dm7" }, { start: 4, len: 2, name: "G7" }, { start: 6, len: 2, name: "C" }];
  it("writes the phrase's chords in bar notation", () => {
    expect(progressionOf(chords, 8)).toBe("Dm7 | G7 C");
    expect(progressionOf([{ start: 0, len: 8, name: "F7" }], 8)).toBe("F7 | F7");
  });
  it("keeps the take's opening and writes the rest, inside the phrase, the same for the same seed", () => {
    const take = [0, 1, 2, 3, 4, 5].map((b, i) => ({ start: b, len: 0.8, pitch: [62, 65, 69, 72, 71, 67][i], vel: 90 }));
    const call = [{ start: 0, len: 1, pitch: 62, vel: 90 }, { start: 4, len: 1, pitch: 67, vel: 90 }];
    const a = m.reply({ take, call, chords, beats: 8, role: "lead", lean: 0.5, seed: 3 });
    expect(a.slice(0, 3).map((n) => n.pitch)).toEqual([62, 65, 69]);
    expect(a.every((n) => n.start >= 0 && n.start < 8)).toBe(true);
    expect(m.reply({ take, call, chords, beats: 8, role: "lead", lean: 0.5, seed: 3 })).toEqual(a);
    expect(m.reply({ take, call, chords, beats: 8, role: "comp" })).toBeNull();
  });
  it("fills at most two gaps, clear of the onsets", () => {
    const f = m.fill({ chords: [{ start: 0, len: 4, name: "Cmaj7" }], onsets: [0, 2], seed: 5 });
    expect(f.length).toBeLessThanOrEqual(2);
    for (const n of f) { expect(Math.abs(n.start) >= 1 / 3 && Math.abs(n.start - 2) >= 1 / 3).toBe(true); expect(n.len).toBeLessThanOrEqual(0.32); }
  });
});
