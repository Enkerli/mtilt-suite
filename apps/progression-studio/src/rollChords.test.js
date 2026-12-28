import { describe, expect, it } from "vitest";
import { rollChords } from "./rollChords.js";

const dm7 = { symbol: "Dm7", rootPc: 2, pcs: [2, 5, 9, 0] }, g7 = { symbol: "G7", rootPc: 7, pcs: [7, 11, 2, 5] };

describe("the chords the piano roll reads", () => {
  it("puts each chord in its bar, at its beat", () => {
    expect(rollChords([dm7, g7], [0, 2], 4)).toEqual([[{ ...dm7, beat: 0 }, { ...g7, beat: 2 }]]);
  });
  it("gives a held chord again in each bar it lasts through", () => {
    expect(rollChords([dm7, g7], [0, 8], 12).map((b) => b.map((c) => c.symbol))).toEqual([["Dm7"], ["Dm7"], ["G7"]]);
  });
  it("leaves a gap where a chord couldn't be read", () => {
    expect(rollChords([dm7, { symbol: "?" }], [0, 2], 4)[0][1]).toEqual({ beat: 2 });
  });
});
