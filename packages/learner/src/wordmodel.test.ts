import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readScoreModel, playScoreLines } from "./scoremodel.js";
import { readLineInModel, fitWord, wordScore, wordAmount, heldBackAgreement, explainWord, pickAlong, type WordItem } from "./wordmodel.js";
import { compareWord, sayWord } from "./words.js";
import type { Choice } from "./choice.js";

// The tiny fixture model proves the plumbing, never the music: the "listener"
// below is a rule written for the test, which a real word never is.
const m = readScoreModel(JSON.parse(readFileSync(join(__dirname, "fixtures/score-lines-tiny.json"), "utf8")));
const set = { num: 4, part: "melody" as const, key: 0, density: 1, span: 1, bars: 4 };
const play = (seed: number) => playScoreLines(m, { progression: "C | Am | F | G7", bars: 4, rounds: 1, seed, temperature: 1.1 });

describe("a word on what the line model learned", () => {
  const items: Array<WordItem & { line: any[] }> = Array.from({ length: 30 }, (_, k) => {
    const r = play(k + 1);
    return { id: `seed ${k + 1}`, line: r.line, reading: readLineInModel(m, r.line, set) };
  });
  const height = (x: { line: any[] }) => x.line.reduce((a, n) => a + n.pitch, 0) / x.line.length;

  it("reads a line exactly as the model played it", () => {
    const r = playScoreLines(m, { progression: "C | Am | F | G7", bars: 2, rounds: 3, seed: 5, read: true });
    const again = readLineInModel(m, r.line, { ...set, bars: 2 });
    expect(again.vec).toHaveLength(r.reading!.vec.length);
    again.vec.forEach((v, i) => expect(v).toBeCloseTo(r.reading!.vec[i]!, 9));
  });

  it("reads a line into the model's terms, and finds its own lines less surprising than scrambled ones", () => {
    const r = items[0]!.reading;
    expect(r.vec).toHaveLength(2 * m.hidden + 4);
    expect(r.vec.every(Number.isFinite)).toBe(true);
    const own = items.reduce((a, x) => a + x.reading.bits, 0) / items.length;
    const scrambled = items.map((x) => readLineInModel(m, x.line.map((n, i) => ({ ...n, pitch: n.pitch + ((i * 7) % 11) - 5 })), set).bits);
    expect(own).toBeLessThan(scrambled.reduce((a, b) => a + b, 0) / scrambled.length);
  });

  it("learns a word from comparisons and amounts, and predicts answers it didn't see", () => {
    const opt = (x: WordItem) => ({ id: x.id });
    const choices: Choice[] = [];
    for (let k = 0; k + 1 < 24; k += 2) {
      const a = items[k]!, b = items[k + 1]!;
      choices.push(height(a) > height(b) ? compareWord(opt(a), opt(b), { app: "gloriarp", word: "cheesy" }) : compareWord(opt(b), opt(a), { app: "gloriarp", word: "cheesy" }));
    }
    const sorted = [...items].sort((a, b) => height(a) - height(b));
    choices.push(sayWord(opt(sorted[0]!), -1, { app: "gloriarp", word: "cheesy" }), sayWord(opt(sorted[29]!), 1, { app: "gloriarp", word: "cheesy" }));
    const f = fitWord("Cheesy", choices, items)!;
    expect(f.word).toBe("cheesy");
    expect(f.answers).toBe(14);
    const held = heldBackAgreement("cheesy", choices, items);
    expect(held.of).toBeGreaterThan(10);
    expect(held.right / held.of).toBeGreaterThan(0.6);
    expect(wordScore(f, sorted[29]!.reading)).toBeGreaterThan(wordScore(f, sorted[0]!.reading));
    expect(wordAmount(f, sorted[29]!.reading)!).toBeGreaterThan(wordAmount(f, sorted[0]!.reading)!);
    // All in picks the most, less the least, of the candidates.
    expect(pickAlong(f, items, 1).score).toBe(f.top);
    expect(pickAlong(f, items, 0).score).toBe(f.bottom);
    expect(explainWord(f, items).length).toBeGreaterThanOrEqual(0);
  });

  it("needs two answers before it says anything, and keeps contexts apart", () => {
    const one = [compareWord({ id: items[0]!.id }, { id: items[1]!.id }, { app: "gloriarp", word: "cheesy" })];
    expect(fitWord("cheesy", one, items)).toBeNull();
    const elsewhere = [0, 2, 4].map((k) => compareWord({ id: items[k]!.id }, { id: items[k + 1]!.id }, { app: "gloriarp", word: "cheesy", context: { idea: "sax soli" } }));
    expect(fitWord("cheesy", elsewhere, items, { here: { idea: "ballad" } })).toBeNull();
    expect(fitWord("cheesy", elsewhere, items, { here: { idea: "sax soli" } })).not.toBeNull();
  });
});
