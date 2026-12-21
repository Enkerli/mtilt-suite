import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readScoreModel, playScoreLines } from "./scoremodel.js";
import { readLineInModel, fitWord, wordScore, wordAmount, heldBackAgreement, explainWord, pickAlong, wordStandings, type WordItem } from "./wordmodel.js";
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
    expect(r.vec).toHaveLength(2 * m.hidden + 4 + 6);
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

  it("measures leaving and coming back, and lets a hint about it weigh more", () => {
    const dim = items[0]!.reading.vec.length;
    const ret = (x: WordItem, i: number) => x.reading.vec[dim - 6 + i]!;
    // A line that keeps to one note comes back all the time; a line that only climbs never does.
    const flat = Array.from({ length: 16 }, (_, k) => ({ on: k * 12, dur: 12, pitch: 72 + (k % 2) * 2, root: 0, mask: 0b10010001 }));
    const climb = Array.from({ length: 16 }, (_, k) => ({ on: k * 12, dur: 12, pitch: 60 + k * 2, root: 0, mask: 0b10010001 }));
    const a = { id: "flat", reading: readLineInModel(m, flat, set), line: flat };
    const b = { id: "climb", reading: readLineInModel(m, climb, set), line: climb };
    expect(ret(b, 3)).toBeGreaterThan(ret(a, 3)); // ends away from the first note
    expect(ret(b, 4)).toBeLessThan(ret(a, 4));    // fewer notes of the first half come back
    expect(ret(b, 5)).toBeGreaterThan(ret(a, 5)); // drifts
    // With the hint, a word answered by how far lines end from their first note leans on the return measures.
    const ends = (x: WordItem) => ret(x, 3);
    const choices: Choice[] = [];
    for (let k = 0; k + 1 < 20; k += 2) {
      const [p, q] = [items[k]!, items[k + 1]!];
      choices.push(ends(p) > ends(q) ? compareWord({ id: p.id }, { id: q.id }, { app: "gloriarp", word: "meandering" }) : compareWord({ id: q.id }, { id: p.id }, { app: "gloriarp", word: "meandering" }));
    }
    const plain = fitWord("meandering", choices, items)!;
    const hinted = fitWord("meandering", choices, items, { hints: ["returns"] })!;
    const share = (f: typeof plain) => { const tail = f.w.slice(-6).reduce((s, x) => s + x * x, 0); return tail / f.w.reduce((s, x) => s + x * x, 0); };
    expect(share(hinted)).toBeGreaterThan(share(plain));
  });
});

describe("standings for a word from answers alone", () => {
  it("ranks items by amounts said and comparisons won, with no model", () => {
    const o = { app: "gloriarp", word: "cheesy" };
    const choices: Choice[] = [
      sayWord({ id: "a" }, 1, o), sayWord({ id: "b" }, -1, o),
      compareWord({ id: "c" }, { id: "b" }, o), compareWord({ id: "a" }, { id: "c" }, o),
    ];
    const st = new Map(wordStandings(choices, "cheesy").map((x) => [x.id, x.score]));
    expect(st.get("a")!).toBeGreaterThan(st.get("c")!);
    expect(st.get("c")!).toBeGreaterThan(st.get("b")!);
    expect(wordStandings(choices, "muddy")).toEqual([]);
  });
});
