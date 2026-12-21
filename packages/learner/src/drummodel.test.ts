import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readDrumModel, looksLikeDrumModel, drumStep, playDrums, analyzeDrums, describeDrums } from "./drummodel.js";

// A tiny model train.py made from a few dozen of the dataset's grooves: it proves the plumbing, not the groove.
const raw = JSON.parse(readFileSync(join(__dirname, "fixtures/drum-grooves-tiny.json"), "utf8"));
const m = readDrumModel(raw);

describe("the drum groove model", () => {
  it("reads train.py's file and the library item around it", () => {
    expect(looksLikeDrumModel(raw)).toBe(true);
    expect(readDrumModel({ envelope: "enkerli-library-item", format: "drum-groove-model", payload: raw }).hidden).toBe(m.hidden);
    expect(m.spec.voices).toHaveLength(9);
    expect(m.spec.gm[0]).toBe(36);
  });

  it("runs the network as PyTorch does", () => {
    const c = m.check!;
    let h: Float64Array = new Float64Array(m.hidden);
    for (let t = 0; t < c.x.length; t++) {
      const o = drumStep(m, c.x[t]!, h);
      h = o.h;
      for (let v = 0; v < 9; v++) {
        expect(o.hit[v]!).toBeCloseTo(c.hit[t]![v]!, 4);
        expect(o.vel[v]!).toBeCloseTo(c.vel[t]![v]!, 4);
        expect(o.off[v]!).toBeCloseTo(c.off[t]![v]!, 4);
      }
    }
  });

  it("plays a seeded groove on channel 10 with General MIDI drums", () => {
    const a = playDrums(m, { bars: 2, style: "funk", seed: 4 });
    expect(a.loop.lengthQ).toBe(8);
    expect(a.loop.notes.every((n) => n.ch === 10 && m.spec.gm.includes(n.pitch))).toBe(true);
    expect(playDrums(m, { bars: 2, style: "funk", seed: 4 }).loop).toEqual(a.loop);
    expect(playDrums(m, { bars: 2, style: "funk", seed: 5 }).loop).not.toEqual(a.loop);
    expect(a.settings.style).toBe("funk");
  });

  it("plays on the grid at one loudness with no feel, and never opens and closes the hat at once", () => {
    const r = playDrums(m, { bars: 4, feel: 0, seed: 2 });
    for (const n of r.loop.notes) expect((n.start * 4) % 1).toBeCloseTo(0, 6);
    expect(new Set(r.loop.notes.map((n) => n.vel)).size).toBe(1);
    const at = new Map<number, Set<number>>();
    for (const x of r.hits) at.set(x.step, (at.get(x.step) ?? new Set()).add(x.voice));
    for (const vs of at.values()) expect(vs.has(2) && vs.has(3)).toBe(false);
  });

  it("plays more with a nudge up, and describes what a groove does", () => {
    const few = playDrums(m, { bars: 8, nudge: -1, seed: 3 }).hits.length, many = playDrums(m, { bars: 8, nudge: 1, seed: 3 }).hits.length;
    expect(many).toBeGreaterThan(few);
    const a = analyzeDrums(playDrums(m, { bars: 4, seed: 1 }), m.spec.voices);
    expect(a.perBar).toBeGreaterThan(0);
    expect(describeDrums(a)[0]).toMatch(/hits a bar/);
  });
});
