// Clair in the suite: the notes → events mapping, and Clair's own DSP fed those events the way its
// worklet is (a render loop over Clair, no browser needed).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { Clair, bank } from "./clair.mjs";
import { clairEvents, breathEvents, sounds, renderClair } from "./suite.mjs";

const RATE = 48000;
/** Render events (one group) through Clair, as the worklet does: events at their frames, blocks of 128. */
function render(events, seconds, p = bank.Clearwater) {
  const synth = new Clair(RATE, 32); synth.p = { ...p };
  const n = Math.ceil(seconds * RATE), L = new Float32Array(n), R = new Float32Array(n);
  const q = events.map((e) => ({ ...e, frame: Math.round(e.time * RATE) })).sort((a, b) => a.frame - b.frame);
  let k = 0;
  for (let at = 0; at < n; at += 128) {
    const l = new Float32Array(Math.min(128, n - at)), r = new Float32Array(l.length), end = at + l.length;
    let pos = 0;
    while (k < q.length && q[k].frame < end) {
      const ev = q[k++], next = Math.max(0, ev.frame - at);
      if (next > pos) synth.render(l, r, pos, next);
      synth.midi(ev.data, ev.pan, ev.level); pos = next;
    }
    if (pos < l.length) synth.render(l, r, pos);
    L.set(l, at); R.set(r, at);
  }
  return { L, R };
}
const rms = (x, a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); };
/** The strongest frequency near `hz`, by zero-crossing count over a stretch. */
function pitchOf(x, a, b) {
  let crossings = 0; for (let i = a + 1; i < b; i++) if (x[i - 1] <= 0 && x[i] > 0) crossings++;
  return crossings / ((b - a) / RATE);
}

describe("clairEvents", () => {
  it("gives each overlapping note its own member channel, bend before the note", () => {
    const { groups, duration } = clairEvents([{ t: 0, end: 1, n: 60, vel: 100 }, { t: 0.5, end: 0.8, n: 64, vel: 80 }]);
    expect(groups).toHaveLength(1);
    const ons = groups[0].filter((e) => e.data[0] >> 4 === 9);
    expect(ons.map((e) => e.data[0] & 15)).toEqual([1, 2]);
    const first = groups[0].filter((e) => (e.data[0] & 15) === 1);
    expect(first[0].data[0] >> 4).toBe(0xe);              // bend comes first
    expect(duration).toBe(1);
  });
  it("reuses a channel once its note has ended", () => {
    const { groups } = clairEvents([{ t: 0, end: 0.5, n: 60 }, { t: 0.5, end: 1, n: 62 }]);
    const ons = groups[0].filter((e) => e.data[0] >> 4 === 9);
    expect(ons.map((e) => e.data[0] & 15)).toEqual([1, 1]);
  });
  it("puts a pitch between keys, cents and the bend curve on the member's bend (±48 semitones)", () => {
    const { groups } = clairEvents([{ t: 0, end: 1, n: 60.5, cents: -50, bend: [{ t: 0, v: 0 }, { t: 0.5, v: 2 }] }]);
    const bends = groups[0].filter((e) => e.data[0] >> 4 === 0xe).map((e) => ((e.data[2] << 7) | e.data[1]) - 8192);
    // 60.5 is key 61 bent down half a semitone; −50 cents makes it a whole semitone down; then up 2.
    expect(bends[0]).toBe(Math.round(-1 * 8192 / 48));
    expect(bends[1]).toBe(Math.round(1 * 8192 / 48));
  });
  it("opens another group past 15 overlapping notes", () => {
    const notes = Array.from({ length: 17 }, (_, i) => ({ t: 0, end: 1, n: 40 + i }));
    expect(clairEvents(notes).groups).toHaveLength(2);
  });
  it("sends breath as CC2", () => {
    expect(breathEvents([{ t: 0.1, v: 90 }])).toEqual([{ time: 0.1, data: [0xb0, 2, 90] }]);
  });
});

describe("Clair's voice fed the suite's events", () => {
  it("sounds at the note's pitch and falls quiet after it", () => {
    const { groups } = clairEvents([{ t: 0.05, end: 0.8, n: 57, vel: 100 }]);   // A3, 220 Hz
    const { L } = render(groups[0], 3, { ...bank.Clearwater, shimmer: 0, space: 0, tremolo: 0, bell: 0 });
    expect(rms(L, 0, Math.round(0.04 * RATE))).toBe(0);
    expect(rms(L, Math.round(0.1 * RATE), Math.round(0.5 * RATE))).toBeGreaterThan(0.01);
    expect(pitchOf(L, Math.round(0.2 * RATE), Math.round(0.6 * RATE))).toBeCloseTo(220, -1);
    expect(rms(L, Math.round(2.6 * RATE), 3 * RATE)).toBeLessThan(0.001);
  });
  it("follows the bend: a note bent up an octave sounds an octave up", () => {
    const { groups } = clairEvents([{ t: 0, end: 1.2, n: 57, vel: 100, bend: [{ t: 0, v: 0 }, { t: 0.4, v: 12 }] }]);
    const { L } = render(groups[0], 1.2, { ...bank.Clearwater, shimmer: 0, space: 0, tremolo: 0, bell: 0 });
    expect(pitchOf(L, Math.round(0.6 * RATE), Math.round(1.1 * RATE))).toBeCloseTo(440, -1);
  });
  it("plays every sound in the bank without blowing up", () => {
    const { groups } = clairEvents([{ t: 0, end: 0.5, n: 48, vel: 127 }, { t: 0, end: 0.5, n: 72, vel: 127 }]);
    for (const name of sounds) {
      const { L, R } = render(groups[0], 1, bank[name]);
      expect(L.every(Number.isFinite) && R.every(Number.isFinite)).toBe(true);
      expect(Math.max(...L.map(Math.abs))).toBeLessThanOrEqual(1);
      expect(rms(L, 0, RATE / 2)).toBeGreaterThan(0.005);
    }
  });
});

describe("the classic-script build", () => {
  it("holds the same module and the suite's helpers", () => {
    const classic = readFileSync(new URL("./clair.js", import.meta.url), "utf8");
    const copy = readFileSync(new URL("../../docs/excerpts/clair.js", import.meta.url), "utf8");
    expect(copy).toBe(classic);
    const EnkerliClair = new Function(`${classic}; return EnkerliClair`)();
    expect(EnkerliClair.sounds).toEqual(sounds);
    expect(EnkerliClair.clairEvents([{ t: 0, end: 1, n: 60 }])).toEqual(clairEvents([{ t: 0, end: 1, n: 60 }]));
  });
});

describe("renderClair", () => {
  it("renders Clair on the page, no AudioWorklet, the same samples as the worklet's loop", async () => {
    // A stand-in OfflineAudioContext that only passes the stereo buffer through, so the test sees Clair's own samples.
    class FakeOffline {
      constructor(ch, n, rate) { this.n = n; this.rate = rate; this.destination = {}; }
      createBuffer(ch, n) { const d = Array.from({ length: ch }, () => new Float32Array(n)); return { getChannelData: (i) => d[i] }; }
      createBufferSource() { const s = { connect: () => {}, start: () => {} }; this.src = s; return s; }
      createGain() { return { gain: {}, connect: () => {} }; }
      async startRendering() { return this.src.buffer; }
    }
    globalThis.OfflineAudioContext = FakeOffline;
    try {
      const notes = [{ t: 0.05, end: 0.6, n: 60, vel: 100 }, { t: 0.2, end: 0.7, n: 67, vel: 70, bend: [{ t: 0.2, v: 0 }, { t: 0.5, v: 0.5 }] }];
      const buf = await renderClair(notes, { sampleRate: RATE, length: 1 });
      const want = render(clairEvents(notes).groups[0], 1);
      expect(rms(buf.getChannelData(0), 0, RATE)).toBeGreaterThan(0.005);
      expect(Array.from(buf.getChannelData(0))).toEqual(Array.from(want.L));
      expect(Array.from(buf.getChannelData(1))).toEqual(Array.from(want.R));
      // And clair.js, the classic script the Take Player loads, renders the same (its imports are gone there).
      const classic = readFileSync(new URL("./clair.js", import.meta.url), "utf8");
      const EnkerliClair = new Function(`${classic}; return EnkerliClair`)();
      const again = await EnkerliClair.renderClair(notes, { sampleRate: RATE, length: 1 });
      expect(Array.from(again.getChannelData(0))).toEqual(Array.from(want.L));
    } finally { delete globalThis.OfflineAudioContext; }
  });
});
