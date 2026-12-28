// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { Reassembler } from "@enkerli/protocol";
import { playBand } from "@enkerli/learner";
import { chordTimeline, takeCues } from "./cues.js";

const read = (frames: number[][]) => {
  const r = new Reassembler();
  return frames.map((f) => r.push(Uint8Array.from(f))).filter(Boolean);
};

describe("GloriArp's chords as the suite's messages", () => {
  it("times each change over the take, the chart cycled, a chord held across a bar line once", () => {
    expect(chordTimeline("Dm7 | G7 | Cmaj7 | Cmaj7", 32)).toEqual([
      { q: 0, symbol: "Dm7" }, { q: 4, symbol: "G7" }, { q: 8, symbol: "Cmaj7" },
      { q: 16, symbol: "Dm7" }, { q: 20, symbol: "G7" }, { q: 24, symbol: "Cmaj7" },
    ]);
    expect(chordTimeline("Em7 A7 | Dm7", 8)).toEqual([{ q: 0, symbol: "Em7" }, { q: 2, symbol: "A7" }, { q: 4, symbol: "Dm7" }]);
  });
  it("sends a chord message at each change, naming the next one, and the progression once", () => {
    const c = takeCues("Dm7 | G7 | Cmaj7 | A7", 16)!;
    const msgs = c.cues.map((x) => ({ q: x.q, m: read([x.bytes])[0]! }));
    expect(msgs.map((x) => [x.q, x.m.type, x.m.body.symbol, x.m.body.next])).toEqual([
      [0, "chord", "Dm7", "G7"], [4, "chord", "G7", "Cmaj7"], [8, "chord", "Cmaj7", "A7"], [12, "chord", "A7", "Dm7"],
    ]);
    expect(msgs.every((x) => x.m.from === "gloriarp")).toBe(true);
    const once = read(c.once);
    expect(once).toHaveLength(1);
    expect(once[0]!.type).toBe("progression");
    expect(c.cues.every((x) => x.bytes[0] === 0xf0 && x.bytes.at(-1) === 0xf7 && x.bytes.length <= 1024)).toBe(true);
  });
  it("sends the band's bar plans too, each at its bar, ahead of its chord", () => {
    const t = playBand({ chords: "Dm7 | G7", bars: 2, style: "Funk", seed: 3 });
    const c = takeCues("Dm7 | G7", t.loop.lengthQ, t.plans)!;
    const first = c.cues.filter((x) => x.q === 0).map((x) => read([x.bytes])[0]!.type);
    expect(first).toEqual(["bar-plan", "chord"]);
    expect(read([c.cues[0]!.bytes])[0]!.body.next).toBe("G7");
  });
  it("sends nothing for a take with no chords (drums)", () => {
    expect(takeCues("", 16)).toBeNull();
    expect(takeCues("Dm7", 0)).toBeNull();
  });
});
