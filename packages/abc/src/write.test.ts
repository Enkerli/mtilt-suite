import { describe, expect, it } from "vitest";
import { writeAbcTune, writeAbcBook, lengthText, bestFifths, abcOfLineItem } from "./write.js";
import { readAbcTune } from "./read.js";
import { listAbcTunes } from "./list.js";

const tpb = 480;
const roundTrip = (notes: { pitch: number; startTick: number; durationTicks: number }[], extra = {}) => {
  const text = writeAbcTune({ title: "Test", notes, ticksPerBeat: tpb, ...extra });
  const back = readAbcTune(text, { ticksPerBeat: tpb });
  return { text, back };
};

describe("writing ABC", () => {
  it("writes lengths as multiples of an eighth", () => {
    expect(lengthText(6)).toBe("");
    expect(lengthText(12)).toBe("2");
    expect(lengthText(9)).toBe("3/2");
    expect(lengthText(3)).toBe("/2");
    expect(lengthText(4)).toBe("2/3");
    expect(lengthText(2)).toBe("/3");
  });

  it("finds the signature that fits", () => {
    expect(bestFifths([62, 66, 69, 61])).toBe(2);    // D, F#, A, C#: D major
    expect(bestFifths([58, 63, 65, 70])).toBeLessThan(0);
    expect(bestFifths([60, 64, 67])).toBe(0);
  });

  it("reads back the same notes, rests and ties included", () => {
    const notes = [
      { pitch: 64, startTick: 0, durationTicks: 480 },
      { pitch: 62, startTick: 480, durationTicks: 240 },
      { pitch: 60, startTick: 960, durationTicks: 1440 },  // held over the bar line
      { pitch: 67, startTick: 2880, durationTicks: 160 },  // a triplet eighth
      { pitch: 69, startTick: 3040, durationTicks: 160 },
      { pitch: 71, startTick: 3200, durationTicks: 160 },
      { pitch: 72, startTick: 3360, durationTicks: 480 },
    ];
    const { back, text } = roundTrip(notes, { bars: 2 });
    expect(text).toMatch(/^X:1\nT:Test\nM:4\/4\nL:1\/8\nK:C\n/);
    expect(back.notes.map((n) => [n.pitch, n.startTick, n.durationTicks])).toEqual(notes.map((n) => [n.pitch, n.startTick, n.durationTicks]));
  });

  it("puts chord symbols where they change, also on rests, and splits held notes there", () => {
    const { back, text } = roundTrip(
      [{ pitch: 67, startTick: 0, durationTicks: 3840 }],
      { harmonies: [{ tick: 0, symbol: "C" }, { tick: 1920, symbol: "G7" }], bars: 2 },
    );
    expect(text).toContain('"C"');
    expect(text).toContain('"G7"');
    expect(back.harmonies.filter((h) => h.symbol).map((h) => [h.tick, h.symbol])).toEqual([[0, "C"], [1920, "G7"]]);
    expect(back.notes).toEqual([{ pitch: 67, startTick: 0, durationTicks: 3840 }]);
    const rest = roundTrip([{ pitch: 60, startTick: 960, durationTicks: 960 }], { harmonies: [{ tick: 0, symbol: "Am" }], bars: 1 });
    expect(rest.text).toContain('"Am"z');
  });

  it("writes accidentals so every reader hears the same pitches", () => {
    const notes = [61, 60, 73, 72, 66, 65].map((pitch, i) => ({ pitch, startTick: i * 240, durationTicks: 240 }));
    const { back } = roundTrip(notes, { bars: 1 });
    expect(back.notes.map((n) => n.pitch)).toEqual([61, 60, 73, 72, 66, 65]);
  });

  it("writes low and high octaves", () => {
    const notes = [36, 48, 60, 72, 84].map((pitch, i) => ({ pitch, startTick: i * 480, durationTicks: 480 }));
    const { back } = roundTrip(notes, { meter: { numerator: 5, denominator: 4 }, bars: 1 });
    expect(back.notes.map((n) => n.pitch)).toEqual([36, 48, 60, 72, 84]);
  });

  it("keeps the highest of notes struck together", () => {
    const { back } = roundTrip([{ pitch: 60, startTick: 0, durationTicks: 480 }, { pitch: 64, startTick: 0, durationTicks: 480 }], { bars: 1 });
    expect(back.notes.map((n) => n.pitch)).toEqual([64]);
  });

  it("writes compound metre and a tempo, in a minor key when asked", () => {
    const notes = [69, 72, 76, 74, 72, 71].map((pitch, i) => ({ pitch, startTick: i * 240, durationTicks: 240 }));
    const { back, text } = roundTrip(notes, { meter: { numerator: 6, denominator: 8 }, bpm: 90, minor: true, bars: 1 });
    expect(text).toContain("M:6/8");
    expect(text).toContain("Q:1/4=90");
    expect(text).toContain("K:Am");
    expect(back.key.mode).toBe("minor");
    expect(back.notes.map((n) => n.pitch)).toEqual([69, 72, 76, 74, 72, 71]);
  });

  it("makes a tune book that lists every tune", () => {
    const one = { title: "One", notes: [{ pitch: 60, startTick: 0, durationTicks: 480 }], ticksPerBeat: tpb };
    const book = writeAbcBook([one, { ...one, title: "Two" }], ["% Lines kept from the MTILT model"]);
    expect(listAbcTunes(book).map((t) => t.title)).toEqual(["One", "Two"]);
  });
});

describe("a line kept in the library, as a tune", () => {
  const item = { envelope: "enkerli-library-item", kind: "phrase", format: "accompaniment-phrase", title: "Bass line 1", facets: { key: 1 },
    payload: { id: "x", ticksPerBeat: 480, lengthTicks: 3840, meter: { numerator: 4, denominator: 4 },
      events: [{ onset: 0, duration: 960, note: 45 }, { onset: 960, duration: 960, note: 52 }, { onset: 1920, duration: 1920, note: 40 }],
      harmonicFrames: [{ start: 0, chord: { symbol: "Am" } }, { start: 1920, chord: { symbol: "E7" } }],
      annotations: { bpm: "84", scoreModel: "Scores" } } };
  it("writes its notes, chords, tempo and minor key", () => {
    const text = abcOfLineItem(item)!;
    expect(text).toContain("T:Bass line 1");
    expect(text).toContain("Q:1/4=84");
    expect(text).toMatch(/K:[A-G][#b]?m\n/);
    const back = readAbcTune(text, { ticksPerBeat: tpb });
    expect(back.notes.map((n) => n.pitch)).toEqual([45, 52, 40]);
    expect(back.harmonies.filter((h) => h.symbol).map((h) => h.symbol)).toEqual(["Am", "E7"]);
  });
  it("is null for anything else", () => {
    expect(abcOfLineItem({ ...item, format: "abc" })).toBeNull();
    expect(abcOfLineItem({ ...item, payload: { ...item.payload, events: [] } })).toBeNull();
    expect(abcOfLineItem(null)).toBeNull();
  });
});
