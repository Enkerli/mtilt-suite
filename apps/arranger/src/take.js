/**
 * Consort's chosen version as a take (docs/LIBRARY_SPEC.md §8, `mtilt-take`), so the Take Player opens what
 * Consort keeps, as it opens Twirl's, Serpe's, Vane's and RND Companion's takes.
 *
 * A page can't write into the takes folder or the suite library, so, as Twirl's and Serpe's Keep do from a web
 * page, the take goes in the zip in the layout the Take Player opens (docs/excerpts/take-zip.mjs) and the
 * player-kit's unpack tool files away:
 *
 *   Takes/Consort/<yyyy-mm-dd hh-mm-ss> <title>/take.json, take.mid
 *   Library/items/<id>.json      the take's library item (kind clip, format mtilt-take)
 *
 * take.mid is the "MIDI, a track per part" file: track 0 holds the tempo, the metre and a marker per chord,
 * then one track per part (and the chord pad's track when the pad plays). Each part is a notes lane; the
 * chords are a chords lane. Pure: no DOM, no React.
 */

const pad2 = (n) => String(n).padStart(2, "0");

/** "2026-12-20 10-30-00", in local time, as take folders are named. */
export function folderStamp(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}-${pad2(d.getMinutes())}-${pad2(d.getSeconds())}`;
}

/** A name a folder can have on every system: no separators or characters file systems refuse, not "." or "..". */
const plain = (s) => String(s || "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().replace(/^\.+/, "").slice(0, 80).trim();

/**
 * The zip entries of a take of the chosen version: [{ name, data }] with paths under `prefix` (the zip's own
 * folder, or ""). `midi` is take.mid's bytes; `tracks` the names of its tracks after track 0, in order;
 * `title` what the take is called (the tune, or the texture and version); `seconds` how long it plays.
 */
export function consortTakeEntries({ midi, tracks, title, when = new Date(), bpm, meter, seconds, chords = "", id, prefix = "" }) {
  const folder = `${folderStamp(when)} ${plain(title) || "Version"}`;
  const dir = `${prefix ? `${prefix}/` : ""}Takes/Consort/${folder}`;
  const lanes = [
    { id: "chords", kind: "chords", name: "Chords", track: 0 },
    ...tracks.map((name, i) => ({ id: `part-${i + 1}`, kind: "notes", name: name || `Part ${i + 1}`, track: i + 1 })),
  ];
  const take = {
    format: "mtilt-take", formatVersion: 1, piece: "consort", title: plain(title) || "Version", when: when.toISOString(),
    seconds: Math.round(seconds * 100) / 100,
    clock: { bpm, ...(meter ? { meter } : {}), followed: false },
    keep: { reach: "everything" },   // the whole chosen version: Consort makes it, nothing to reach back for
    files: { midi: "take.mid" },
    lanes,
  };
  const itemId = id || globalThis.crypto?.randomUUID?.() || `consort-${folder.replace(/\W+/g, "-")}`;
  const item = {
    envelope: "enkerli-library-item", envelopeVersion: 1, id: itemId, kind: "clip", format: "mtilt-take", formatVersion: 1,
    title: `Consort: ${take.title}`, creator: "user", app: "consort", savedAt: when.toISOString(),
    provenance: { license: "NOASSERTION", generator: { app: "consort" } },
    facets: { piece: "consort", seconds: take.seconds, bpm, ...(meter ? { meter } : {}), lanes: [...new Set(lanes.map((l) => l.kind))].join(","), keep: "everything", ...(chords ? { chords } : {}), localOnly: true },
    tags: ["take", "consort"],
    // The folder as it is inside the zip: no home path leaves the computer (take-zip.mjs reads it by its last part).
    payload: { folder: `Takes/Consort/${folder}`, take },
  };
  return [
    { name: `${dir}/take.json`, data: JSON.stringify(take, null, 2) + "\n" },
    { name: `${dir}/take.mid`, data: midi },
    { name: `${prefix ? `${prefix}/` : ""}Library/items/${itemId}.json`, data: JSON.stringify(item, null, 2) + "\n" },
  ];
}
