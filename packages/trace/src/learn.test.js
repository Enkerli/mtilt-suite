// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect, beforeAll } from "vitest";
import { noisyScenes, scenes, render, score, phrase } from "./bench.js";
import { track } from "./track.js";
import { learnFromCorrections, trainProfile, newProfile, namedNoteMidi } from "./learn.js";

describe("corrections and learning", () => {
  let sc;
  beforeAll(() => { sc = noisyScenes().find((s) => s.id === "voice+second"); }, 60000);
  it("a pitch hint brings the line back where a second voice pulled it away", () => {
    const plain = track(sc.x, sc.sampleRate, { preset: "voice", salience: 0 });
    const fixed = track(sc.x, sc.sampleRate, { preset: "voice", salience: 0, hints: [{ t0: 1.3, t1: 2.15, midi: 64 }, { t0: 2.83, t1: 4.0, midi: 67 }] });
    expect(score(fixed, sc.truth).rpa50).toBeGreaterThan(score(plain, sc.truth).rpa50 + 0.25);
    expect(score(fixed, sc.truth).rpa50).toBeGreaterThan(0.9);
  }, 60000);
  it("silent and octave hints do what they say", () => {
    const s = scenes().find((x) => x.id === "sax"), r = render(s.ph, s.timbre, s.opts);
    const quiet = track(r.x, r.sampleRate, { preset: "sax", hints: [{ t0: 0.1, t1: 0.4, silent: true }] });
    for (let k = 0; k < quiet.t.length; k++) if (quiet.t[k] > 0.12 && quiet.t[k] < 0.38) expect(quiet.hz[k]).toBe(0);
    // a tone whose odd harmonics are almost gone sounds, and traces, an octave up; "an octave lower" fixes it
    const ph = phrase([{ midi: 45, dur: 1.2 }], { drift: 0 });
    const t = render(ph, (k) => (k === 1 ? 0.03 : k % 2 ? 0.03 / k : 1 / k), {});
    const mid = (c) => { const k = c.t.findIndex((x) => x >= 0.6); return Math.round(12 * Math.log2(c.hz[k] / t.truth(c.t[k]))); };
    const wrong = track(t.x, t.sampleRate, { preset: "any", salience: 0 });
    expect(mid(wrong)).toBe(12);
    expect(mid(track(t.x, t.sampleRate, { preset: "any", salience: 0, hints: [{ t0: 0, t1: 1.3, octave: -1 }] }))).toBe(0);
  }, 60000);
  it("learns from corrections, in words, one setting a step", () => {
    const before = track(sc.x, sc.sampleRate, { preset: "voice", salience: 0 });
    const { profile, lessons } = learnFromCorrections(newProfile("duet", "voice"), before, [{ t0: 1.3, t1: 2.15, midi: 64 }, { t0: 0.05, t1: 0.2, silent: true }]);
    expect(lessons.length).toBeGreaterThanOrEqual(1);
    expect(profile.learned.length).toBe(lessons.length);
    expect(profile.fMin).toBeGreaterThan(60); // the subharmonic it fell to is now out of range
    const after = track(sc.x, sc.sampleRate, { profile, salience: 0 });
    expect(score(after, sc.truth).rpa50).toBeGreaterThan(score(before, sc.truth).rpa50);
  }, 60000);
  it("trains a profile on examples whose answer is known, and says what it changed", () => {
    const s = scenes().find((x) => x.id === "lead-square"), r = render(s.ph, s.timbre, s.opts);
    const { profile, before, after } = trainProfile([{ x: r.x, sampleRate: r.sampleRate, truth: r.truth }], { profile: newProfile("lead", "lead"), grid: { salience: [0, 0.5] }, rounds: 1 });
    expect(after).toBeGreaterThanOrEqual(before);
    expect(profile.learned[0].what).toMatch(/trained on 1 example/);
  }, 60000);
  it("reads the note a sample's name gives it", () => {
    expect(namedNoteMidi("BrettTenor_NV_Main_A#1_vl2_rr1.wav", "C3")).toBe(46);
    expect(namedNoteMidi("Violin_D4_ff.wav")).toBe(62);
    expect(namedNoteMidi("no-note.wav")).toBe(null);
  });
});
