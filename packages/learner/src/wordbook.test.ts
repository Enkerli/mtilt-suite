import { describe, expect, it } from "vitest";
import { bookEntry, spearman, wordBook, wordRelatives } from "./wordbook.js";
import { compareWord, sayWord, findWord, WORDS } from "./words.js";
import type { Choice } from "./choice.js";

const o = (word: string, setting?: string) => ({ app: "gloriarp" as const, word, ...(setting ? { context: { setting } } : {}) });

describe("the word book", () => {
  it("has the new words in English and Québec French, each found by either", () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(50);
    expect(findWord("chaud")!.id).toBe("warm");
    expect(findWord("bien calé")!.id).toBe("in the pocket");
    expect(findWord("Sucré")!.id).toBe("sweet");
  });

  it("shows a word's range, where it was said and how much works", () => {
    const cs: Choice[] = [
      sayWord({ id: "a" }, -1, o("cheesy", "on its own")), sayWord({ id: "b" }, 0.33, o("cheesy", "on its own")),
      sayWord({ id: "c" }, 0.67, o("quétaine", "under the sax soli")), sayWord({ id: "d" }, 1, o("cheesy")),
      { at: "", app: "gloriarp", dimension: "line", context: {}, offered: [{ id: "d", traits: { works: 2 } }], kept: "d", signal: "like", word: "cheesy" },
      { at: "", app: "gloriarp", dimension: "line", context: {}, offered: [{ id: "a", traits: { works: 0 } }], kept: null, signal: "cut", word: "cheesy" },
    ];
    const e = bookEntry(cs, "Quétaine");
    expect(e).toMatchObject({ id: "cheesy", fr: "quétaine", own: false, answers: 6, of: { line: 6 } });
    expect(e.range).toEqual({ notAtAll: ["a"], aBit: ["b"], very: ["c"], allIn: ["d"], soGood: ["d"] });
    expect(e.works).toEqual({ no: 1, yes: 0, great: 1 });
    expect(e.settings).toEqual([{ setting: "on its own", n: 2 }, { setting: "under the sax soli", n: 1 }]);
    expect(bookEntry(cs, "glorpy")).toMatchObject({ own: true, answers: 0 });
  });

  it("finds relatives from how words order the same items", () => {
    const ids = ["a", "b", "c", "d", "e"];
    const cs: Choice[] = [];
    ids.forEach((id, i) => {
      cs.push(sayWord({ id }, -1 + i * 0.5, o("cheesy")));
      cs.push(sayWord({ id }, -1 + i * 0.45, o("childish")));
      cs.push(sayWord({ id }, 1 - i * 0.5, o("sombre")));
    });
    cs.push(compareWord({ id: "z" }, { id: "y" }, o("muddy")));
    const rel = wordRelatives(cs, "cheesy");
    expect(rel.map((r) => [r.id, r.r])).toEqual([["childish", 1], ["sombre", -1]]);
    expect(spearman([1, 2, 3], [1, 1, 1])).toBe(0);
    const book = wordBook(cs);
    expect(book.slice(0, 4).map((e) => e.id).sort()).toEqual(["cheesy", "childish", "muddy", "sombre"]);
    expect(book.length).toBe(WORDS.length);
  });
});
