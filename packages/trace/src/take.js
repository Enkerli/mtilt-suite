// SPDX-License-Identifier: CC0-1.0
/**
 * A traced line kept as a suite take, the way every piece keeps what it made:
 * a folder in Takes/Trace/<yyyy-mm-dd hh-mm-ss> <title>/ holding
 *
 *   <folder>.mid    the line as MPE (toMpe), what the Take Player plays into a
 *                   host and what Vane, Clair or Menagerie play
 *   <folder>.json   the take's manifest (format mtilt-take), with a lane for
 *                   the notes and, when given, one for the recording
 *   <folder>.wav    the recording itself, when given
 *   <folder>.trace.json  the curve as it is (format trace-curve)
 *
 * and a library item that points at the folder. Pure: it plans the take; the
 * plugin's shell writes it (TakeMessages.hpp, enkerliTakeImport), as for the
 * Take Player's imports (docs/excerpts/take-import.mjs).
 */
import { toMpe, toJson } from "./export.js";
import { toNotes, toNotesVoices } from "./notes.js";

const enc = new TextEncoder();
const pad2 = (n) => String(n).padStart(2, "0");
/** "2026-12-23 20-30-00", local time, as take folders are named. */
export const folderStamp = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}-${pad2(d.getMinutes())}-${pad2(d.getSeconds())}`;
/** A name a folder or file can have everywhere. */
const plain = (s) => String(s ?? "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().replace(/^\.+/, "").slice(0, 80).trim();

/** A short, stable id (FNV-1a) from some bytes, so keeping the same trace twice is the same take. */
function idOf(bytes) {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

/**
 * The plan for enkerliTakeImport: { piece: "Trace", folder, files: [{ name, data }], itemText }.
 * input: a curve, or { voices: [curve…] }. opts: { title, when (Date), wav (Uint8Array, the recording) }
 */
export function traceTake(input, { title = "Trace", when = new Date(), wav = null } = {}) {
  const voices = input.voices ?? null;
  const curve = voices ? voices[0] : input;
  const notes = voices ? toNotesVoices(voices) : toNotes(curve);
  const midi = toMpe(notes);
  const name = plain(title).replace(/\.(wav|aiff?|flac|m4a|mp3|caf|ogg)$/i, "") || "Trace";
  const folder = `${folderStamp(when)} ${name}`;
  const lanes = [{ id: "notes", kind: "notes", name: voices ? `${name} (${voices.length} voices)` : name, track: 1, mpe: true }];
  const files = [{ name: `${folder}.mid`, data: midi }];
  if (wav) { lanes.push({ id: "recording", kind: "audio", name: "Recording", file: `${folder}.wav`, role: "main", start: 0 }); files.push({ name: `${folder}.wav`, data: wav }); }
  const curveFiles = (voices ?? [curve]).map((c, i) => ({ name: voices ? `${folder}.voice${i + 1}.trace.json` : `${folder}.trace.json`, data: enc.encode(toJson(c, { source: name, voice: voices ? i + 1 : undefined })) }));
  files.push(...curveFiles);
  const take = {
    format: "mtilt-take", formatVersion: 1, piece: "trace", title: name, when: when.toISOString(),
    keep: { reach: "everything" }, files: { midi: `${folder}.mid`, ...(wav ? { audio: `${folder}.wav` } : {}) }, lanes,
    trace: { notes: notes.length, voices: voices ? voices.length : 1, midi: "MPE, member channels 2-16, bend ±48 semitones", curves: curveFiles.map((f) => f.name) },
  };
  files.push({ name: `${folder}.json`, data: enc.encode(JSON.stringify(take, null, 2) + "\n") });
  const item = {
    envelope: "enkerli-library-item", envelopeVersion: 1, id: `trace-${idOf(midi)}`, kind: "clip", format: "mtilt-take", formatVersion: 1,
    title: name, creator: "user", app: "trace", savedAt: when.toISOString(),
    provenance: { license: "NOASSERTION", generator: { app: "trace" } },
    facets: { piece: "trace", lanes: wav ? "notes+audio" : "notes", localOnly: true }, tags: ["take", "trace"],
    payload: { folder, take },
  };
  return { piece: "Trace", folder, files, itemText: JSON.stringify(item) };
}
