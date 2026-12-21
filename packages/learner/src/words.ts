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
  // The word book (docs/VOCABULARY.md, 2026-12-21): words from timbre studies, groove studies, music theory's
  // metaphors of motion, felt emotions (GEMS), tastes and textures. Definitions are starting points; a word's
  // range for a musicker comes from their answers. French in Québec usage, to be checked.
  { id: "bright", en: "bright", fr: "brillant", about: ["sound", "line", "chords", "groove"], lean: "neutral",
    definition: "Energy up high: high notes, upper partials, hats and cymbals." },
  { id: "dark", en: "dark", fr: "obscur", about: ["sound", "line", "chords", "groove"], lean: "neutral",
    definition: "Energy down low, little up top; not the same as sad." },
  { id: "warm", en: "warm", fr: "chaud", about: ["sound", "chords", "arrangement"], lean: "quality",
    definition: "Full in the low middle and soft on top." },
  { id: "harsh", en: "harsh", fr: "âpre", about: ["sound", "chords", "line"], lean: "flaw",
    definition: "Rough and sharp at once; can grate, or bite on purpose." },
  { id: "rough", en: "rough", fr: "rugueux", about: ["sound", "line", "groove", "chords"], lean: "neutral",
    definition: "Uneven grain: leaps, clashes, loose timing, noise." },
  { id: "thick", en: "thick", fr: "épais", about: ["sound", "chords", "arrangement"], lean: "neutral",
    definition: "Dense and full, many things close together." },
  { id: "thin", en: "thin", fr: "mince", about: ["sound", "chords", "arrangement"], lean: "neutral",
    definition: "Little body; few things, or only high ones." },
  { id: "hollow", en: "hollow", fr: "creux", about: ["sound", "chords"], lean: "neutral",
    definition: "Something missing in the middle, as in open fifths or a clarinet's low notes." },
  { id: "grainy", en: "grainy", fr: "granuleux", about: ["sound"], lean: "neutral",
    definition: "Made of small rough bits, like gravel or a scratchy bow." },
  { id: "round", en: "round", fr: "rond", about: ["sound", "line"], lean: "quality",
    definition: "Soft edges and a full middle, nothing sticking out." },
  { id: "sparkling", en: "sparkling", fr: "scintillant", about: ["sound", "line", "groove"], lean: "quality",
    definition: "Many small bright points, quick and light." },
  { id: "heavy", en: "heavy", fr: "lourd", about: ["groove", "sound", "line", "arrangement"], lean: "neutral",
    definition: "Weight on the low and strong beats; it lands." },
  { id: "light", en: "light", fr: "léger", about: ["groove", "sound", "line", "arrangement"], lean: "neutral",
    definition: "Little weight; it floats over the beat." },
  { id: "laid back", en: "laid back", fr: "détendu", about: ["groove", "rhythm", "line"], lean: "neutral",
    definition: "Sits a little behind the beat, unhurried." },
  { id: "pushing", en: "pushing", fr: "pressé", about: ["groove", "rhythm", "line"], lean: "neutral",
    definition: "Sits a little ahead of the beat, leaning forward." },
  { id: "driving", en: "driving", fr: "entraînant", about: ["groove", "rhythm", "line"], lean: "quality",
    definition: "Steady and insistent; it carries you along." },
  { id: "stiff", en: "stiff", fr: "raide", about: ["groove", "rhythm"], lean: "flaw",
    definition: "Too even in time and loudness, as if typed in." },
  { id: "loose", en: "loose", fr: "lâche", about: ["groove", "rhythm"], lean: "neutral",
    definition: "Timing spread out; relaxed, or sloppy, depending." },
  { id: "in the pocket", en: "in the pocket", fr: "bien calé", about: ["groove", "rhythm"], lean: "quality",
    definition: "Exactly where the groove wants it; makes you move." },
  { id: "busy", en: "busy", fr: "chargé", about: ["groove", "rhythm", "line", "arrangement"], lean: "neutral",
    definition: "Many events, little space." },
  { id: "sparse", en: "sparse", fr: "dépouillé", about: ["groove", "rhythm", "line", "arrangement"], lean: "neutral",
    definition: "Few events, much space." },
  { id: "fresh", en: "fresh", fr: "frais", about: ["groove", "line", "chords", "sound"], lean: "quality",
    definition: "Lively and new to the ear; the opposite of worn." },
  { id: "restless", en: "restless", fr: "agité", about: ["line", "chords", "rhythm", "groove"], lean: "neutral",
    definition: "Keeps moving, never settles for long." },
  { id: "settled", en: "settled", fr: "posé", about: ["line", "chords", "rhythm", "groove"], lean: "neutral",
    definition: "At rest, on stable notes and strong beats." },
  { id: "floating", en: "floating", fr: "flottant", about: ["line", "chords", "sound", "arrangement"], lean: "neutral",
    definition: "Little pull toward any rest; hangs in the air." },
  { id: "soaring", en: "soaring", fr: "planant", about: ["line", "arrangement"], lean: "quality",
    definition: "Rises and holds up there." },
  { id: "circling", en: "circling", fr: "qui tourne en rond", about: ["line", "chords"], lean: "neutral",
    definition: "Keeps coming back to the same few notes or chords." },
  { id: "tense", en: "tense", fr: "tendu", about: ["line", "chords", "rhythm", "groove", "sound"], lean: "neutral",
    definition: "Pulls toward a release that hasn't come." },
  { id: "nostalgic", en: "nostalgic", fr: "nostalgique", about: ["line", "chords", "sound", "arrangement"], lean: "neutral",
    definition: "Brings back a time or a place, often with longing." },
  { id: "tender", en: "tender", fr: "tendre", about: ["line", "chords", "sound"], lean: "neutral",
    definition: "Gentle and close." },
  { id: "peaceful", en: "peaceful", fr: "paisible", about: ["line", "chords", "sound", "groove"], lean: "neutral",
    definition: "Calm, nothing asks for attention." },
  { id: "joyful", en: "joyful", fr: "joyeux", about: ["line", "chords", "groove", "arrangement"], lean: "neutral",
    definition: "Bright and active; makes you want to move." },
  { id: "powerful", en: "powerful", fr: "puissant", about: ["groove", "sound", "chords", "arrangement"], lean: "neutral",
    definition: "Strong and full; it carries weight." },
  { id: "sad", en: "sad", fr: "triste", about: ["line", "chords", "sound"], lean: "neutral",
    definition: "Low in energy and dark in colour, felt as sorrow." },
  { id: "wondrous", en: "wondrous", fr: "merveilleux", about: ["chords", "sound", "arrangement"], lean: "neutral",
    definition: "Strange and beautiful at once; you stop to listen." },
  { id: "sweet", en: "sweet", fr: "sucré", about: ["line", "chords", "sound", "groove"], lean: "neutral",
    definition: "High, smooth and consonant, as studies of sound and taste find." },
  { id: "sour", en: "sour", fr: "acide", about: ["line", "chords", "sound", "groove"], lean: "neutral",
    definition: "High, sharp and a little dissonant." },
  { id: "bitter", en: "bitter", fr: "amer", about: ["line", "chords", "sound", "groove"], lean: "neutral",
    definition: "Low, dark and rough." },
  { id: "salty", en: "salty", fr: "salé", about: ["line", "groove", "sound"], lean: "neutral",
    definition: "Crisp and detached." },
  { id: "umami", en: "umami", fr: "umami", about: ["line", "chords", "sound", "groove"], lean: "neutral",
    definition: "Savoury, full and round: a guess, as few studies have tried it." },
  { id: "crunchy", en: "crunchy", fr: "croquant", about: ["groove", "sound", "line", "chords"], lean: "neutral",
    definition: "Sharp, short attacks that break." },
  { id: "creamy", en: "creamy", fr: "onctueux", about: ["sound", "line", "chords"], lean: "neutral",
    definition: "Smooth and full, legato, no edges." },
  { id: "sticky", en: "sticky", fr: "collant", about: ["line", "groove"], lean: "neutral",
    definition: "Holds on and keeps coming back." },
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
