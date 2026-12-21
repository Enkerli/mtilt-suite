/**
 * Words in the Take Player (docs/ECOSYSTEM.md, "Words"): say a word of what you hear ("cheesy", "muddy",
 * "sombre"…), or that it isn't so, or that one take or line is more so than another, in a setting you
 * name ("on its own", "under the sax soli"). Each saying is a choice record of signal "word", the shape
 * @enkerli/learner's choice.ts and words.ts define, so the local model reads what curation said without a
 * second format. Neutral and negative words are words like any other: a word describes, it doesn't judge.
 *
 * This is the Take Player's own copy, as its other modules are (it runs as plain modules on the site):
 * WORDS must equal @enkerli/learner's, which take-words.test.mjs checks, and the records it makes must
 * pass learner's checkChoice. Pure: the page keeps the log (this browser, and in the plugin the suite
 * library, one choice-log item per saying).
 */

/** The same list as @enkerli/learner words.ts (checked by the test). French labels are first guesses. */
export const WORDS = [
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

const fold = (s) => String(s ?? "").trim().toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");

/** A listed word by id, English or French label; null when it isn't listed. */
export function findWord(text) {
  const f = fold(text);
  return WORDS.find((w) => fold(w.id) === f || fold(w.en) === f || (w.fr && fold(w.fr) === f)) || null;
}

/** The id to store: the list's id, or the musicker's own word, tidied. */
export function wordId(text) {
  return findWord(text)?.id ?? String(text ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

/** The choice dimension for what a row is: a line, a groove (rhythm), or a take (its sound and playing: "line"). */
export function dimensionOfRow(t) {
  return t?.source === "line" && t.role === "bass" ? "line" : t?.drums ? "rhythm" : "line";
}

/** What a row is, as a choice option: its library id (or file), and a few numbers to compare by. */
export function optionOf(t) {
  const traits = {};
  if (t?.bars) traits.bars = t.bars;
  if (t?.bpm) traits.bpm = t.bpm;
  if (t?.notes) traits.notes = t.notes;
  return { id: t?.id || t?.file || "", ...(Object.keys(traits).length ? { traits } : {}) };
}

/** The setting a saying was made in: the musicker's words, and what else it was heard with (library ids). */
export function settingOf(setting, withIds = []) {
  const ctx = {};
  if (String(setting ?? "").trim()) ctx.setting = String(setting).trim();
  if (withIds.length) ctx.with = [...new Set(withIds)];
  return ctx;
}

/** "It is cheesy" (1) or "it isn't" (−1). */
export function sayWord(t, word, amount, context = {}, at = new Date().toISOString()) {
  return { at, app: "takeplayer", dimension: dimensionOfRow(t), context, offered: [optionOf(t)], kept: optionOf(t).id,
    signal: "word", word: wordId(word), amount: Math.max(-1, Math.min(1, amount)) };
}

/** "This one is cheesier than that one." */
export function compareWord(more, less, word, context = {}, at = new Date().toISOString()) {
  return { at, app: "takeplayer", dimension: dimensionOfRow(more), context, offered: [optionOf(more), optionOf(less)],
    kept: optionOf(more).id, signal: "word", word: wordId(word) };
}

/** "About as cheesy as each other." */
export function sameWord(a, b, word, context = {}, at = new Date().toISOString()) {
  return { at, app: "takeplayer", dimension: dimensionOfRow(a), context, offered: [optionOf(a), optionOf(b)],
    kept: null, signal: "word", word: wordId(word), amount: 0 };
}

/** What was said of one item, word by word, in plain words: "cheesy (said twice), cheesier than 1, less than 1". */
export function wordsSaid(choices, id) {
  const out = new Map();
  for (const c of choices || []) {
    if (c.signal !== "word" || !c.word || !c.offered.some((o) => o.id === id)) continue;
    const e = out.get(c.word) || { word: c.word, is: 0, isnt: 0, more: 0, less: 0, same: 0 };
    if (c.offered.length === 1) { if ((c.amount ?? 1) >= 0) e.is++; else e.isnt++; }
    else if (c.kept === id) e.more++;
    else if (c.kept) e.less++;
    else e.same++;
    out.set(c.word, e);
  }
  return [...out.values()];
}

/** One word's sayings for an item, as a short phrase. */
export function saidText(e) {
  const n = (k, one, many) => (k === 1 ? one : `${many.replace("#", k)}`);
  const bits = [];
  if (e.is) bits.push(n(e.is, e.word, `${e.word} (said # times)`));
  if (e.isnt) bits.push(n(e.isnt, `not ${e.word}`, `not ${e.word} (# times)`));
  if (e.more) bits.push(`more ${e.word} than ${n(e.more, "one other", "# others")}`);
  if (e.less) bits.push(`less ${e.word} than ${n(e.less, "one other", "# others")}`);
  if (e.same) bits.push(`as ${e.word} as ${n(e.same, "one other", "# others")}`);
  return bits.join(", ");
}

/** Each item's standing for a word (comparisons count half, sayings whole), most so first: [{ id, score, said }]. */
export function standings(choices, word) {
  const id = wordId(word), out = new Map();
  const bump = (x, w) => { const s = out.get(x) || { id: x, score: 0, said: 0 }; s.score += w; s.said++; out.set(x, s); };
  for (const c of choices || []) {
    if (c.signal !== "word" || c.word !== id) continue;
    if (c.offered.length === 1) bump(c.offered[0].id, c.amount ?? 1);
    else if (c.offered.length === 2 && c.kept) { bump(c.kept, 0.5); bump(c.offered.find((o) => o.id !== c.kept).id, -0.5); }
    else for (const o of c.offered) bump(o.id, 0);
  }
  return [...out.values()].sort((a, b) => b.score - a.score || b.said - a.said);
}

/** The words said so far, most said first, then the listed words not said yet: what the picker offers. */
export function wordsToOffer(choices) {
  const n = new Map();
  for (const c of choices || []) if (c.signal === "word" && c.word) n.set(c.word, (n.get(c.word) || 0) + 1);
  const said = [...n].sort((a, b) => b[1] - a[1]).map(([w]) => w);
  return [...said, ...WORDS.map((w) => w.id).filter((w) => !n.has(w))];
}

/** A word choice as a library item (kind choice-log, one saying each, private), for the plugin to save. */
export function wordItem(choice, id, title) {
  return {
    envelope: "enkerli-library-item", envelopeVersion: 1, id, kind: "choice-log", format: "enkerli-choice-log", formatVersion: 1,
    title, app: "takeplayer", savedAt: choice.at,
    provenance: { license: "NOASSERTION", generator: { app: "takeplayer" } },
    facets: { dimensions: choice.dimension, apps: "takeplayer", choices: 1, word: choice.word, localOnly: true },
    tags: ["choices", "local-only", "word", choice.word],
    payload: { format: "enkerli-choice-log", v: 1, choices: [choice] },
  };
}
