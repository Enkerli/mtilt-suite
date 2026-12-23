import { describe, expect, it } from "vitest";
import {
  accentMasks, analyzePattern, archetypes, arrangementFromNotes, crossPatterns, morphArrangement, morphPattern, morphSteps,
  mutatePattern, nextPatterns, patternDistance, patternFromNotes, patternMap, rngOf, snapPitch, type Pattern,
} from "./patternmorph.js";
import { playBand, BAND_TPQ } from "./band.js";

const q = 480;
const line = (pitches: number[], on: number[] = pitches.map((_, i) => i * 4), name = "line", open = true): Pattern =>
  patternFromNotes(pitches.map((p, i) => ({ pitch: p, start: (on[i]! * q) / 4, dur: q, vel: 90 })), { tpq: q, kind: "lead", bars: 1, name, sources: [{ name, licence: open ? "CC0-1.0" : "NOASSERTION", evidence: open ? "written for the test" : "" }] });
const beat = (hits: Array<[number, number]>, name: string): Pattern =>
  patternFromNotes(hits.map(([pitch, step]) => ({ pitch, start: (step * q) / 4, dur: q / 4, vel: 100 })), { tpq: q, kind: "drums", bars: 1, name, sources: [{ name, licence: "CC0-1.0", evidence: "test" }] });

const fourOnFloor = beat([[36, 0], [36, 4], [36, 8], [36, 12], [38, 4], [38, 12], [42, 2], [42, 6], [42, 10], [42, 14]], "four");
const broken = beat([[36, 0], [36, 3], [36, 10], [38, 4], [38, 12], [38, 15], ...Array.from({ length: 16 }, (_, i) => [42, i] as [number, number])], "broken");

describe("morphing parts", () => {
  it("starts at one pattern and ends at the other", () => {
    const a = line([60, 62, 64, 67]), b = line([67, 65, 64, 60], [0, 2, 6, 12]);
    const at0 = morphPattern(a, b, 0), at1 = morphPattern(a, b, 1);
    expect(at0.events.map((e) => [e.on, e.pitch])).toEqual(a.events.map((e) => [e.on, e.pitch]));
    expect(at1.events.map((e) => [e.on, e.pitch])).toEqual(b.events.map((e) => [e.on, e.pitch]));
  });
  it("lands between on the pitches both lines use", () => {
    const a = line([60, 64, 67, 72]), b = line([62, 65, 69, 74]);
    const pcs = new Set([0, 4, 7, 2, 5, 9]);
    for (const e of morphPattern(a, b, 0.5).events) expect(pcs.has(((e.pitch % 12) + 12) % 12)).toBe(true);
    expect(snapPitch(61.4, [0, 2, 4])).toBe(62);
  });
  it("drums thicken steadily from sparse to busy", () => {
    const counts = morphSteps(fourOnFloor, broken, 5).map((s) => s.pattern.events.length);
    for (let i = 1; i < counts.length; i++) expect(counts[i]!).toBeGreaterThanOrEqual(counts[i - 1]!);
    expect(counts[0]).toBe(fourOnFloor.events.length); expect(counts.at(-1)).toBe(broken.events.length);
  });
  it("keeps provenance: private wins", () => {
    const a = line([60, 62], undefined, "mine", false), b = line([64, 65], undefined, "open");
    expect(b.route).toBe("open"); expect(a.route).toBe("private");
    expect(morphPattern(a, b, 0.5).route).toBe("private");
    expect(patternMap([b, b, b, b], 0.3, 0.6).route).toBe("open");
  });
  it("reports what changed side by side", () => {
    const s = morphSteps(fourOnFloor, broken, 3);
    expect(analyzePattern(s[2]!.pattern).density).toBeGreaterThan(analyzePattern(s[0]!.pattern).density);
  });
});

describe("arrangements", () => {
  it("morphs a whole band from one take to another and gives bar plans to follow", () => {
    const t1 = playBand({ chords: "Dm7 | G7 | Cmaj7 | Cmaj7", style: "Funk", seed: 1 });
    const t2 = playBand({ chords: "Dm7 | G7 | Cmaj7 | Cmaj7", style: "Swing", seed: 2 });
    const a = arrangementFromNotes(t1.notes, { tpq: BAND_TPQ, name: "funk" }), b = arrangementFromNotes(t2.notes, { tpq: BAND_TPQ, name: "swing" });
    expect(a.parts.map((p) => p.kind).sort()).toEqual(["bass", "drums", "keys"]);
    const mid = morphArrangement(a, b, 0.5, { drums: 0 });
    const drumsMid = mid.parts.find((p) => p.kind === "drums")!;
    expect(drumsMid.events.length).toBe(a.parts.find((p) => p.kind === "drums")!.events.length);
    const m = accentMasks(mid, 0);
    expect(m.kick).toBeGreaterThan(0);
  });
});

describe("evolving and archetypes", () => {
  it("mutations stay musical and children come from their parents", () => {
    const a = line([60, 62, 64, 67, 69, 67, 64, 62], [0, 2, 4, 6, 8, 10, 12, 14]);
    const m = mutatePattern(a, { amount: 0.3, rng: rngOf(4) });
    expect(m.events.length).toBeGreaterThan(0);
    expect(m.lineage?.op).toBe("mutated");
    const c = crossPatterns(fourOnFloor, broken, { rng: rngOf(1) });
    expect(c.events.every((e) => [36, 38, 42].includes(e.pitch))).toBe(true);
    const gen = nextPatterns([{ pattern: fourOnFloor, stars: 5 }, { pattern: broken, stars: 2 }], { size: 5, seed: 2 });
    expect(gen[0]).toBe(fourOnFloor); expect(gen.length).toBe(5);
  });
  it("finds archetypes in a corpus", () => {
    const corpus = [fourOnFloor, broken, mutatePattern(fourOnFloor, { rng: rngOf(1), amount: 0.1 }), mutatePattern(broken, { rng: rngOf(2), amount: 0.1 })];
    const arch = archetypes(corpus, 2);
    expect(arch.length).toBe(2);
    expect(patternDistance(arch[0]!.pattern, arch[1]!.pattern)).toBeGreaterThan(0.2);
    expect(arch.reduce((s, a) => s + a.members, 0)).toBe(4);
  });
});
