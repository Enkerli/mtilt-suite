// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect, beforeAll } from "vitest";
import { scenes, render, noisyScenes, score } from "./bench.js";
import { track } from "./track.js";
import { toNotes, notesPitchAt } from "./notes.js";
import { toMpe } from "./export.js";
import { readSmf, mpeNotes } from "./smf.js";
import { traceTake } from "./take.js";
import { hzToMidi } from "./dsp.js";

const traced = (id) => { const s = scenes().find((x) => x.id === id); const r = render(s.ph, s.timbre, s.opts); return { s, r, curve: track(r.x, r.sampleRate, { preset: s.preset }) }; };

describe("notes for a synth", () => {
  let s, curve, notes;
  beforeAll(() => { ({ s, curve } = traced("voice")); notes = toNotes(curve); }, 60000);
  it("starts a note where the line steps, and keeps scoops, glides and vibrato inside notes", () => {
    // six sung notes (one ends in a fall that settles, which may count as a seventh)
    expect(notes.length).toBeGreaterThanOrEqual(6);
    expect(notes.length).toBeLessThanOrEqual(7);
    for (const seg of s.ph.segs) expect(notes.some((n) => Math.abs(n.t - seg.t0) < 0.12 && Math.abs(n.n - seg.midi) <= 1)).toBe(true);
  }, 60000);
  it("never rounds the pitch: key plus bend is the traced curve", () => {
    let worst = 0;
    for (let k = 0; k < curve.hz.length; k++) if (curve.hz[k] > 0) { const p = notesPitchAt(notes, curve.t[k] + 1e-4); if (p) worst = Math.max(worst, Math.abs(p - hzToMidi(curve.hz[k])) * 100); }
    expect(worst).toBeLessThan(0.6);
  }, 60000);
});

describe("MPE file", () => {
  it("plays back the traced curve within a cent, a member channel per note, ±48", () => {
    const { curve } = traced("lead-saw");
    const ev = readSmf(toMpe(curve));
    expect(ev.slice(0, 3).map((e) => e.data)).toEqual([[0xb0, 101, 0], [0xb0, 100, 6], [0xb0, 6, 15]]);
    const back = mpeNotes(ev);
    expect(new Set(back.map((n) => n.ch)).size).toBeGreaterThan(3);
    expect(back.every((n) => n.ch >= 1 && n.ch <= 15)).toBe(true);
    let worst = 0;
    for (let k = 0; k < curve.hz.length; k += 2) if (curve.hz[k] > 0) { const p = notesPitchAt(back, curve.t[k] + 1e-3); if (p) worst = Math.max(worst, Math.abs(p - hzToMidi(curve.hz[k])) * 100); }
    expect(worst).toBeLessThan(1);
  }, 60000);
});

describe("keeping a take", () => {
  it("plans a Trace take: MPE MIDI, manifest, curve, recording, and its library item", () => {
    const { curve } = traced("sax");
    const plan = traceTake(curve, { title: "sax.wav", when: new Date(2026, 11, 23, 20, 0, 0), wav: new Uint8Array([1, 2, 3]) });
    expect(plan.piece).toBe("Trace");
    expect(plan.folder).toBe("2026-12-23 20-00-00 sax");
    expect(plan.files.map((f) => f.name.slice(plan.folder.length))).toEqual([".mid", ".wav", ".trace.json", ".json"]);
    const item = JSON.parse(plan.itemText);
    expect(item.format).toBe("mtilt-take");
    expect(item.payload.take.lanes.map((l) => l.kind)).toEqual(["notes", "audio"]);
    expect(String.fromCharCode(...plan.files[0].data.subarray(0, 4))).toBe("MThd");
  }, 60000);
});

describe("noisier material", () => {
  let sc;
  beforeAll(() => { sc = Object.fromEntries(noisyScenes().map((s) => [s.id, s])); }, 60000);
  const run = (id, o = {}) => score(track(sc[id].x, sc[id].sampleRate, { preset: sc[id].preset, ...o }), sc[id].truth);
  it("stays on a sax line with drums as loud as it", () => { const r = run("sax+drums"); expect(r.rpa50).toBeGreaterThan(0.85); expect(r.octave).toBeLessThan(0.08); }, 60000);
  it("stays on the lead when a second voice joins (salience; YIN alone follows their shared low pitch)", () => {
    const r = run("voice+second"), yin = run("voice+second", { salience: 0 });
    expect(r.rpa50).toBeGreaterThan(0.78);
    expect(yin.rpa50).toBeLessThan(r.rpa50 - 0.15);
  }, 60000);
  it("hiss 15 dB under a voice changes almost nothing", () => { expect(run("voice+noise").rpa10).toBeGreaterThan(0.98); }, 60000);
});
