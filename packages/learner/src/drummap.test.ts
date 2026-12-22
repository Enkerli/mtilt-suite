import { describe, expect, it } from "vitest";
import { DRUM_MAPS, DRUM_COPIES, mapDrumLoop, customDrumMap, pieceOfGm } from "./drummap.js";

const loop = { lengthQ: 4, notes: [
  { start: 0, len: 0.125, pitch: 36, vel: 100, ch: 10 },
  { start: 1, len: 0.125, pitch: 38, vel: 90, ch: 10 },
  { start: 1, len: 0.125, pitch: 42, vel: 70, ch: 10 },
  { start: 2, len: 0.125, pitch: 81, vel: 60, ch: 10 }, // not a drum this map knows: kept
] };

describe("drum maps", () => {
  it("keeps General MIDI as it is, and moves notes to pads in order", () => {
    const gm = DRUM_MAPS.find((m) => m.id === "gm")!, pads = DRUM_MAPS.find((m) => m.id === "pads")!;
    expect(mapDrumLoop(loop, gm).notes.map((n) => n.pitch)).toEqual([36, 38, 42, 81]);
    expect(mapDrumLoop(loop, pads).notes.map((n) => n.pitch)).toEqual([36, 37, 38, 81]);
    expect(pieceOfGm(44)).toBe("closedHat");
  });

  it("copies hits to other octaves, inside 0 to 127, without doubling a note already there", () => {
    const gm = DRUM_MAPS[0]!;
    const both = DRUM_COPIES.find((c) => c.id === 3)!.shifts;
    const out = mapDrumLoop(loop, gm, both);
    expect(out.notes.filter((n) => n.start === 0).map((n) => n.pitch)).toEqual([24, 36, 48]);
    expect(out.notes.length).toBe(12);
    const top = mapDrumLoop({ lengthQ: 4, notes: [{ start: 0, len: 0.1, pitch: 120, vel: 90, ch: 10 }] }, gm, [12]);
    expect(top.notes.map((n) => n.pitch)).toEqual([120]);
  });

  it("puts every drum of the suite kit on its own pitch class, so copies never land on another drum", () => {
    const suite = DRUM_MAPS.find((m) => m.id === "suite")!;
    const pcs = Object.values(suite.notes).map((n) => n % 12);
    expect(new Set(pcs).size).toBe(pcs.length);
  });

  it("reads the musicker's own nine notes", () => {
    expect(customDrumMap("24, 26, 30, 34, 33, 35, 38, 37, 39")!.notes.kick).toBe(24);
    expect(customDrumMap("36 38 42")).toBeNull();
    expect(customDrumMap("36 38 42 46 45 47 50 49 200")).toBeNull();
  });
});
