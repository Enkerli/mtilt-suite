// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { choir, ensemble, score } from "./bench.js";
import { trackEnsemble } from "./ensemble.js";
import { nameChord, nearestRatio, chordsOf } from "./chords.js";

describe("every voice of an ensemble", () => {
  it("four sung voices, bass to soprano, each mostly within 50 cents", () => {
    const e = choir({ parts: 4 });
    const { voices } = trackEnsemble(e.x, e.sampleRate, { voices: 4 });
    const r = voices.map((v, i) => score(v, e.truths[i]).rpa50);
    expect(Math.min(...r)).toBeGreaterThan(0.75);
    expect(r.reduce((s, v) => s + v, 0) / 4).toBeGreaterThan(0.88);
  }, 60000);
  it("a close-harmony quartet: lead and bass held, the inner voices mostly", () => {
    const e = ensemble({ kind: "quartet" });
    const { voices } = trackEnsemble(e.x, e.sampleRate, { voices: 4 });
    const r = voices.map((v, i) => score(v, e.truths[i]).rpa50);
    expect(r[0]).toBeGreaterThan(0.9); expect(r[1]).toBeGreaterThan(0.85);
    expect(Math.min(...r)).toBeGreaterThan(0.6);
  }, 60000);
});

describe("chords and voicings", () => {
  it("names chords from triads to altered dominants, rootless or over another bass", () => {
    const pc = (ms) => ms.map((m) => m % 12);
    expect(nameChord(pc([48, 59, 64, 67]), 0).name).toBe("Cmaj7");
    expect(nameChord(pc([45, 55, 60, 71]), 9).name).toBe("Am9");
    expect(nameChord(pc([43, 53, 59, 64]), 7).name).toBe("G13");
    expect(nameChord(pc([44, 54, 60, 62]), 8).name).toBe("A♭7♯11");
    expect(nameChord(pc([48, 57, 62, 64]), 0).name).toBe("C6/9");
    expect(nameChord(pc([45, 55, 61, 64, 70]), 9).name).toBe("A7♭9");
    expect(nameChord(pc([52, 55, 60]), 4).name).toBe("C/E");
  });
  it("says how an interval is tuned", () => {
    expect(nearestRatio(386).ratio).toBe("5/4");
    expect(nearestRatio(969).ratio).toBe("7/4");
    expect(nearestRatio(1200 + 702).ratio).toBe("3/2");
    expect(nearestRatio(450)).toBe(null);
  });
  it("reads a choir's chords from its traced voices, with each voice's cents", () => {
    const e = choir({ parts: 4 });
    const { voices } = trackEnsemble(e.x, e.sampleRate, { voices: 4 });
    const ch = chordsOf(voices);
    expect(ch[0].name).toBe("C");
    expect(ch.at(-1).name).toBe("C");
    expect(ch.filter((c) => ["C", "G", "Am", "F"].includes(c.name)).length).toBeGreaterThanOrEqual(4);
    expect(ch[0].voicing.map((p) => p.note)).toEqual(["C3", "G3", "E4", "C5"]);
    for (const p of ch[0].voicing) expect(Math.abs(p.cents)).toBeLessThan(15);
  }, 60000);
});
