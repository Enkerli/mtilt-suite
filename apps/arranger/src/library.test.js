import { describe, expect, it } from "vitest";
import { lineFromTake } from "@enkerli/learner";
import { wrapProgression, wrapCurationProfile } from "@enkerli/library";
import { libraryRowText, openableItems, readLibraryItem, LIBRARY_FORMATS, LIBRARY_KINDS } from "./library.js";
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
    expect(checkMessage("toShell", "enkerliLibraryList", { kinds: LIBRARY_KINDS, formats: LIBRARY_FORMATS })).toEqual([]);
    expect(checkMessage("toShell", "enkerliLibraryLoad", { file: "line-1.json" })).toEqual([]);
    expect(checkMessage("toShell", "enkerliLibraryLoad", { file: "../x.json" })).not.toEqual([]);
    expect(checkMessage("toPage", "enkerliLibraryItem", { file: "line-1.json", text: "{}" })).toEqual([]);
    expect(checkMessage("toPage", "enkerliLibrary", { dir: "/x", items: [] })).toEqual([]);
  });
});

describe("one progression everywhere: ProgGenie's progressions and taste in Consort (docs/ECOSYSTEM.md)", () => {
  const prog = wrapProgression({ title: "Rainy turnaround", key: "C major", bars: 4, chords: "Cmaj7 | Am7 | Dm7 | G7", style: "jazz standards", prog: { key: { tonic: "C", mode: "major" }, sections: [] } });
  const taste = wrapCurationProfile({ format: "progression-studio-curation", version: 1, multipliers: { "I>vi": 2.5, "V>IV": 0.2, junk: "no" } }, "My ProgGenie taste");

  it("opens a ProgGenie progression as the bars, with its title and key", () => {
    expect(readLibraryItem(JSON.stringify(prog))).toEqual({ kind: "progression", title: "Rainy turnaround", chords: "Cmaj7 | Am7 | Dm7 | G7", key: "C major" });
  });

  it("falls back on the progression's own bars when it has no chord facet", () => {
    const bare = { ...prog, facets: {}, payload: { prog: { sections: [{ bars: [{ chords: [{ symbol: "F" }, { symbol: "C" }] }, { chords: [{ symbol: "G" }] }] }] } } };
    expect(readLibraryItem(JSON.stringify(bare)).chords).toBe("F C | G");
    expect(readLibraryItem(JSON.stringify({ ...bare, payload: { prog: {} } }))).toBeNull();
  });

  it("takes ProgGenie's taste, wrapped or bare, keeping only usable weights", () => {
    const got = readLibraryItem(JSON.stringify(taste));
    expect(got.kind).toBe("taste");
    expect(got.title).toBe("My ProgGenie taste");
    expect(got.curation.multipliers["I>vi"]).toBe(2.5);
    expect(got.curation.multipliers.junk).toBeUndefined();
    expect(readLibraryItem(JSON.stringify(taste.payload)).kind).toBe("taste");
    expect(readLibraryItem(JSON.stringify({ format: "progression-studio-curation" }))).toBeNull();
  });

  it("lists progressions and taste beside lines, each said plainly", () => {
    const sum = (it, file) => ({ file, kind: it.kind, format: it.format, title: it.title, app: it.app, facets: it.facets });
    expect(openableItems([sum(prog, "p.json"), sum(taste, "t.json")]).map((it) => it.file)).toEqual(["p.json", "t.json"]);
    expect(libraryRowText(sum(prog, "p.json"))).toBe("Progression, C major, jazz standards · 4 bars · Cmaj7 | Am7 | Dm7 | G7 · from ProgGenie");
    expect(libraryRowText(sum(taste, "t.json"))).toContain("ProgGenie's taste");
  });
});
