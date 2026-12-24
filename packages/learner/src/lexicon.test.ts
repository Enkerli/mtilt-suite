import { describe, expect, it } from "vitest";
import { LEXICON, LEX_SOURCES, TERM_KINDS, findTerm, termId, relatives, termAxes, guessFromRelatives, termSources } from "./lexicon.js";
import { WORDS } from "./words.js";
import { AXES } from "./axes.js";

describe("the musicking lexicon", () => {
  it("has many terms of every kind, each with a source that exists", () => {
    expect(LEXICON.length).toBeGreaterThanOrEqual(150);
    for (const k of TERM_KINDS) expect(LEXICON.filter((t) => t.kind === k.id).length).toBeGreaterThanOrEqual(8);
    const ids = new Set(LEX_SOURCES.map((s) => s.id));
    for (const t of LEXICON) {
      expect(t.sources.length).toBeGreaterThan(0);
      for (const s of t.sources) expect(ids.has(s), `${t.id}: ${s}`).toBe(true);
      expect(t.gloss.length).toBeGreaterThan(5);
    }
    expect(new Set(LEXICON.map((t) => t.id)).size).toBe(LEXICON.length);
    expect(LEX_SOURCES.some((s) => s.from === "practice") && LEX_SOURCES.some((s) => s.from === "study")).toBe(true);
  });

  it("finds each term by its English or French label, and keeps the word list's ids", () => {
    for (const t of LEXICON) {
      const listed = WORDS.find((w) => w.id === t.id);
      expect(termId(t.en)).toBe(t.id);
      if (t.fr && !listed) expect(termId(t.fr), t.fr).toBe(t.id);
    }
    expect(termId("froid")).toBe("cold");
    expect(termId("Emprunt modal")).toBe("modal interchange");
    expect(termId("chaud")).toBe("warm");
    expect(findTerm("glorpy")).toBeNull();
  });

  it("links opposites and near-synonyms both ways, and keeps axes in range", () => {
    expect(relatives("warm")).toEqual(expect.arrayContaining([{ id: "cold", sign: -1 }, { id: "round", sign: 1 }]));
    expect(relatives("cold")).toEqual(expect.arrayContaining([{ id: "warm", sign: -1 }]));
    for (const t of LEXICON) if (t.axes) for (const { id } of AXES) expect(Math.abs(t.axes[id] ?? 0)).toBeLessThanOrEqual(1);
    expect(termAxes("bright")!.bright).toBeGreaterThan(0);
    expect(termSources(findTerm("cinematic")!).map((s) => s.id)).toEqual(["splice", "musicradar2018", "alex"]);
  });

  it("guesses a word from what its relatives have learned, opposites turned around", () => {
    const warm = { bright: -0.5, rough: -0.4, heavy: 0.6, tense: 0, onward: 0 };
    const g = guessFromRelatives("cold", (id) => (id === "warm" ? warm : null))!;
    expect(g.via).toEqual(["not warm"]);
    expect(g.profile.heavy).toBeCloseTo(-0.6);
    expect(guessFromRelatives("cold", () => null)).toBeNull();
  });
});
