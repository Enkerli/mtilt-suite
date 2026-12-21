/**
 * The suite library in Consort (docs/ECOSYSTEM.md): what Consort can open from the folder every piece
 * shares. In the plugin the shell lists and loads items (enkerliLibraryList, enkerliLibraryLoad); in a
 * browser, Open… takes the same item files. Pure functions, so the page and the tests share them.
 *
 * Lines (direction A): a melody or bass line with its chords, as GloriArp keeps the MTILT model's
 * lines. Consort opens one as its melody, with its chords as the bars.
 * Progressions and ProgGenie's taste (direction C, one progression for every piece): a progression
 * ProgGenie saved becomes the bars; a curation profile (what ProgGenie learned of the chord moves you
 * like and cut) weighs the chords Consort makes up.
 */
import { importCuration } from "@enkerli/proggen";
import { readLineSheet } from "./abc.js";

/** The formats Consort lists from the library: lines, ProgGenie's progressions and its curation profiles. */
export const LIBRARY_FORMATS = ["accompaniment-phrase", "proggenie-progression", "progression-studio-curation"];
export const LIBRARY_KINDS = ["phrase", "progression", "curation-profile"];

const ROLE_WORD = { melody: "Melody", bass: "Bass line", counter: "Counterline", "melodic-fill": "Fill" };
const PIECE = { gloriarp: "GloriArp", consort: "Consort", midicurator: "MIDIcurator", proggenie: "ProgGenie", twirl: "Twirl", serpe: "Serpe" };

/** One listed item in a few words: what it is, how long, over which chords, who kept it. */
export function libraryRowText(it) {
  const f = it && typeof it.facets === "object" && it.facets ? it.facets : {};
  const bits = [];
  if (it?.format === "accompaniment-phrase") bits.push(ROLE_WORD[f.role] ?? "Line");
  if (it?.format === "proggenie-progression") bits.push(["Progression", f.key, f.style].filter(Boolean).join(", "));
  if (it?.format === "progression-studio-curation") bits.push("ProgGenie's taste, for made-up chords");
  if (f.bars) bits.push(`${f.bars} bar${f.bars === 1 ? "" : "s"}`);
  if (f.chords) bits.push(it?.format === "proggenie-progression" ? f.chords : `over ${f.chords}`);
  if (PIECE[it?.app]) bits.push(`from ${PIECE[it.app]}`);
  return bits.join(" · ");
}

/** The items Consort can open, from a listing (newest first, as the shell lists them); the trash is never listed. */
export function openableItems(items) {
  return (items ?? []).filter((it) => it && LIBRARY_FORMATS.includes(it.format) && LIBRARY_KINDS.includes(it.kind));
}

/** A ProgGenie progression item's chords, in bar notation, from its facets or its payload; "" when there are none. */
function progressionChords(o) {
  const f = o.facets && typeof o.facets === "object" ? o.facets : {};
  if (typeof f.chords === "string" && f.chords.trim()) return f.chords.trim();
  const prog = o.payload?.prog;
  const bars = Array.isArray(prog?.sections) ? prog.sections.flatMap((s) => s.bars ?? []) : Array.isArray(prog?.bars) ? prog.bars : [];
  const text = bars.map((b) => (Array.isArray(b?.chords) ? b.chords : Array.isArray(b) ? b : []).map((c) => c?.symbol ?? c?.label ?? c).filter((c) => typeof c === "string").join(" ")).filter(Boolean).join(" | ");
  return text;
}

/**
 * An item's text as what Consort opens, or null when it can't be opened:
 *   { kind: "line", sheet }                     a line: notes as the melody, its chords as the bars
 *   { kind: "progression", title, chords, key } a ProgGenie progression: its chords as the bars
 *   { kind: "taste", title, curation }          a ProgGenie curation profile, bare or in a library item
 */
export function readLibraryItem(text, { ticksPerBeat = 480 } = {}) {
  let o;
  try { o = JSON.parse(text); } catch { return null; }
  if (o?.envelope === "enkerli-library-item" && o.kind === "progression") {
    const chords = progressionChords(o);
    return chords ? { kind: "progression", title: o.title || "Progression", chords, key: typeof o.facets?.key === "string" ? o.facets.key : null } : null;
  }
  const profile = o?.envelope === "enkerli-library-item" && o.kind === "curation-profile" ? o.payload : o?.format === "progression-studio-curation" ? o : null;
  if (profile) {
    try { return { kind: "taste", title: o.title || "ProgGenie's taste", curation: importCuration(JSON.stringify(profile)) }; } catch { return null; }
  }
  const sheet = readLineSheet(text, { ticksPerBeat });
  return sheet && sheet.notes.length ? { kind: "line", sheet } : null;
}
