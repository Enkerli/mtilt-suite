// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readScoreMidi, lines, splitVoices, maxPolyphony, excerpt, scoreChords } from "./scores.js";
import { benchScore, benchMelody } from "../tools/score-bench.mjs";

// CC0 scores from the suite's test corpus (packages/fieldwork/sources/test-corpus.json says where each licence was read)
const corpus = (name) => readFileSync(fileURLToPath(new URL(`../../fieldwork/sources/test-corpus/scores/${name}`, import.meta.url)));

describe("lines from a score", () => {
  it("reads one part per track: Tallis, SATB", () => {
    const ls = lines(readScoreMidi(corpus("tallis-if-ye-love-me.mid")));
    expect(ls.length).toBe(4);
    for (const l of ls) expect(maxPolyphony(l.notes)).toBe(1);
    expect(ls[0].name).toMatch(/Bass/); expect(ls[3].name).toMatch(/Sop/);
  });
  it("splits two voices on one staff by register: a Bach chorale on two staves", () => {
    const tracks = readScoreMidi(corpus("bach-o-haupt-voll-blut.mid"));
    expect(tracks.length).toBe(2);
    const ls = lines(tracks);
    expect(ls.length).toBe(4);
    for (const l of ls) expect(maxPolyphony(l.notes)).toBe(1);
    const med = (l) => l.notes.map((n) => n.midi).sort((a, b) => a - b)[l.notes.length >> 1];
    for (let i = 1; i < 4; i++) expect(med(ls[i])).toBeGreaterThan(med(ls[i - 1]));
  });
  it("reads the first time and key signatures", () => {
    const morley = readScoreMidi(corpus("morley-o-mistress-mine.mid"));
    expect(morley.meter).toEqual({ num: 3, den: 4, quarters: 3 });
    expect(morley.key).toEqual({ sharps: 1, minor: false });
    expect(readScoreMidi(corpus("bach-o-haupt-voll-blut.mid")).key).toEqual({ sharps: -1, minor: true });
  });
  it("five parts: Gibbons, The Silver Swan", () => {
    expect(lines(readScoreMidi(corpus("gibbons-the-silver-swan.mid"))).length).toBe(5);
  });
  it("keeps each voice near its last note when fewer notes start than voices are free", () => {
    const v = splitVoices([{ t0: 0, t1: 1, midi: 48 }, { t0: 0, t1: 1, midi: 64 }, { t0: 1, t1: 2, midi: 62 }, { t0: 1, t1: 2, midi: 50 }, { t0: 2, t1: 3, midi: 65 }], 2);
    expect(v[0].map((n) => n.midi)).toEqual([48, 50]);
    expect(v[1].map((n) => n.midi)).toEqual([64, 62, 65]);
  });
  it("cuts an excerpt and reads the score's chords", () => {
    const ls = excerpt(lines(readScoreMidi(corpus("tallis-if-ye-love-me.mid"))), 0, 6);
    for (const l of ls) for (const n of l.notes) { expect(n.t0).toBeGreaterThanOrEqual(0); expect(n.t1).toBeLessThanOrEqual(6); }
    const ch = scoreChords(ls);
    expect(ch.length).toBeGreaterThan(3);
    for (const c of ch) expect(c.midis.length).toBeGreaterThanOrEqual(2);
  });
});

describe("the ensemble tracker on real part-writing", () => {
  it("a Bach chorale sung in four voices: the bass held, every voice mostly, chords mostly named", () => {
    const r = benchScore(corpus("bach-o-haupt-voll-blut.mid"), { seconds: 6 });
    expect(r.voices[0].in50).toBeGreaterThan(0.9);
    expect(Math.min(...r.voices.map((v) => v.in50))).toBeGreaterThan(0.45);
    expect(r.voices.reduce((s, v) => s + v.in50, 0) / 4).toBeGreaterThan(0.7);
    expect(r.chords.names).toBeGreaterThan(0.6);
  }, 120000);
  it("a sung line stays traced over a plucked accompaniment", () => {
    const r = benchMelody(corpus("morley-o-mistress-mine.mid"), "vocalist", { seconds: 8 });
    expect(r.alone.in10).toBeGreaterThan(0.95);
    expect(r.over.in50).toBeGreaterThan(0.95);
    expect(r.over.in10).toBeGreaterThan(0.75);
  }, 60000);
});
