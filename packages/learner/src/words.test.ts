import { describe, expect, it } from "vitest";
import { checkChoice, profile } from "./choice.js";
import { WORDS, findWord, wordId, sayWord, compareWord, sameWord, wordStandings, wordExamples, wordsOf } from "./words.js";

const at = "2026-12-21T03:30:00Z";
const o = (id: string) => ({ id });
const app = "gloriarp" as const;

describe("words for curating material", () => {
  it("lists Alex's words and the earlier descriptors, neutral and negative ones among them, each with a definition", () => {
    for (const w of ["cheesy", "muddy", "childish", "meandering", "sombre", "unsettled", "funky", "glassy", "smooth", "spicy", "surprising", "inspiring", "cinematic", "woody", "rich"]) {
      expect(findWord(w)?.id).toBe(w);
    }
    expect(new Set(WORDS.map((w) => w.lean))).toEqual(new Set(["flaw", "neutral", "quality"]));
    expect(WORDS.every((w) => w.definition.length > 10 && w.about.length > 0)).toBe(true);
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(WORDS.length);
  });

  it("finds a word by its French label too, and keeps a new word as written", () => {
    expect(findWord("Quétaine")?.id).toBe("cheesy");
    expect(wordId("  Brouillé ")).toBe("muddy");
    expect(wordId("Lo-Fi  Wobbly")).toBe("lo-fi wobbly");
  });

  it("records sayings and comparisons as valid word choices that weigh nothing in a taste", () => {
    const cs = [
      sayWord(o("line-a"), 1, { app, word: "cheesy", at }),
      compareWord(o("line-a"), o("line-b"), { app, word: "cheesy", at }),
      sameWord(o("line-b"), o("line-c"), { app, word: "cheesy", at }),
      sayWord(o("line-c"), -1, { app, word: "cheesy", at }),
    ];
    for (const c of cs) expect(checkChoice(c)).toEqual([]);
    expect(cs[0]).toMatchObject({ signal: "word", word: "cheesy", amount: 1, dimension: "line" });
    expect(profile(cs, "line").every((s) => s.score === 0)).toBe(true);
    expect(checkChoice({ ...cs[0]!, word: "" })).toContain("a word choice needs its word");
    expect(checkChoice({ ...cs[0]!, signal: "like" })).toContain("only a word choice carries a word");
  });

  it("ranks items by a word, and gives its examples, most and least", () => {
    const cs = [
      sayWord(o("a"), 1, { app, word: "cheesy", at }),
      compareWord(o("a"), o("b"), { app, word: "cheesy", at }),
      compareWord(o("b"), o("c"), { app, word: "cheesy", at }),
      sayWord(o("c"), -1, { app, word: "cheesy", at }),
      sayWord(o("z"), 1, { app, word: "sombre", at }),
    ];
    expect(wordStandings(cs, "cheesy").map((s) => s.id)).toEqual(["a", "b", "c"]);
    expect(wordExamples(cs, "quétaine")).toEqual({ most: ["a"], least: ["c"] });
    expect(wordsOf(cs, "b")).toEqual([{ word: "cheesy", is: 0, more: 1, less: 1, same: 0 }]);
  });

  it("keeps a word to its setting: cheesy on its own isn't cheesy under the sax soli", () => {
    const alone = { setting: "on its own" }, soli = { setting: "under the sax soli", with: ["arr-1"] };
    const cs = [
      sayWord(o("m"), 1, { app, word: "cheesy", context: alone, at }),
      sayWord(o("m"), -1, { app, word: "cheesy", context: soli, at }),
    ];
    expect(wordStandings(cs, "cheesy", alone)[0]!.score).toBeGreaterThan(0.9);
    expect(wordStandings(cs, "cheesy", soli)[0]!.score).toBeLessThan(-0.9);
    expect(wordStandings(cs, "cheesy")[0]!.score).toBe(0);
  });
});
