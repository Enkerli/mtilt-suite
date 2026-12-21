import { describe, expect, it } from "vitest";
import { lineFromTake } from "@enkerli/learner";
import { libraryRowText, openableItems, readLibraryItem, LIBRARY_FORMATS } from "./library.js";
import { checkMessage } from "./bridge-contract.js";

const take = { mode: "melody", source: "scores", ticksPerBeat: 480, bars: 2, meter: { numerator: 4, denominator: 4 }, bpm: 96, chords: "C | G7", seed: 7,
  notes: [{ pitch: 64, start: 0, dur: 480, vel: 90 }, { pitch: 62, start: 480, dur: 480, vel: 80 }, { pitch: 60, start: 960, dur: 960, vel: 85 }, { pitch: 59, start: 1920, dur: 1920, vel: 88 }] };
const item = lineFromTake(take, { name: "Scores line 1" });

describe("lines from the suite library in Consort (docs/ECOSYSTEM.md, lines everywhere)", () => {
  it("opens a line as a lead sheet: its notes, its chords as the bars, its tempo, not as a trad tune", () => {
    const got = readLibraryItem(JSON.stringify(item));
    expect(got.kind).toBe("line");
    const sh = got.sheet;
    expect(sh.title).toBe("Scores line 1");
    expect(sh.source).toBe("line");
    expect(sh.notes.map((n) => [n.pitch, n.startTick, n.durationTicks])).toEqual(take.notes.map((n) => [n.pitch, n.start, n.dur]));
    expect(sh.bars).toBe("C | G7");
    expect(sh.tempo).toBe(96);
  });

  it("refuses what isn't a line", () => {
    expect(readLibraryItem("{")).toBeNull();
    expect(readLibraryItem(JSON.stringify({ ...item, format: "learner-take" }))).toBeNull();
  });

  it("lists only lines, and says what each is in a few words", () => {
    const summary = { file: "a.json", kind: item.kind, format: item.format, title: item.title, app: item.app, facets: item.facets };
    expect(openableItems([summary, { file: "b.json", kind: "clip", format: "learner-take" }])).toEqual([summary]);
    expect(libraryRowText(summary)).toBe("Melody · 2 bars · over C | G7 · from GloriArp");
  });

  it("asks the shell in messages the contract knows", () => {
    expect(checkMessage("toShell", "enkerliLibraryList", { kinds: ["phrase"], formats: LIBRARY_FORMATS })).toEqual([]);
    expect(checkMessage("toShell", "enkerliLibraryLoad", { file: "line-1.json" })).toEqual([]);
    expect(checkMessage("toShell", "enkerliLibraryLoad", { file: "../x.json" })).not.toEqual([]);
    expect(checkMessage("toPage", "enkerliLibraryItem", { file: "line-1.json", text: "{}" })).toEqual([]);
    expect(checkMessage("toPage", "enkerliLibrary", { dir: "/x", items: [] })).toEqual([]);
  });
});
