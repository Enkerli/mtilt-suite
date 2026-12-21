import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { validateEnvelope } from "@enkerli/library";
import { readDrumModel, playDrums } from "./drummodel.js";
import { playDrumsHolding, grooveOf, wrapGroove, readGroove, grooveNotes, isGrooveItem, heldFromPatternItem, voiceIndex, GROOVE_FORMAT } from "./groove.js";

const here = dirname(fileURLToPath(import.meta.url));
const m = readDrumModel(JSON.parse(readFileSync(join(here, "fixtures/drum-grooves-tiny.json"), "utf8")));

describe("full beats: Serpe holds a voice, the model fills the kit", () => {
  it("plays the held voice exactly on its pattern, cycling by sixteenths", () => {
    const r = playDrumsHolding(m, [{ voice: "kick", upi: "1000000010100000" }], { bars: 2, seed: 4 });
    const kick = voiceIndex(m, "kick");
    expect(r.notices).toEqual([]);
    expect(r.held).toMatchObject([{ voice: "kick", index: kick, cycle: 16, onsets: [0, 8, 10] }]);
    expect(r.hits.filter((h) => h.voice === kick).map((h) => h.step)).toEqual([0, 8, 10, 16, 24, 26]);
    // the rest of the kit still plays
    expect(r.hits.some((h) => h.voice !== kick)).toBe(true);
  });

  it("holds a short pattern round and round, and two voices at once", () => {
    const r = playDrumsHolding(m, [{ voice: "snare", upi: "00001000" }, { voice: "hh", upi: "10101010" }], { bars: 1, seed: 2 });
    expect(r.hits.filter((h) => h.voice === voiceIndex(m, "snare")).map((h) => h.step)).toEqual([4, 12]);
    expect(r.hits.filter((h) => h.voice === voiceIndex(m, "closed hat")).map((h) => h.step)).toEqual([0, 2, 4, 6, 8, 10, 12, 14]);
    expect(r.hits.filter((h) => h.voice === voiceIndex(m, "open hat")).every((h) => h.step % 2 === 1)).toBe(true);   // never on a held closed hat
  });

  it("says what it couldn't hold, and plays on", () => {
    const r = playDrumsHolding(m, [{ voice: "cowbell", upi: "1000" }, { voice: "kick", upi: "???" }], { bars: 1 });
    expect(r.held).toEqual([]);
    expect(r.notices).toHaveLength(2);
    expect(r.notes.length).toBeGreaterThan(0);
  });

  it("is the model's own beats when nothing is held", () => {
    const a = playDrumsHolding(m, [], { bars: 2, seed: 9, style: "funk" });
    const b = playDrums(m, { bars: 2, seed: 9, style: "funk" });
    expect(a.hits).toEqual(b.hits);
  });

  it("keeps a groove as a pattern item that reads back and plays the same notes", () => {
    const r = playDrumsHolding(m, [{ voice: "kick", upi: "1000100010001000", vel: 0.9 }], { bars: 2, seed: 5 });
    const g = grooveOf(r, m, 96);
    const kickLane = g.lanes.find((l) => l.name === "kick")!;
    expect(kickLane).toMatchObject({ held: true, heldUpi: "1000100010001000", gm: 36 });
    expect(kickLane.upi).toBe("10001000100010001000100010001000");
    expect(kickLane.hits.every((h) => h.vel === 0.9)).toBe(true);
    const item = wrapGroove(g, { name: "Funk with a four-on-the-floor kick" });
    expect(item).toMatchObject({ kind: "pattern", format: GROOVE_FORMAT });
    expect(validateEnvelope(item).ok).toBe(true);
    expect(item.facets).toMatchObject({ groove: true, held: "kick", bars: 2, bpm: 96 });
    expect(isGrooveItem(item)).toBe(true);
    const back = readGroove(JSON.parse(JSON.stringify(item)));
    // the same notes, to a tick and a step of loudness (a groove keeps loudness and timing to three decimals)
    const want = r.notes.map((n) => ({ pitch: n.pitch, start: n.start, dur: n.dur, vel: n.vel })).sort((a, b) => a.start - b.start || a.pitch - b.pitch);
    const got = grooveNotes(back);
    expect(got).toHaveLength(want.length);
    got.forEach((n, i) => {
      expect(n.pitch).toBe(want[i]!.pitch);
      expect(Math.abs(n.start - want[i]!.start)).toBeLessThanOrEqual(1);
      expect(Math.abs(n.vel - want[i]!.vel)).toBeLessThanOrEqual(1);
    });
  });

  it("holds a Serpe pattern item, and refuses anything else", () => {
    expect(heldFromPatternItem({ kind: "pattern", format: "upi", payload: { upi: "E(3,8)" } }, "kick")).toEqual({ voice: "kick", upi: "E(3,8)" });
    expect(heldFromPatternItem({ kind: "clip", format: "upi", payload: { upi: "x" } }, "kick")).toBeNull();
    expect(() => readGroove({ lanes: "no" })).toThrow(/not a groove/);
  });
});
