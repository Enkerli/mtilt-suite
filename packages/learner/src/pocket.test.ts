import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readDrumModel, playDrums } from "./drummodel.js";
import { applyPocket, playedOff } from "./pocket.js";

const m = readDrumModel(JSON.parse(readFileSync(join(__dirname, "fixtures/drum-grooves-tiny.json"), "utf8")));

describe("the pocket", () => {
  it("leaves a groove as it is with nothing set", () => {
    const r = playDrums(m, { bars: 2, seed: 5 });
    expect(applyPocket(r, {})).toBe(r);
  });

  it("moves the backbeat late or early, swings the off-sixteenths, and loosens by chance, notes and hits alike", () => {
    const r = playDrums(m, { bars: 2, seed: 5 });
    const back = applyPocket(r, { lay: 1 });
    const i = r.hits.findIndex((x) => x.voice === 1);
    expect(i).toBeGreaterThanOrEqual(0);
    expect(playedOff(back.hits[i]!) - playedOff(r.hits[i]!)).toBeCloseTo(0.3, 2);
    expect(back.loop.notes[i]!.start - r.loop.notes[i]!.start).toBeCloseTo(0.3 * 0.25, 3);
    const k = r.hits.findIndex((x) => x.voice === 0);
    expect(back.loop.notes[k]!.start).toBeCloseTo(r.loop.notes[k]!.start, 6);
    const sw = applyPocket(r, { swing: 1 });
    const odd = r.hits.findIndex((x) => x.step % 2 === 1);
    if (odd >= 0) expect(playedOff(sw.hits[odd]!) - playedOff(r.hits[odd]!)).toBeCloseTo(0.5, 2);
    const a = applyPocket(r, { loose: 1 }), b = applyPocket(r, { loose: 1 });
    expect(a.loop.notes.map((n) => n.start)).toEqual(b.loop.notes.map((n) => n.start)); // the same seed, the same looseness
    expect(a.loop.notes.some((n, j) => Math.abs(n.start - r.loop.notes[j]!.start) > 1e-4)).toBe(true);
    expect(a.loop.notes.every((n) => n.start >= 0)).toBe(true);
  });
});
