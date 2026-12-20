import { describe, expect, it } from "vitest";
import { mutatingLoop, mutate, placePitch, loopRhythm, holdCells, fromLoopHold, DEFAULT_LOOP_RHYTHM } from "./loop.js";
import { chordFromSymbol } from "./ingest.js";
import { checkChoice } from "./choice.js";

const base = { progression: "Dm7 | G7 | Cmaj7 | A7", rhythm: "E(5,8)", bars: 2, rounds: 4, seed: 7, mode: "bass" as const };

describe("the mutating loop", () => {
  it("puts its notes where the Serpe rhythm says", () => {
    const r = mutatingLoop({ ...base, rounds: 1 });
    expect(r.grid).toBe(8);
    expect(r.onsets).toEqual([0, 2, 3, 5, 6]);
    // Two bars of five onsets, in quarters: an eighth is half a quarter.
    expect(r.loop.notes.map((n) => n.start)).toEqual([0, 1, 1.5, 2.5, 3, 4, 5, 5.5, 6.5, 7]);
    expect(r.loop.lengthQ).toBe(8);
  });

  it("is the same every time for the same seed, and different for another", () => {
    const a = mutatingLoop(base), b = mutatingLoop(base), c = mutatingLoop({ ...base, seed: 8 });
    expect(a.loop).toEqual(b.loop);
    expect(a.passes).not.toEqual(c.passes);
  });

  it("repeats exactly at Change 0 and changes every pass at Change 1", () => {
    const still = mutatingLoop({ ...base, change: 0 });
    for (const p of still.passes) expect(p).toEqual(still.passes[0]);
    const wild = mutatingLoop({ ...base, change: 1 });
    for (let k = 1; k < wild.passes.length; k++) {
      const same = wild.passes[k]!.filter((v, i) => v === wild.passes[k - 1]![i]).length;
      expect(same).toBeLessThan(wild.passes[k]!.length / 2);
    }
  });

  it("drifts in between, about as often as the knob says", () => {
    let changed = 0, steps = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const r = mutatingLoop({ ...base, seed, change: 0.25, rounds: 8 });
      for (let k = 1; k < r.passes.length; k++) {
        steps += r.passes[k]!.length;
        changed += r.passes[k]!.filter((v, i) => v !== r.passes[k - 1]![i]).length;
      }
    }
    expect(changed / steps).toBeGreaterThan(0.15);
    expect(changed / steps).toBeLessThan(0.35);
  });

  it("keeps the steps that don't change when the knob moves", () => {
    // Each step's roll comes from its own stream: a step that stays at 0.2 also stays at 0.1.
    const from = [0, 2, 4, 1, 3, 5, 2, 4];
    const low = mutate(from, 0.1, 9, 3, 1), high = mutate(from, 0.3, 9, 3, 1);
    for (let i = 0; i < from.length; i++) if (high[i] === from[i]) expect(low[i]).toBe(from[i]);
  });

  it("plays chord tones as functions, so a step follows the chord", () => {
    const dm7 = chordFromSymbol("Dm7"), g7 = chordFromSymbol("G7");
    // Place 1 is the 3rd: F over Dm7, B over G7.
    expect(placePitch(1, dm7, 36) % 12).toBe(5);
    expect(placePitch(1, g7, 36) % 12).toBe(11);
    // Place 4 is the root an octave above place 0.
    expect(placePitch(4, dm7, 36)).toBe(placePitch(0, dm7, 36) + 12);
    const r = mutatingLoop({ ...base, change: 0.5, rounds: 8 });
    const chords = ["Dm7", "G7", "Cmaj7", "A7"].map(chordFromSymbol);
    for (const n of r.notes) {
      const bar = Math.floor(n.start / (r.ticksPerBeat * 4));
      expect(chords[bar % 4]!.pcs.map((x) => x % 12)).toContain(n.pitch % 12);
    }
  });

  it("never plays the same note twice in a row", () => {
    for (let seed = 1; seed <= 60; seed++) for (const change of [0, 0.3, 1]) for (const mode of ["bass", "melody", "comping"] as const) {
      const r = mutatingLoop({ ...base, seed, change, mode, progression: "C | C | F | G7" });
      const p = r.loop.notes.map((n) => n.pitch);
      for (let i = 1; i < p.length; i++) expect(p[i], `seed ${seed} change ${change} ${mode} at ${i}`).not.toBe(p[i - 1]);
    }
  });

  it("sits where its mode sits", () => {
    const bass = mutatingLoop({ ...base, mode: "bass" }).loop.notes.map((n) => n.pitch);
    const mel = mutatingLoop({ ...base, mode: "melody" }).loop.notes.map((n) => n.pitch);
    expect(Math.max(...bass)).toBeLessThan(Math.min(...mel) + 12);
    expect(Math.min(...bass)).toBeGreaterThanOrEqual(30);
    expect(Math.max(...mel)).toBeLessThanOrEqual(96);
  });

  it("accents the rhythm's accents and the downbeat", () => {
    const r = mutatingLoop({ ...base, rhythm: "{10000}E(5,8)", rounds: 1, bars: 1 });
    const v = r.loop.notes.map((n) => n.vel);
    expect(v[0]).toBeGreaterThan(v[1]!);
  });

  it("falls back to the cinquillo when the rhythm can't be read, and says so", () => {
    expect(loopRhythm("").rhythm).toBe(DEFAULT_LOOP_RHYTHM);
    const r = mutatingLoop({ ...base, rhythm: "not a rhythm ((" });
    expect(r.rhythm).toBe(DEFAULT_LOOP_RHYTHM);
    expect(r.notices[0]).toMatch(/isn't one GloriArp can read/);
  });

  it("holds the pass that's playing, and starts from it", () => {
    const r = mutatingLoop({ ...base, change: 0.5 });
    const h = holdCells(r, 2 * 8 + 1, 2); // the third pass (8 quarters each)
    expect(h.pass).toBe(2);
    expect(h.cells).toEqual(r.passes[2]);
    const again = mutatingLoop({ ...base, change: 0, cells: h.cells });
    for (const p of again.passes) expect(p).toEqual(h.cells);
    const wrong = mutatingLoop({ ...base, cells: [1, 2, 3] });
    expect(wrong.notices.join(" ")).toMatch(/doesn't fit/);
  });

  it("records a hold as a choice a learner can read", () => {
    const r = mutatingLoop({ ...base, change: 0.5 });
    const c = fromLoopHold(r, 2, 0.5, { context: { idea: "verse" }, at: "2026-12-20T00:00:00.000Z" });
    expect(c.signal).toBe("hold");
    expect(c.dimension).toBe("line");
    expect(c.offered).toHaveLength(4);
    expect(c.kept).toBe(c.offered[2]!.id);
    expect(c.context.tags).toContain("mutating-loop");
    expect(checkChoice(c)).toEqual([]);
  });

  it("refuses drums, which have no chords", () => {
    expect(() => mutatingLoop({ ...base, mode: "drums" })).toThrow(/chord tones/);
  });
});
