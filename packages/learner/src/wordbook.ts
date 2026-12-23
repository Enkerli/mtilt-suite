/**
 * The word book (docs/VOCABULARY.md, "A word's range, shown"): for each word,
 * what a musicker's answers say of it. Not a dictionary: a word's meaning here
 * is its range for this musicker, and that comes from what they said.
 *
 * - Range: the items said to be not at all, a bit, very and all in so, and the
 *   ones where "so much it's good".
 * - Where it was said: the settings, and what it was said of (lines, grooves…).
 * - Relatives: words that order the same items alike, found from the answers
 *   (Spearman's rank correlation over items both were said of), so
 *   near-synonyms and opposites are found, never declared.
 *
 * Pure: the apps keep the choices; this reads them.
 */
import type { Choice } from "./choice.js";
import { WORDS, findWord, wordStandings, type Word } from "./words.js";

export interface BookEntry {
  id: string;
  en: string;
  fr?: string;
  definition?: string;
  lean?: Word["lean"];
  /** Not in the list: the musicker's own word, kept as written. */
  own: boolean;
  /** Sayings, comparisons and "works here?" answers with this word. */
  answers: number;
  /** Answers by what they were said of ("line", "rhythm"…). */
  of: Record<string, number>;
  /** Item ids at each place along the word, from amounts said; and those where it was so much it was good. */
  range: { notAtAll: string[]; aBit: string[]; very: string[]; allIn: string[]; soGood: string[] };
  /** "This much works here?": no, yes, so much it's good. */
  works: { no: number; yes: number; great: number };
  /** The settings it was said in, most first. */
  settings: Array<{ setting: string; n: number }>;
  /** Words that order the same items alike (r near 1) or the other way (near -1). */
  relatives: Array<{ id: string; r: number; shared: number }>;
}

const rank = (xs: number[]): number[] => {
  const order = xs.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
  const r = new Array<number>(xs.length);
  for (let i = 0; i < order.length;) {
    let j = i;
    while (j + 1 < order.length && order[j + 1]![0] === order[i]![0]) j++;
    for (let k = i; k <= j; k++) r[order[k]![1]] = (i + j) / 2;
    i = j + 1;
  }
  return r;
};

/** Spearman's rank correlation; 0 when either side doesn't vary. */
export function spearman(a: number[], b: number[]): number {
  const ra = rank(a), rb = rank(b), n = a.length;
  const ma = ra.reduce((s, x) => s + x, 0) / n, mb = rb.reduce((s, x) => s + x, 0) / n;
  let c = 0, va = 0, vb = 0;
  for (let i = 0; i < n; i++) { c += (ra[i]! - ma) * (rb[i]! - mb); va += (ra[i]! - ma) ** 2; vb += (rb[i]! - mb) ** 2; }
  return va > 0 && vb > 0 ? c / Math.sqrt(va * vb) : 0;
}

/**
 * Words that order the same items as `word` does, alike or the other way:
 * at least `minShared` items said of with both, and |r| at least `at`.
 */
export function wordRelatives(choices: readonly Choice[], word: string, o: { minShared?: number; at?: number } = {}): BookEntry["relatives"] {
  const minShared = o.minShared ?? 3, at = o.at ?? 0.5;
  const id = findWord(word)?.id ?? word.trim().toLowerCase();
  const mine = new Map(wordStandings(choices, id).map((s) => [s.id, s.score] as const));
  const others = new Set(choices.filter((c) => c.signal === "word" && c.word && c.word !== id).map((c) => c.word!));
  const out: BookEntry["relatives"] = [];
  for (const w of others) {
    const theirs = wordStandings(choices, w).filter((s) => mine.has(s.id));
    if (theirs.length < minShared) continue;
    const r = spearman(theirs.map((s) => mine.get(s.id)!), theirs.map((s) => s.score));
    if (Math.abs(r) >= at) out.push({ id: w, r: Math.round(r * 100) / 100, shared: theirs.length });
  }
  return out.sort((a, b) => Math.abs(b.r) - Math.abs(a.r) || b.shared - a.shared);
}

/** One word's page, from the choices. */
export function bookEntry(choices: readonly Choice[], word: string): BookEntry {
  const known = findWord(word);
  const id = known?.id ?? word.trim().toLowerCase().replace(/\s+/g, " ");
  const mine = choices.filter((c) => c.word === id && (c.signal === "word" || c.signal === "like" || c.signal === "cut"));
  const of: Record<string, number> = {};
  const settings = new Map<string, number>();
  const range: BookEntry["range"] = { notAtAll: [], aBit: [], very: [], allIn: [], soGood: [] };
  const works = { no: 0, yes: 0, great: 0 };
  const add = (xs: string[], x: string) => { if (!xs.includes(x)) xs.push(x); };
  for (const c of mine) {
    of[c.dimension] = (of[c.dimension] ?? 0) + 1;
    const s = (c.context as { setting?: string }).setting;
    if (s) settings.set(s, (settings.get(s) ?? 0) + 1);
    const item = c.offered[0]?.id;
    if (c.signal === "word" && c.offered.length === 1 && typeof c.amount === "number" && item) {
      const a = c.amount;
      add(a <= -0.5 ? range.notAtAll : a < 0.5 ? range.aBit : a < 0.95 ? range.very : range.allIn, item);
    } else if (c.signal !== "word" && item) {
      const w = (c.offered[0]?.traits as { works?: number } | undefined)?.works;
      if (c.signal === "cut") works.no++;
      else if (w === 2) { works.great++; add(range.soGood, item); }
      else works.yes++;
    }
  }
  return {
    id, en: known?.en ?? id, ...(known?.fr ? { fr: known.fr } : {}), ...(known ? { definition: known.definition, lean: known.lean } : {}), own: !known,
    answers: mine.length, of, range, works,
    settings: [...settings].map(([setting, n]) => ({ setting, n })).sort((a, b) => b.n - a.n),
    relatives: wordRelatives(choices, id),
  };
}

/** The whole book: words with answers first (most answered first), then the rest of the list, alphabetically. */
export function wordBook(choices: readonly Choice[]): BookEntry[] {
  const said = new Map<string, number>();
  for (const c of choices) if (c.word && (c.signal === "word" || c.signal === "like" || c.signal === "cut")) said.set(c.word, (said.get(c.word) ?? 0) + 1);
  const ids = [...[...said].sort((a, b) => b[1] - a[1]).map(([w]) => w), ...WORDS.map((w) => w.id).filter((w) => !said.has(w)).sort()];
  return ids.map((w) => bookEntry(choices, w));
}
