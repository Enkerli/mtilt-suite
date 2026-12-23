import { describe, expect, it } from "vitest";
import { measureLine, measureGroove, measureChords, chordsOfLine, guessKey, agreement, MEASURED_TERMS, scaleOf } from "./measures.js";
import { findTerm } from "./lexicon.js";

const C = 0b10010001; // C major triad: C E G
const note = (on: number, pitch: number, dur = 6) => ({ on, dur, pitch, root: 0, mask: C });

describe("measures for the lexicon's technical terms", () => {
  it("names only terms the lexicon has", () => {
    for (const ids of Object.values(MEASURED_TERMS)) for (const id of ids) expect(findTerm(id), id).not.toBeNull();
  });

  it("measures lines: steps and leaps, notes outside the key, swing", () => {
    const key = { tonic: 0, minor: false };
    const steps = [60, 62, 64, 65, 67, 65, 64, 62].map((p, i) => note(i * 6, p));
    const leaps = [60, 67, 60, 72, 64, 55, 67, 60].map((p, i) => note(i * 6, p));
    expect(measureLine("stepwise", steps, key)!.value).toBeGreaterThan(measureLine("stepwise", leaps, key)!.value);
    expect(measureLine("leapy", leaps, key)!.value).toBe(1);
    const chrom = [60, 61, 62, 63, 64, 66, 67, 68].map((p, i) => note(i * 6, p));
    expect(measureLine("chromatic", chrom, key)!.value).toBeGreaterThan(0.9);
    expect(measureLine("chromatic", steps, key)!.value).toBe(0);
    const swung = [0, 8, 12, 20, 24, 32].map((on, i) => note(on, 60 + (i % 3) * 2, 4));
    expect(measureLine("swung", swung, key)).toMatchObject({ value: 1 });
    expect(measureLine("swung", steps, key)!.value).toBe(0);
  });

  it("measures grooves: timing spread, where kick and snare sit, density", () => {
    const grid = Array.from({ length: 16 }, (_, s) => ({ step: s, voice: s === 4 || s === 12 ? 1 : s % 4 === 0 ? 0 : 2, vel: 0.7, off: 0 }));
    const late = grid.map((h) => (h.voice === 1 ? { ...h, off: 0.15 } : h));
    const sloppy = grid.map((h, i) => ({ ...h, off: (i % 2 ? 1 : -1) * 0.2 }));
    expect(measureGroove("laid back", { hits: late, bars: 1 })!.value).toBeGreaterThan(measureGroove("laid back", { hits: grid, bars: 1 })!.value);
    expect(measureGroove("loose", { hits: sloppy, bars: 1 })!.value).toBeGreaterThan(measureGroove("loose", { hits: grid, bars: 1 })!.value);
    expect(measureGroove("busy", { hits: grid, bars: 1 })!.value).toBe(0.5);
  });

  it("measures progressions: borrowed chords, Neapolitan, chromatic mediants", () => {
    const key = { tonic: 0, minor: false };
    const C = { rootPc: 0, pcs: [0, 4, 7] }, F = { rootPc: 5, pcs: [5, 9, 0] }, Fm = { rootPc: 5, pcs: [5, 8, 0] }, G7 = { rootPc: 7, pcs: [7, 11, 2, 5] };
    const Db = { rootPc: 1, pcs: [1, 5, 8] }, Ab = { rootPc: 8, pcs: [8, 0, 3] }, E = { rootPc: 4, pcs: [4, 8, 11] };
    expect(measureChords("modal interchange", [C, F, G7, C], key)!.value).toBe(0);
    expect(measureChords("modal interchange", [C, Fm, G7, C], key)).toMatchObject({ value: 0.5, says: "1 of 4 chords borrowed from the parallel minor" });
    expect(measureChords("Neapolitan", [C, Db, G7, C], key)!.value).toBe(1);
    expect(measureChords("chromatic mediant", [C, E, C, Ab], key)!.value).toBeGreaterThan(0);
    expect(measureChords("diatonic", [C, F, G7, C], key)!.value).toBe(1);
    expect(guessKey([{ rootPc: 9, pcs: [9, 0, 4] }])).toEqual({ tonic: 9, minor: true });
    expect(scaleOf({ tonic: 9, minor: true }).has(8)).toBe(true); // the raised 7th of A minor
    expect(chordsOfLine([note(0, 60), note(6, 64), { ...note(12, 65), root: 5, mask: 0b1000100001 }]).map((c) => c.rootPc)).toEqual([0, 5]);
  });

  it("reads where a pocket puts the hits, not only the model's offsets", async () => {
    const { applyPocket } = await import("./pocket.js");
    const hits = Array.from({ length: 16 }, (_, s) => ({ step: s, voice: s === 4 || s === 12 ? 1 : s % 4 === 0 ? 0 : 2, vel: 0.7, off: 0 }));
    const r = { hits, bars: 1, notes: [], loop: { lengthQ: 4, notes: [] }, meter: { numerator: 4, denominator: 4 }, ticksPerBeat: 480, settings: { style: "", busy: 1, nudge: 0, fillEvery: 0, feel: 1, temperature: 1, seed: 1 } } as never;
    const back = applyPocket(r, { lay: 1 }), ahead = applyPocket(r, { lay: -1 }), swung = applyPocket(r, { swing: 1 });
    expect(measureGroove("laid back", back)!.value).toBeGreaterThan(0.9);
    expect(measureGroove("pushing", ahead)!.value).toBeGreaterThan(0.9);
    expect(measureGroove("swung", swung)!.value).toBe(1);
    expect(measureGroove("laid back", r)!.value).toBe(0.5);
  });

  it("says how far answers agree with a measure", () => {
    const st = [{ id: "a", score: 1 }, { id: "b", score: 0.5 }, { id: "c", score: -0.5 }, { id: "d", score: -1 }];
    const m: Record<string, number> = { a: 0.9, b: 0.7, c: 0.3, d: 0.1 };
    expect(agreement(st, (id) => m[id] ?? null)).toEqual({ r: 1, n: 4 });
    expect(agreement(st.slice(0, 3), (id) => m[id] ?? null)).toBeNull();
  });
});
