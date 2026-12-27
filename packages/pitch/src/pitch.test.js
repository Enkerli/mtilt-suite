// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { yin, track, runs, hzToMidi, midiToHz } from "./index.js";
import * as viaTrace from "../../trace/src/track.js";
import { yin as viaFieldwork } from "../../fieldwork/src/dsp.js";

const SR = 44100;
const tone = (hz, seconds, { vibrato = 0 } = {}) => {
  const x = new Float32Array(Math.round(seconds * SR));
  let ph = 0;
  for (let i = 0; i < x.length; i++) {
    const f = hz * 2 ** ((vibrato * Math.sin(2 * Math.PI * 5.5 * (i / SR))) / 1200);
    ph += (2 * Math.PI * f) / SR;
    x[i] = 0.5 * Math.sin(ph) + 0.2 * Math.sin(2 * ph) + 0.1 * Math.sin(3 * ph);
  }
  return x;
};

describe("@enkerli/pitch", () => {
  it("finds one frame's fundamental, with its clarity", () => {
    const x = tone(330, 0.3);
    const p = yin(x, 4000, 2048, SR);
    expect(p.f0).toBeCloseTo(330, 0);
    expect(p.clarity).toBeGreaterThan(0.9);
  });

  it("says nothing passed in noise", () => {
    let s = 7; const x = Float32Array.from({ length: 8192 }, () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1);
    expect(yin(x, 1000, 2048, SR).f0).toBe(0);
  });

  it("tracks a line without snapping it to a scale", () => {
    const x = tone(midiToHz(60.37), 0.6, { vibrato: 30 });
    const curve = track(x, SR, { preset: "voice" });
    const r = runs(curve);
    expect(r.length).toBe(1);
    const mid = curve.hz.slice(r[0].start + 20, r[0].end - 20).filter((f) => f > 0);
    const mean = mid.reduce((a, f) => a + hzToMidi(f), 0) / mid.length;
    expect(mean).toBeCloseTo(60.37, 1);
  });

  it("is the one package Trace and Fieldwork both read", () => {
    expect(viaTrace.track).toBe(track);
    expect(viaFieldwork).toBe(yin);
  });
});
