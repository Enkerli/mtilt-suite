/**
 * Bringing takes into the shared library (Alex, 2026-12-20): every take the Take Player opens goes into the
 * library, whatever shape it came in. Takes needn't share a format; the Take Player accepts them all and the
 * library keeps them all, so musickers' playing can be played back, curated, trained and learned from.
 *
 *  - A zip (a shared take, a piece's Keep from a web page, a folder the Finder compressed): each take folder in
 *    it, with its library item (take-zip.mjs makes one when the zip has none).
 *  - A loose file, MIDI or a sound: each file is a take of its own (Alex: "Each file import should be its own
 *    take"), an mtilt-take in Takes/Imported/<yyyy-mm-dd hh-mm-ss> <file name>/, every file in it named after
 *    the folder ("<folder>.mid" or ".wav", and "<folder>.json", the manifest).
 *
 * Pure: it plans what to bring in. The Take Player's shell writes it (TakeMessages.hpp, enkerliTakeImport): the
 * files into the takes folder, the item into the library with its folder made the new one's, never over
 * anything and never twice.
 */
import { folderNameOf, pieceName } from "./take-library.mjs";

const enc = new TextEncoder();
const str = (v) => (typeof v === "string" ? v : "");
const parse = (text) => { try { return JSON.parse(text); } catch { return null; } };

const MIDI = /\.midi?$/i, SOUND = /\.(wav|aif|aiff|flac|m4a|mp3|ogg|caf)$/i;
/** What a loose file may be, as the shell's open dialog takes patterns. */
export const LOOSE_PATTERNS = "*.mid;*.midi;*.wav;*.aif;*.aiff;*.flac;*.m4a;*.mp3;*.ogg;*.caf";
export const isLooseTakeFile = (name) => MIDI.test(name) || SOUND.test(name);

const pad2 = (n) => String(n).padStart(2, "0");
/** "2026-12-20 10-30-00", local time, as take folders are named. */
export const folderStamp = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}-${pad2(d.getMinutes())}-${pad2(d.getSeconds())}`;

/** A name a folder or file can have everywhere: no separators or characters file systems refuse. */
const plain = (s) => str(s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().replace(/^\.+/, "").slice(0, 80).trim();

/** A short, stable id for a file (FNV-1a over its name, its size and up to its first 64 KB): the same file twice is the same take. */
export function fileId(name, bytes) {
  let h = 0x811c9dc5;
  const mix = (b) => { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; };
  for (const b of enc.encode(`${name}\u0000${bytes.length}\u0000`)) mix(b);
  for (let i = 0; i < Math.min(bytes.length, 65536); i++) mix(bytes[i]);
  return h.toString(16).padStart(8, "0");
}

/**
 * One loose file as a take of its own: { piece, folder, files: [{ name, data }], itemText }, or null when the
 * file is neither MIDI nor a sound.
 */
export function looseTake(name, bytes, when = new Date()) {
  if (!isLooseTakeFile(name)) return null;
  const base = folderNameOf(name), ext = base.match(/\.([^.]+)$/)[1].toLowerCase();
  const title = plain(base.replace(/\.[^.]+$/, "")) || "Take";
  const folder = `${folderStamp(when)} ${title}`;
  const file = `${folder}.${ext === "midi" ? "mid" : ext}`;
  const isMidi = MIDI.test(base);
  const lanes = isMidi
    ? [{ id: "notes", kind: "notes", name: title, track: 1 }]
    : [{ id: "sound", kind: "audio", name: title, file, role: "main" }];
  const take = {
    format: "mtilt-take", formatVersion: 1, piece: "imported", title, when: when.toISOString(),
    keep: { reach: "everything" }, files: isMidi ? { midi: file } : {}, lanes, from: base,
  };
  const item = {
    envelope: "enkerli-library-item", envelopeVersion: 1, id: `import-${fileId(base, bytes)}`, kind: "clip", format: "mtilt-take", formatVersion: 1,
    title, creator: "user", app: "take-player", savedAt: when.toISOString(),
    provenance: { license: "NOASSERTION", generator: { app: "take-player" } },
    facets: { piece: "imported", lanes: lanes[0].kind, localOnly: true }, tags: ["take", "imported"],
    payload: { folder, take },
  };
  return {
    piece: "Imported", folder,
    files: [{ name: file, data: bytes }, { name: `${folder}.json`, data: enc.encode(JSON.stringify(take, null, 2) + "\n") }],
    itemText: JSON.stringify(item),
  };
}

/** Where a take from another computer goes: the piece's own folder, by the name its pieces use. */
function pieceDirOf(item) {
  const take = item.payload && typeof item.payload.take === "object" ? item.payload.take : {};
  if (item.format === "vane-take") return plain(str(take.product) || str(item.facets?.product)) || "Vane";
  return plain(pieceName(str(take.piece) || str(item.facets?.piece) || str(item.app))) || "Imported";
}

/**
 * The takes of a zip (take-zip.mjs's takesInZip: { items, folders }) to bring in, leaving out those whose item
 * is already in the library (`have`: a Set of item ids) and those with no folder in the zip (a GloriArp take
 * carries its MIDI in its item, and isn't a folder to bring in). [{ piece, folder, files, itemText, id }]
 */
export function zipImports({ items, folders }, have = new Set()) {
  const out = [];
  for (const it of items) {
    const o = parse(it.text);
    if (!o || o.envelope !== "enkerli-library-item" || o.kind !== "clip" || have.has(str(o.id))) continue;
    const folder = folderNameOf(o.payload && o.payload.folder), files = folder && folders.get(folder);
    if (!files || !files.size) continue;
    out.push({ piece: pieceDirOf(o), folder, files: [...files].map(([name, data]) => ({ name, data })), itemText: it.text, id: str(o.id) });
  }
  return out;
}
