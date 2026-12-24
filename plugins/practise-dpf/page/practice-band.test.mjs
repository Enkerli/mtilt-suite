import { describe, expect, it } from "vitest";
import { bandBar } from "./practice-band.mjs";

const G7 = [{ name: "G7", start: 0, len: 4 }];

describe("the band under Practise's relay", () => {
  it("plays bass, keys and drums over the bar's chords, the bass from G", () => {
    const b = bandBar({ chords: G7, next: "Cmaj7", onsets: [0, 0.75, 1.5, 2.5, 3.5], role: "lead", seed: 3 });
    for (const k of ["comp", "bass", "kit"]) expect(b.parts[k].length).toBeGreaterThan(0);
    expect(b.parts.bass[0].pitch % 12).toBe(7);
    for (const ns of Object.values(b.parts)) for (const n of ns) expect(n.start + n.len).toBeLessThanOrEqual(4 + 1e-9);
    expect(b.words).toMatch(/keys/);
  });

  it("the part closest to the take leads with its rhythm", () => {
    const onsets = [0, 0.75, 1.5, 2.5, 3.5];
    const bass = bandBar({ chords: G7, onsets, role: "bass", seed: 4, follow: 0 });
    expect([...new Set(bass.parts.bass.map((n) => Math.round(n.start * 4)))]).toEqual([0, 3, 6, 10, 14]);
    const kit = bandBar({ chords: G7, onsets, role: "kit", seed: 4, follow: 0 });
    expect(kit.parts.kit.filter((n) => n.pitch === 36).map((n) => Math.round(n.start * 4))).toEqual([0, 3, 6, 10, 14]);
  });

  it("asks for the bar's chords", () => {
    expect(() => bandBar({ chords: [], onsets: [0] })).toThrow(/chords/);
  });
});
