/**
 * Words for curating material (docs/ECOSYSTEM.md, "Words"): cheesy, muddy,
 * childish, meandering, sombre, unsettled, and the words of DESCRIPTORS.md
 * (funky, glassy, smooth, spicy, surprising, inspiring, cinematic, woody,
 * rich). A musicker says a word of something they hear (it is cheesy, it
 * isn't), or compares two (this one is cheesier than that one), and each
 * saying is a choice record (choice.ts, signal "word"), so the curation the
 * Take Player does and the model the local-model work trains read one format.
 *
 * Three things this module keeps to, after Alex (2026-12-21):
 *
 *   1. NEUTRAL AND NEGATIVE WORDS ARE WORDS LIKE ANY OTHER. A word describes;
 *      it doesn't judge. "Cheesy" can be what you want less of, or what you go
 *      all in on until it's so cheesy it's good. So a word weighs nothing in a
 *      taste profile, and `lean` only says how the word is usually heard.
 *   2. A WORD BELONGS TO MATERIAL IN A SETTING. A cheesy melody can serve a
 *      cool arrangement. Every saying carries its context (what it was heard
 *      with, the setting in the musicker's words), and the standings below
 *      weigh each saying by how close its context is to the one asked about.
 *   3. A WORD'S DEFINITION GROWS FROM EXAMPLES. Beside its few words of
 *      definition, a word's meaning for this musicker is the material they
 *      said it of, most and least: `wordExamples` gives them, for the
 *      glossary and for the model.
 *
 * A word not in the list is welcome: it is kept as the musicker wrote it.
 * The French labels are first guesses, to be checked against Québec usage.
 */
import { nowIso, type AppId as App } from "@enkerli/library";
import { contextSimilarity, type Choice, type ChoiceContext, type ChoiceOption, type Dimension } from "./choice.js";

/** What a word can be said of. */
export const MATERIALS = ["line", "chords", "rhythm", "groove", "sound", "arrangement", "tuning"] as const;
export type Material = (typeof MATERIALS)[number];

export interface Word {
  /** Stable id, lower case, as stored in choices. */
  id: string;
  en: string;
  fr?: string;
  /** What it is usually said of. */
  about: Material[];
  /** How the word is usually heard, not a verdict: a setting can turn any of them around. */
  lean: "flaw" | "neutral" | "quality";
  /** A few words of what it tends to mean; the examples do the rest. */
  definition: string;
}

export const WORDS: readonly Word[] = [
  { id: "cheesy", en: "cheesy", fr: "quétaine", about: ["line", "chords", "sound", "arrangement", "groove"], lean: "flaw",
    definition: "Obvious and sentimental, a cliché played straight; it can be the fun of it." },
  { id: "muddy", en: "muddy", fr: "brouillé", about: ["chords", "sound", "arrangement", "groove"], lean: "flaw",
    definition: "Parts blur together, often low notes too close or too many at once." },
  { id: "childish", en: "childish", fr: "puéril", about: ["line", "chords", "arrangement"], lean: "flaw",
    definition: "Too simple for where it is, as in a nursery tune; simple isn't childish everywhere." },
  { id: "meandering", en: "meandering", fr: "décousu", about: ["line", "chords", "arrangement"], lean: "flaw",
    definition: "Wanders without going anywhere: no goal, no return, no shape." },
  { id: "sombre", en: "sombre", fr: "sombre", about: ["line", "chords", "sound", "arrangement", "tuning"], lean: "neutral",
    definition: "Dark and serious in mood." },
  { id: "unsettled", en: "unsettled", fr: "instable", about: ["line", "chords", "rhythm", "groove", "tuning"], lean: "neutral",
    definition: "Doesn't come to rest; tension that hasn't resolved yet." },
  { id: "funky", en: "funky", fr: "funky", about: ["line", "rhythm", "groove"], lean: "quality",
    definition: "Syncopated and tight, with space between the hits." },
  { id: "glassy", en: "glassy", fr: "cristallin", about: ["sound"], lean: "neutral",
    definition: "Bright, clear and a little cold, like struck glass." },
  { id: "smooth", en: "smooth", fr: "fluide", about: ["line", "chords", "arrangement"], lean: "neutral",
    definition: "Moves by small steps, nothing jars." },
  { id: "spicy", en: "spicy", fr: "relevé", about: ["chords", "line"], lean: "quality",
    definition: "Added tension: extensions, alterations, unexpected colours." },
  { id: "surprising", en: "surprising", fr: "surprenant", about: ["line", "chords", "rhythm", "arrangement"], lean: "neutral",
    definition: "Goes where you didn't expect." },
  { id: "inspiring", en: "inspiring", fr: "inspirant", about: ["line", "groove", "chords", "sound"], lean: "quality",
    definition: "Makes you want to play along or answer." },
  { id: "cinematic", en: "cinematic", fr: "cinématographique", about: ["arrangement", "chords", "sound"], lean: "neutral",
    definition: "Wide, slow and dramatic, as under a film." },
  { id: "woody", en: "woody", fr: "boisé", about: ["sound"], lean: "neutral",
    definition: "Warm and hollow, like a wooden body or room." },
  { id: "rich", en: "rich", fr: "riche", about: ["chords", "sound", "tuning", "arrangement"], lean: "quality",
    definition: "Many things sounding at once, and they blend." },
];

const fold = (s: string): string => s.trim().toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");

/** A word from the list by its id, English or French label, case and accents aside; null when it isn't there. */
export function findWord(text: string): Word | null {
  const f = fold(text);
  return WORDS.find((w) => fold(w.id) === f || fold(w.en) === f || (w.fr !== undefined && fold(w.fr) === f)) ?? null;
}

/** The id to store: the list's id for a word it knows, else the musicker's own word, tidied. */
export function wordId(text: string): string {
  return findWord(text)?.id ?? text.trim().toLowerCase().replace(/\s+/g, " ");
}

/** The dimension a word choice is filed under, from what the material is. */
export function dimensionOf(material: Material | string): Dimension {
  return material === "chords" ? "progression" : material === "rhythm" || material === "groove" ? "rhythm"
    : material === "sound" ? "sound" : material === "arrangement" ? "voicing" : "line";
}

export interface SayOptions {
  app: App;
  word: string;
  /** What the material is (decides the dimension); "line" when left out. */
  material?: Material | string;
  context?: ChoiceContext;
  at?: string;
}

/** "It is cheesy" (amount 1), "it isn't" (−1), or a degree between. */
export function sayWord(item: ChoiceOption, amount: number, o: SayOptions): Choice {
  return {
    at: o.at ?? nowIso(), app: o.app, dimension: dimensionOf(o.material ?? "line"), context: o.context ?? {},
    offered: [item], kept: item.id, signal: "word", word: wordId(o.word), amount: Math.max(-1, Math.min(1, amount)),
  };
}

/** "This one is cheesier than that one." */
export function compareWord(more: ChoiceOption, less: ChoiceOption, o: SayOptions): Choice {
  return {
    at: o.at ?? nowIso(), app: o.app, dimension: dimensionOf(o.material ?? "line"), context: o.context ?? {},
    offered: [more, less], kept: more.id, signal: "word", word: wordId(o.word),
  };
}

/** "About as cheesy as each other." */
export function sameWord(a: ChoiceOption, b: ChoiceOption, o: SayOptions): Choice {
  return {
    at: o.at ?? nowIso(), app: o.app, dimension: dimensionOf(o.material ?? "line"), context: o.context ?? {},
    offered: [a, b], kept: null, signal: "word", word: wordId(o.word), amount: 0,
  };
}

/** How much of a word one item has, from everything said: said of it, and compared. */
export interface WordStanding {
  id: string;
  /** Up for "it is" and for winning a comparison, down for "it isn't" and for losing one; weighted by context. */
  score: number;
  /** How many sayings it is in. */
  said: number;
}

/**
 * Each item's standing for a word, most so first. With `here`, each saying
 * counts as much as its context is close to it (choice.ts contextSimilarity),
 * so "cheesy on its own" and "cheesy under the sax soli" stay apart.
 */
export function wordStandings(choices: readonly Choice[], word: string, here?: ChoiceContext): WordStanding[] {
  const id = wordId(word);
  const out = new Map<string, WordStanding>();
  const bump = (item: string, w: number) => {
    const s = out.get(item) ?? { id: item, score: 0, said: 0 };
    s.score += w; s.said += 1; out.set(item, s);
  };
  for (const c of choices) {
    if (c.signal !== "word" || c.word !== id) continue;
    const near = here ? contextSimilarity(c.context, here) : 1;
    if (c.offered.length === 1) bump(c.offered[0]!.id, near * (c.amount ?? 1));
    else if (c.offered.length === 2 && c.kept) {
      const other = c.offered.find((x) => x.id !== c.kept)!;
      bump(c.kept, near * 0.5); bump(other.id, -near * 0.5);
    } else if (c.offered.length === 2) for (const x of c.offered) bump(x.id, 0);
  }
  return [...out.values()].sort((a, b) => b.score - a.score || b.said - a.said);
}

/** A word's meaning for this musicker, as examples: the items most and least so (ids), up to `n` each. */
export function wordExamples(choices: readonly Choice[], word: string, n = 3, here?: ChoiceContext): { most: string[]; least: string[] } {
  const st = wordStandings(choices, word, here);
  return {
    most: st.filter((s) => s.score > 0).slice(0, n).map((s) => s.id),
    least: st.filter((s) => s.score < 0).reverse().slice(0, n).map((s) => s.id),
  };
}

/** What was said of one item, word by word: is or isn't (sum of amounts), and comparisons won and lost. */
export function wordsOf(choices: readonly Choice[], item: string): Array<{ word: string; is: number; more: number; less: number; same: number }> {
  const out = new Map<string, { word: string; is: number; more: number; less: number; same: number }>();
  const get = (w: string) => { const e = out.get(w) ?? { word: w, is: 0, more: 0, less: 0, same: 0 }; out.set(w, e); return e; };
  for (const c of choices) {
    if (c.signal !== "word" || !c.word || !c.offered.some((o) => o.id === item)) continue;
    const e = get(c.word);
    if (c.offered.length === 1) e.is += c.amount ?? 1;
    else if (c.kept === item) e.more += 1;
    else if (c.kept) e.less += 1;
    else e.same += 1;
  }
  return [...out.values()];
}
