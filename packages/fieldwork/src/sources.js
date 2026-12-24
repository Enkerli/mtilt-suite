// SPDX-License-Identifier: CC0-1.0
/**
 * Open sources: the registry in sources/open-sources.json, and what a file's place in a source
 * says about it (instrument, playing style, loudness layer, round robin). Pure: node.js fetches.
 */

import { guessAbout } from "./catalogue.js";

const ARTICULATIONS = [
  [/^(sus|sustain|sustains|long|suslong|normal|ord|arco|non-?vib(rato)?|susnv)$/i, "sustain"],
  [/vib/i, "vibrato"],
  [/^(stac|stacc|staccato|short|spic|spiccato)$/i, "staccato"],
  [/^pizz/i, "pizzicato"],
  [/^trem/i, "tremolo"],
  [/^(rel|release|releases)$/i, "release"],
  [/harmon|straight|mute/i, "muted"],
  [/accent/i, "accented"],
];

/** A playing-style word from a folder name, or null. */
export function articulationOf(word) {
  for (const [re, name] of ARTICULATIONS) if (re.test(word)) return name;
  return null;
}

/**
 * What a file's path inside a source says. `relPath` uses "/" whatever the system.
 * @returns {{instrument: string|null, articulation: string|null, style: string|null, layer: number|null, roundRobin: number|null, note?: number}}
 */
export function describePath(source, relPath) {
  const out = describeParts(source, relPath);
  const named = guessAbout(relPath).note;
  // the note as named; fetch checks it against the pitch heard (libraries disagree on middle C)
  if (named !== undefined) out.note = named;
  return out;
}

function describeParts(source, relPath) {
  const parts = relPath.split("/");
  const file = parts.pop();
  const at = source.instrumentAt ?? 1;
  let instrument = parts[at] ?? source.instrument ?? null; // a library of one instrument names it once, in the registry
  if (instrument && source.instrumentPrefix && instrument.startsWith(source.instrumentPrefix)) instrument = instrument.slice(source.instrumentPrefix.length);
  const below = parts.slice(at + 1).filter((p) => !/^(sustains|releases)$/i.test(p) || parts.length === at + 2);
  const style = below.length ? below.join(" / ") : null;
  let articulation = null;
  for (const p of [...below].reverse()) { articulation = articulationOf(p); if (articulation) break; }
  if (parts.some((p) => /^(rel|release|releases)$/i.test(p))) articulation = "release";
  const name = file.replace(/\.[^.]+$/, "");
  const layer = name.match(/(?:^|[_\- ])v[l]?(\d{1,2})(?=$|[_\- ])/i);
  const rr = name.match(/(?:^|[_\- ])rr(\d{1,2})(?=$|[_\- ])/i);
  return { instrument, articulation, style, layer: layer ? Number(layer[1]) : null, roundRobin: rr ? Number(rr[1]) : null };
}

/**
 * A velocity guess from loudness layers: the softest layer in a folder is 40, the loudest 120.
 * A folder with one layer gets 90. It is a guess, and the item says so.
 */
export function velocityFromLayer(layer, layers) {
  if (layer === null || !layers?.length) return null;
  const lo = Math.min(...layers), hi = Math.max(...layers);
  if (hi === lo) return 90;
  return Math.round(40 + ((layer - lo) / (hi - lo)) * 80);
}

/** The item fields every file of a source shares: licence, and a source block with the evidence. */
export function sourceFields(source, relPath) {
  return {
    licence: source.licence,
    source: {
      name: source.name, url: source.url, file: relPath,
      evidence: source.evidence, ...(source.credit ? { credit: source.credit } : {}), ...(source.courtesy ? { courtesy: source.courtesy } : {}),
    },
  };
}

/** Whether a path inside the source is one we take (its include list), so other folders never enter. */
export function included(source, relPath) {
  return (source.include ?? [""]).some((p) => relPath.startsWith(p));
}

export function findSource(registry, id) {
  const s = registry.sources.find((x) => x.id === id);
  if (!s) throw new Error(`no source called ${id}; known: ${registry.sources.map((x) => x.id).join(", ")}`);
  return s;
}

/**
 * From files' named notes and the pitches heard in them (MIDI numbers, frame by frame), the whole
 * number of octaves (in semitones) to add to the names. 0 unless most files agree on the same move.
 */
export function octaveFromPitches(pairs) {
  const moves = [];
  for (const { named, heard } of pairs) {
    const sorted = [...heard].sort((a, b) => a - b);
    const mid = sorted[Math.floor(sorted.length / 2)];
    const octaves = Math.round((mid - named) / 12);
    // only a clean octave move counts: within a semitone of it
    if (Math.abs(mid - named - 12 * octaves) <= 1) moves.push(octaves);
  }
  if (!moves.length) return 0;
  const counts = new Map();
  for (const m of moves) counts.set(m, (counts.get(m) ?? 0) + 1);
  const [best, n] = [...counts].sort((a, b) => b[1] - a[1])[0];
  return n * 2 > moves.length ? 12 * best : 0;
}
