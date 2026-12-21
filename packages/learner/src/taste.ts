/**
 * Taste as a playground (docs/VOCABULARY.md): the five basic tastes and three
 * textures, each with a starting place on the shared axes (axes.ts), so a line
 * or a groove can be steered "sweeter" or "crunchier" before anything has been
 * said of it. The starting places come from studies of how people match sounds
 * with tastes, and are a guess to be overruled: the musicker's answers take
 * over as they come, as they do for any word carried between dimensions.
 *
 * What the studies found, in short:
 * - sweet: high, consonant, smooth, soft (Crisinel and Spence, 2010; Knöferle and Spence, 2012);
 * - sour: high, fast, dissonant, sharp (same; Mesz, Trevisan and Sigman, 2011);
 * - bitter: low, rough, darker timbres such as brass (same);
 * - salty: crisp, staccato, detached (Mesz, Trevisan and Sigman, 2011; Wang, 2017, on "sonic seasoning");
 * - umami: little studied; low, full and round is the common guess;
 * - crunchy: sharp, high attacks (Zampini and Spence, 2004, on the sound of crisps);
 * - creamy and sticky: smooth and legato, staying put (Wang, 2017).
 */
import type { Axes } from "./axes.js";

export interface Taste {
  id: string;
  /** The word in Québec French, for the word book. */
  fr: string;
  kind: "taste" | "texture";
  /** The starting place on the axes: how the word goes with each, -1 to 1. */
  prior: Axes;
}

const at = (bright: number, rough: number, heavy: number, tense: number, onward: number): Axes => ({ bright, rough, heavy, tense, onward });

export const TASTES: readonly Taste[] = [
  { id: "sweet", fr: "sucré", kind: "taste", prior: at(0.6, -0.6, -0.3, -0.4, 0) },
  { id: "sour", fr: "acide", kind: "taste", prior: at(0.5, 0.4, -0.2, 0.5, 0.2) },
  { id: "bitter", fr: "amer", kind: "taste", prior: at(-0.6, 0.4, 0.5, 0.3, 0) },
  { id: "salty", fr: "salé", kind: "taste", prior: at(0.2, 0.4, 0, 0.2, 0) },
  { id: "umami", fr: "umami", kind: "taste", prior: at(-0.3, -0.3, 0.5, -0.3, 0) },
  { id: "crunchy", fr: "croquant", kind: "texture", prior: at(0.3, 0.6, 0, 0.2, 0.2) },
  { id: "creamy", fr: "onctueux", kind: "texture", prior: at(0, -0.7, 0.3, -0.4, -0.2) },
  { id: "sticky", fr: "collant", kind: "texture", prior: at(0, -0.3, 0.3, 0, -0.5) },
];

/** The taste or texture a word names, in English or French, or null. */
export function tasteOf(word: string): Taste | null {
  const w = word.trim().toLowerCase();
  return TASTES.find((t) => t.id === w || t.fr === w) ?? null;
}
