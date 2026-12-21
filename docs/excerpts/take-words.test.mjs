import { describe, it, expect } from "vitest";
import { WORDS, findWord, wordId, sayWord, compareWord, sameWord, wordsSaid, saidText, standings, wordsToOffer, wordItem, settingOf } from "./take-words.mjs";

const learner = await import("../../packages/learner/dist/index.js");
const library = await import("../../packages/library/dist/index.js");
const line = (id, extra = {}) => ({ id, file: `${id}.json`, source: "line", role: "melody", bars: 4, bpm: 96, notes: 12, ...extra });
const at = "2026-12-21T03:40:00Z";

describe("words in the Take Player (docs/ECOSYSTEM.md, Words)", () => {
  it("has the same words as @enkerli/learner", () => {
    expect(WORDS).toEqual(learner.WORDS);
  });

  it("makes word choices learner accepts, with the setting they were said in", () => {
    const ctx = settingOf("under the sax soli", ["arr-1", "arr-1"]);
    expect(ctx).toEqual({ setting: "under the sax soli", with: ["arr-1"] });
    const cs = [sayWord(line("a"), "Quétaine", 1, ctx, at), sayWord(line("b"), "muddy", -1, {}, at),
      compareWord(line("a"), line("b"), "cheesy", ctx, at), sameWord(line("b"), line("c"), "sombre", {}, at)];
    for (const c of cs) expect(learner.checkChoice(c)).toEqual([]);
    expect(cs[0]).toMatchObject({ app: "takeplayer", word: "cheesy", amount: 1, offered: [{ id: "a", traits: { bars: 4, bpm: 96, notes: 12 } }] });
    // the same standings as learner's
    expect(standings(cs, "cheesy").map((s) => [s.id, s.score])).toEqual(learner.wordStandings(cs, "cheesy").map((s) => [s.id, s.score]));
  });

  it("says what was said of an item, in plain words", () => {
    const cs = [sayWord(line("a"), "cheesy", 1, {}, at), sayWord(line("a"), "cheesy", 1, {}, at), compareWord(line("a"), line("b"), "cheesy", {}, at),
      sayWord(line("a"), "sombre", -1, {}, at)];
    expect(wordsSaid(cs, "a").map(saidText)).toEqual(["cheesy (said 2 times), more cheesy than one other", "not sombre"]);
    expect(wordsSaid(cs, "b").map(saidText)).toEqual(["less cheesy than one other"]);
  });

  it("offers the words said most first, then the rest of the list, and keeps a new word as written", () => {
    const cs = [sayWord(line("a"), "Lo-fi wobble", 1, {}, at), sayWord(line("a"), "sombre", 1, {}, at), sayWord(line("b"), "sombre", 1, {}, at)];
    const offer = wordsToOffer(cs);
    expect(offer.slice(0, 2)).toEqual(["sombre", "lo-fi wobble"]);
    expect(offer).toContain("cheesy");
    expect(findWord("brouillé").id).toBe("muddy");
    expect(wordId("  New   Word ")).toBe("new word");
  });

  it("wraps a saying as a valid private choice-log item", () => {
    const item = wordItem(sayWord(line("a"), "cheesy", 1, {}, at), "w-12345678", "cheesy: a");
    expect(library.validateEnvelope(item).ok).toBe(true);
    expect(learner.unwrapChoiceLog(item).choices[0].word).toBe("cheesy");
  });
});
