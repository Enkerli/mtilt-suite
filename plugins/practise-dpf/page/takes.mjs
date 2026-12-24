// What Practise's plugin page needs of the suite's takes: the takes it can start from (those with notes), a
// take's MIDI file, a practice kept as a take, and a store that keeps the panel's settings with the host's
// project. Free of the DOM, so it is tested in Node (takes.test.mjs).
import { takesFrom, takeFiles, smfBytes, describeTake } from "../../../docs/excerpts/take-library.mjs";
import { folderStamp, fileId } from "../../../docs/excerpts/take-import.mjs";

/** The takes among the library's items that hold notes to practise with, newest first: [{ take, label, detail }]. */
export function takeChoices(files) {
  const out = [];
  for (const t of takesFrom(files)) {
    const notes = t.source === "gloriarp" || t.source === "line" || t.source === "vane"
      || (t.source === "mtilt" && t.lanes.some((l) => l.kind === "notes"));
    if (notes) out.push({ take: t, label: t.title || "A take", detail: describeTake(t) });
  }
  return out;
}

/**
 * A take's MIDI file, as bytes. GloriArp's takes and the library's lines carry it in their item; Vane's and the
 * suite's takes keep it in their folder, which the shell reads (`listing`: enkerliTakes' answer, `read(path,
 * file)`: the shell's read). Throws, in words, when the folder or its MIDI file isn't there.
 */
export async function midiOfTake(t, { listing = null, read = null } = {}) {
  if (t.source === "gloriarp" || t.source === "line") return smfBytes(t.smf);
  const folders = new Map(), paths = new Map();
  for (const f of listing?.folders || []) if (!folders.has(f.name)) { folders.set(f.name, [...(f.files || [])]); paths.set(f.name, f.path); }
  const files = takeFiles(t, folders);
  if (!files) throw new Error(`its folder (${t.folderName}) isn't in the takes folders`);
  if (!files.midi) throw new Error("it holds no MIDI file (a take of sound alone)");
  return read(paths.get(t.folderName), files.midi);
}

/** A practice as a take for the library (LIBRARY_SPEC §8): its MIDI file, a lane per part, kept private. */
export function practicePlan(bytes, title, parts, when = new Date()) {
  const folder = `${folderStamp(when)} ${title.replace(/:\s*/g, " - ").replace(/[\\/*?"<>|]/g, "-").slice(0, 120)}`;
  const file = `${folder}.mid`;
  const lanes = parts.map((name, i) => ({ id: `part-${i + 1}`, kind: "notes", name, track: i + 1 }));
  const take = { format: "mtilt-take", formatVersion: 1, piece: "practise", title, when: when.toISOString(), keep: { reach: "everything" }, files: { midi: file }, lanes };
  const item = {
    envelope: "enkerli-library-item", envelopeVersion: 1, id: `practise-${fileId(file, bytes)}`, kind: "clip", format: "mtilt-take", formatVersion: 1,
    title, creator: "user", app: "practise", savedAt: when.toISOString(),
    provenance: { license: "NOASSERTION", generator: { app: "practise" } },
    facets: { piece: "practise", lanes: "notes", localOnly: true }, tags: ["take", "practice"],
    payload: { folder, take },
  };
  return { piece: "Practise", folder, files: [{ name: file, data: bytes }, { name: `${folder}.json`, data: new TextEncoder().encode(JSON.stringify(take, null, 2) + "\n") }], itemText: JSON.stringify(item) };
}

/**
 * The panel's store (its settings, its taught feel, its vocabulary when kept), with the host's project first:
 * reads what the project kept (`kept`, PractiseCore's store), else the page's own storage; writes both, the
 * project through `remember(key, text)`. A project that opens again opens on its own practice, and a new one
 * on the last practice of this computer.
 */
export function sessionStore(kept, local, remember) {
  const now = { ...(kept || {}) };
  return {
    getItem(k) { return k in now ? now[k] : local?.getItem(k) ?? null; },
    setItem(k, v) {
      const text = String(v);
      try { local?.setItem(k, text); } catch { /* the page's own storage is full or off: the project still keeps it */ }
      if (now[k] === text) return;
      now[k] = text;
      remember(k, text);
    },
    removeItem(k) { delete now[k]; try { local?.removeItem(k); } catch { /* ignore */ } remember(k, ""); },
  };
}
