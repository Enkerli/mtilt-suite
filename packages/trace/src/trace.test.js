// SPDX-License-Identifier: CC0-1.0
import { describe, expect, it } from "vitest";
import { track, runs, refinePeriod } from "./track.js";
import { vibrato } from "./describe.js";
import { toCsv, toJson, fromJson, toMidi, toSvg } from "./export.js";
import { cents, hzToMidi } from "./dsp.js";
import { scenes, render, score } from "./bench.js";

const SR = 44100;
/** A harmonic tone following f(t), with a level envelope a(t). */
function tone(seconds, f, a = () => 1, harmonics = [1, 0.5, 0.33, 0.25]) {
  const x = new Float32Array(Math.round(seconds * SR));
  let ph = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * f(t)) / SR;
    let s = 0;
    harmonics.forEach((h, k) => { s += h * Math.sin((k + 1) * ph); });
    x[i] = 0.3 * a(t) * s;
  }
  return x;
}

describe("track", () => {
  it("follows a vibrato to within a cent, without rounding it", () => {
    const f = (t) => 330 * 2 ** ((35 * Math.sin(2 * Math.PI * 5.5 * t) + 13) / 1200); // 13 cents sharp of E4
    const c = track(tone(1.2, f), SR, { preset: "voice" });
    const errs = [];
    for (let k = 0; k < c.hz.length; k++) if (c.t[k] > 0.1 && c.t[k] < 1.1) errs.push(Math.abs(cents(c.hz[k], f(c.t[k]))));
    errs.sort((a, b) => a - b);
    expect(errs.length).toBeGreaterThan(200);
    expect(errs[errs.length >> 1]).toBeLessThan(1);
    expect(errs[Math.floor(errs.length * 0.95)]).toBeLessThan(3);
    const v = vibrato(c);
    expect(v.rate).toBeCloseTo(5.5, 0);
    expect(Math.abs(v.depth - 35)).toBeLessThan(6);
  }, 30000);

  it("keeps a low bass note in its octave when the fundamental is weak", () => {
    const c = track(tone(1, () => 41.2, (t) => Math.exp(-t), [0.15, 1, 0.7, 0.5, 0.3]), SR, { preset: "bass" });
    const ms = Array.from(c.hz).filter((f) => f > 0).map(hzToMidi);
    expect(ms.length).toBeGreaterThan(150);
    for (const m of ms) expect(Math.abs(m - 28)).toBeLessThan(0.3);
  }, 30000);

  it("is silent in silence and between notes", () => {
    const x = tone(1.5, () => 220, (t) => (t > 0.4 && t < 0.9 ? 1 : 0));
    const c = track(x, SR);
    const rs = runs(c);
    expect(rs.length).toBe(1);
    expect(rs[0].t0).toBeGreaterThan(0.35);
    expect(rs[0].t1).toBeLessThan(0.97);
  }, 30000);

  it("follows a fast glide (an octave in 100 ms) closely", () => {
    const f = (t) => 220 * 2 ** Math.min(1, Math.max(0, (t - 0.4) / 0.1));
    const c = track(tone(1, f), SR, { preset: "lead" });
    for (let k = 0; k < c.hz.length; k++) if (c.t[k] > 0.1 && c.t[k] < 0.9) expect(Math.abs(cents(c.hz[k], f(c.t[k])))).toBeLessThan(25);
  }, 30000);

  it("refines a period between samples", () => {
    const T = SR / 261.3;
    const x = tone(0.3, () => 261.3);
    expect(Math.abs(refinePeriod(x, 6000, Math.round(T), SR, 3) - T)).toBeLessThan(0.01);
  }, 30000);

  it("scores the benchmark's voice above 99% within 10 cents", () => {
    const sc = scenes().find((s) => s.id === "voice");
    const r = render(sc.ph, sc.timbre, sc.opts);
    const s = score(track(r.x, r.sampleRate, { preset: "voice" }), r.truth);
    expect(s.rpa50).toBeGreaterThan(0.99);
    expect(s.rpa10).toBeGreaterThan(0.99);
  }, 20000);
});

describe("exports", () => {
  const c = track(tone(0.6, (t) => 440 * 2 ** ((t * 200) / 1200)), SR);
  it("round-trips JSON and writes CSV", () => {
    const back = fromJson(toJson(c, { source: "test" }));
    expect(back.hz.length).toBe(c.hz.length);
    for (let k = 0; k < c.hz.length; k++) expect(Math.abs(back.hz[k] - c.hz[k])).toBeLessThan(0.001);
    expect(toCsv(c).split("\n")[0]).toBe("t,hz,midi,prob,db");
  }, 30000);
  it("writes a MIDI file with a bend range and bends", () => {
    const m = toMidi(c);
    expect(String.fromCharCode(...m.slice(0, 4))).toBe("MThd");
    let bends = 0;
    for (let i = 22; i < m.length - 2; i++) if (m[i] === 0xe0) bends++;
    expect(bends).toBeGreaterThan(20);
  }, 30000);
  it("draws an SVG", () => expect(toSvg(c)).toMatch(/^<svg[\s\S]*<path d="M/));
});

import { trackPoly } from "./poly.js";
import { choir } from "./bench.js";
import { toMidiVoices, toCsvVoices } from "./export.js";

describe("several voices (an experiment)", () => {
  it("splits a sung duet into its two lines", () => {
    const c = choir({ parts: 2 });
    const { voices } = trackPoly(c.x, c.sampleRate, { voices: 2 });
    expect(voices.length).toBe(2);
    for (let v = 0; v < 2; v++) expect(score(voices[v], c.truths[v]).rpa50).toBeGreaterThan(0.9);
    expect(toCsvVoices(voices).split("\n")[0]).toBe("t,voice1_hz,voice1_midi,voice2_hz,voice2_midi");
    const m = toMidiVoices(voices);
    expect([...m].some((b, i) => b === 0x91 && m[i + 2] > 0)).toBe(true); // the second voice plays on channel 2
  }, 60000);
});
