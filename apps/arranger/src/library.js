/**
 * The suite library in Consort (docs/ECOSYSTEM.md): what Consort can open from the folder every piece
 * shares. In the plugin the shell lists and loads items (enkerliLibraryList, enkerliLibraryLoad); in a
 * browser, Open… takes the same item files. Pure functions, so the page and the tests share them.
 *
 * Lines first (direction A): a melody or bass line with its chords, as GloriArp keeps the MTILT
 * model's lines. Consort opens one as its melody, with its chords as the bars.
 */
import { readLineSheet } from "./abc.js";

/** The formats Consort lists from the library: lines (phrase items with their chords). */
export const LIBRARY_FORMATS = ["accompaniment-phrase"];

const ROLE_WORD = { melody: "Melody", bass: "Bass line", counter: "Counterline", "melodic-fill": "Fill" };
const PIECE = { gloriarp: "GloriArp", consort: "Consort", midicurator: "MIDIcurator", proggenie: "ProgGenie", twirl: "Twirl", serpe: "Serpe" };

/** One listed item in a few words: what it is, how long, over which chords, who kept it. */
export function libraryRowText(it) {
  const f = it && typeof it.facets === "object" && it.facets ? it.facets : {};
  const bits = [];
  if (it?.format === "accompaniment-phrase") bits.push(ROLE_WORD[f.role] ?? "Line");
  if (f.bars) bits.push(`${f.bars} bar${f.bars === 1 ? "" : "s"}`);
  if (f.chords) bits.push(`over ${f.chords}`);
  if (PIECE[it?.app]) bits.push(`from ${PIECE[it.app]}`);
  return bits.join(" · ");
}

/** The items Consort can open, from a listing (newest first, as the shell lists them); the trash is never listed. */
export function openableItems(items) {
  return (items ?? []).filter((it) => it && LIBRARY_FORMATS.includes(it.format) && (it.kind === "phrase"));
}

/** An item's text as what Consort opens: { kind: "line", sheet }, or null when it can't be opened. */
export function readLibraryItem(text, { ticksPerBeat = 480 } = {}) {
  const sheet = readLineSheet(text, { ticksPerBeat });
  return sheet && sheet.notes.length ? { kind: "line", sheet } : null;
}
