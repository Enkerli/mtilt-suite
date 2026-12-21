import { describe, expect, it } from "vitest";
import { validateEnvelope } from "@enkerli/library";
import { validatePhrase } from "@enkerli/accompaniment";
import { lineFromTake, readLine, isLineItem, linePhrase, wrapLine, lineAbc, linesAbcBook, LINE_FORMAT } from "./line.js";
import { readAbcTune, listAbcTunes } from "@enkerli/abc";
import type { LearnerTake } from "./library.js";

const tpb = 480;
const take: LearnerTake = {
  mode: "melody", source: "scores", ticksPerBeat: tpb, bars: 2, meter: { numerator: 4, denominator: 4 },
  bpm: 96, chords: "C | G7", seed: 7, scoreModel: "Scores and folk", busy: 1, wide: 2, key: 0,
  notes: [
    { pitch: 64, start: 0, dur: 480, vel: 90 },     // E over C: the third
    { pitch: 62, start: 480, dur: 480, vel: 80 },   // D over C: a passing tone
    { pitch: 60, start: 960, dur: 960, vel: 85 },   // C
    { pitch: 59, start: 1920, dur: 960, vel: 88 },  // B over G7: the third
    { pitch: 65, start: 2880, dur: 960, vel: 82 },  // F over G7: the seventh
  ],
};

describe("lines as library items", () => {
  it("wraps a melody take as a valid phrase item, motif-tagged, private", () => {
    const item = lineFromTake(take, { name: "Scores line 1" })!;
    expect(item.kind).toBe("phrase");
    expect(item.format).toBe(LINE_FORMAT);
    expect(validateEnvelope(item).ok).toBe(true);
    expect(validatePhrase(item.payload).ok).toBe(true);
    expect(item.tags).toEqual(expect.arrayContaining(["line", "melody", "motif", "local-only"]));
    expect(item.facets).toMatchObject({ role: "melody", chords: "C | G7", bars: 2, source: "scores", scoreModel: "Scores and folk", localOnly: true });
    expect(isLineItem(item)).toBe(true);
  });

  it("keeps each note's chord relation against the chord under it", () => {
    const item = lineFromTake(take, { name: "l" })!;
    const events = (item.payload as unknown as { events: Array<{ note: number; chordRelation?: { degree: number; category: string } }> }).events;
    const byNote = new Map(events.map((e) => [e.note, e.chordRelation]));
    expect(byNote.get(64)?.degree).toBe(2);           // E is C's second chord tone (the third)
    expect(byNote.get(59)?.degree).toBe(2);           // B is G7's third
    expect(byNote.get(65)?.degree).toBe(4);           // F is G7's seventh
  });

  it("reads back the same notes, chords and tempo", () => {
    const back = readLine(lineFromTake(take, { name: "Back" })!);
    expect(back.title).toBe("Back");
    expect(back.notes.map((n) => [n.pitch, n.start, n.dur])).toEqual(take.notes.map((n) => [n.pitch, n.start, n.dur]));
    expect(back.chords).toBe("C | G7");
    expect(back.bpm).toBe(96);
    expect(back.bars).toBe(2);
  });

  it("skips takes that aren't one line", () => {
    expect(lineFromTake({ ...take, mode: "drums" }, { name: "x" })).toBeNull();
    expect(lineFromTake({ ...take, mode: "comping" }, { name: "x" })).toBeNull();
    expect(lineFromTake({ ...take, notes: [] }, { name: "x" })).toBeNull();
  });

  it("keeps a line without chords, with no relations", () => {
    const meta = { role: "bass" as const, chords: "", bars: 4, meter: { numerator: 3, denominator: 4 }, ticksPerBeat: tpb, bpm: 120 };
    const p = linePhrase([{ pitch: 40, start: 0, dur: 480, vel: 100 }], meta);
    expect(validatePhrase(p).ok).toBe(true);
    const item = wrapLine(p, meta, { name: "Bass", localOnly: false });
    expect(item.tags).not.toContain("motif");
    expect(item.facets?.localOnly).toBeUndefined();
    expect(validateEnvelope(item).ok).toBe(true);
    expect(readLine(item).notes).toHaveLength(1);
  });

  it("refuses what isn't a line", () => {
    expect(() => readLine({ kind: "phrase", format: LINE_FORMAT, payload: { nope: 1 } })).toThrow(/not a line/);
  });
});

describe("lines as tunes", () => {
  it("writes a line as an ABC tune that reads back the same", () => {
    const item = lineFromTake(take, { name: "Scores line 1" })!;
    const text = lineAbc(item);
    expect(text).toContain("T:Scores line 1");
    expect(text).toContain("S:MTILT model: Scores and folk");
    expect(text).toContain('"C"');
    expect(text).toContain('"G7"');
    const back = readAbcTune(text, { ticksPerBeat: tpb });
    expect(back.notes.map((n) => [n.pitch, n.startTick, n.durationTicks])).toEqual(take.notes.map((n) => [n.pitch, n.start, n.dur]));
    expect(back.tempo).toBe(96);
  });

  it("writes a minor line in a minor key, and several lines as a book", () => {
    const minor = lineFromTake({ ...take, key: 1, chords: "Am | E7", notes: take.notes.map((n) => ({ ...n, pitch: n.pitch - 3 })) }, { name: "Minor" })!;
    expect(lineAbc(minor)).toMatch(/K:[A-G][#b]?m\n/);
    const book = linesAbcBook([lineFromTake(take, { name: "One" }), minor]);
    expect(listAbcTunes(book).map((t) => t.title)).toEqual(["One", "Minor"]);
  });
});
