import { describe, it, expect } from "vitest";
import { decodeFrame, Reassembler } from "@enkerli/protocol";
import { chordTimeline, progressionCues } from "./suite-cues.js";

const v = (symbol, dur = 2) => ({ symbol, dur, notes: [60, 64, 67], bass: 48 });

function messages(frameList) {
  const r = new Reassembler();
  const out = [];
  for (const f of frameList) { const m = r.push(Uint8Array.from(f)); if (m) out.push(m); }
  return out;
}

describe("suite cues from the progression", () => {
  it("puts each chord change at its beat, merging repeats and the wrap", () => {
    expect(chordTimeline([v("C"), v("C"), v("Am", 4), v("F"), v("C")])).toEqual([
      { q: 0, symbol: "C" }, { q: 4, symbol: "Am" }, { q: 8, symbol: "F" },
    ]);
  });

  it("sends a chord with the next one at each change, the last pointing back to the first", () => {
    const c = progressionCues([v("Dm7"), v("G7"), v("Cmaj7", 4)], null);
    expect(c.cues.map((x) => x.q)).toEqual([0, 2, 4]);
    const bodies = c.cues.map((x) => messages([x.bytes])[0]);
    expect(bodies.map((m) => [m.from, m.type, m.body.symbol, m.body.next])).toEqual([
      ["proggenie", "chord", "Dm7", "G7"], ["proggenie", "chord", "G7", "Cmaj7"], ["proggenie", "chord", "Cmaj7", "Dm7"],
    ]);
    expect(c.cues.every((x) => x.bytes[0] === 0xf0 && x.bytes.at(-1) === 0xf7 && decodeFrame(Uint8Array.from(x.bytes)))).toBe(true);
    expect(c.once).toEqual([]);
  });

  it("sends the progression once, and a lone chord with no next", () => {
    const prog = { key: { tonic: "C", mode: "major" }, chords: [{ symbol: "C" }] };
    const c = progressionCues([v("C", 8)], prog);
    expect(messages([c.cues[0].bytes])[0].body).toEqual({ symbol: "C" });
    const m = messages(c.once)[0];
    expect(m.type).toBe("progression");
    expect(m.body.prog).toEqual(prog);
  });

  it("has nothing to send with no chords", () => {
    expect(progressionCues([], null)).toBeNull();
  });
});
