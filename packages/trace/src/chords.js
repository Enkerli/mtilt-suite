// SPDX-License-Identifier: CC0-1.0
/**
 * Chords from traced voices, with their voicings as sung or played.
 *
 * The voices (trackEnsemble's or trackPoly's, lowest first) are cut where any
 * of them starts a new note (notes.js: a step or a re-attack, never a scoop or
 * vibrato), and each stretch is read as a chord:
 *
 *  - **the voicing**: each sounding voice's pitch over the stretch (the median
 *    of its middle, so glides into and out of it don't count), lowest first,
 *    with its distance from equal temperament in cents. Nothing is rounded.
 *  - **the name**: the pitch classes (rounded only to name them) matched
 *    against chord types, from triads to thirteenths and altered dominants;
 *    a fifth can be missing (and a ninth, in a thirteenth chord), as in most
 *    voicings, and a bass that isn't the root is named after a slash.
 *  - **how it's tuned**: every voice's interval above the root in cents, and
 *    the simple ratio it's nearest (5/4, 7/4, 3/2…) when it's within
 *    `ratioCents` of one, so a barbershop seventh or a just third shows.
 */
import { hzToMidi, median } from "./dsp.js";
import { toNotes } from "./notes.js";

export const NAMES = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
export const noteName = (m) => { const n = Math.round(m); return `${NAMES[((n % 12) + 12) % 12]}${Math.floor(n / 12) - 1}`; };

/** Chord types: [suffix, required intervals, optional intervals] (semitones above the root). */
export const CHORD_TYPES = [
  ["", [0, 4, 7], []], ["m", [0, 3, 7], []], ["dim", [0, 3, 6], []], ["aug", [0, 4, 8], []],
  ["sus4", [0, 5, 7], []], ["sus2", [0, 2, 7], []],
  ["6", [0, 4, 9], [7]], ["m6", [0, 3, 9], [7]], ["7", [0, 4, 10], [7]], ["maj7", [0, 4, 11], [7]],
  ["m7", [0, 3, 10], [7]], ["m7♭5", [0, 3, 6, 10], []], ["dim7", [0, 3, 6, 9], []], ["m(maj7)", [0, 3, 11], [7]],
  ["7sus4", [0, 5, 10], [7]], ["add9", [0, 2, 4], [7]], ["m(add9)", [0, 2, 3], [7]],
  ["9", [0, 2, 4, 10], [7]], ["maj9", [0, 2, 4, 11], [7]], ["m9", [0, 2, 3, 10], [7]], ["6/9", [0, 2, 4, 9], [7]],
  ["m6/9", [0, 2, 3, 9], [7]], ["11", [0, 5, 10, 2], [7, 4]], ["m11", [0, 3, 5, 10], [7, 2]],
  ["13", [0, 4, 9, 10], [7, 2]], ["maj13", [0, 4, 9, 11], [7, 2]], ["m13", [0, 3, 9, 10], [7, 2]],
  ["7♭9", [0, 1, 4, 10], [7]], ["7♯9", [0, 3, 4, 10], [7]], ["7♯11", [0, 4, 6, 10], [7]], ["9♯11", [0, 2, 4, 6, 10], [7]],
  ["maj7♯11", [0, 4, 6, 11], [7, 2]], ["7♭13", [0, 4, 8, 10], [7]], ["7♭9♭13", [0, 1, 4, 8, 10], [7]], ["13♭9", [0, 1, 4, 9, 10], [7]],
];

/** Simple ratios, for how an interval is tuned. */
const RATIOS = [[1, 1], [16, 15], [9, 8], [7, 6], [6, 5], [5, 4], [9, 7], [4, 3], [11, 8], [7, 5], [3, 2], [8, 5], [5, 3], [7, 4], [16, 9], [9, 5], [15, 8]]
  .map(([a, b]) => ({ ratio: `${a}/${b}`, cents: 1200 * Math.log2(a / b) }));

/** The best name for pitch classes (0–11) over a bass pitch class: { root, suffix, name, missing, extra }, or null. */
export function nameChord(pcs, bassPc) {
  const set = new Set(pcs);
  if (set.size < 2) return null;
  let best = null;
  for (let root = 0; root < 12; root++) {
    const rel = new Set([...set].map((p) => (p - root + 12) % 12));
    for (const [suffix, req, opt] of CHORD_TYPES) {
      const all = new Set([...req, ...opt]);
      const missing = req.filter((i) => !rel.has(i));
      const extra = [...rel].filter((i) => !all.has(i));
      if (missing.length > (rel.has(0) ? 0 : 1)) continue;           // only the root may be left out
      if (missing.length && missing[0] !== 0) continue;
      const score = 3 * [...rel].filter((i) => all.has(i)).length - 4 * extra.length - 2.5 * missing.length - 0.25 * req.length + (bassPc === root ? 1.5 : 0);
      if (!best || score > best.score) best = { root, suffix, score, missing, extra };
    }
  }
  if (!best || best.extra.length > 1) return null;
  const slash = bassPc !== undefined && bassPc !== best.root ? `/${NAMES[bassPc]}` : "";
  return { root: best.root, suffix: best.suffix, name: `${NAMES[best.root]}${best.suffix}${slash}`, rootless: best.missing.includes(0), extra: best.extra };
}

/** How an interval in cents is tuned: the nearest simple ratio within `within` cents (octaves folded), or null. */
export function nearestRatio(cents, within = 12) {
  const c = ((cents % 1200) + 1200) % 1200;
  let best = null;
  for (const r of [...RATIOS, { ratio: "2/1", cents: 1200 }]) { const d = c - r.cents; if (Math.abs(d) <= within && (!best || Math.abs(d) < Math.abs(best.off))) best = { ratio: r.ratio, off: d }; }
  return best;
}

/**
 * Chord stretches from voices: [{ t0, t1, name, root, voicing: [{ voice, midi, note, cents, aboveRoot, ratio, ratioOff }] }].
 * opts: { minMs (shortest chord, 150), ratioCents (12) }
 */
export function chordsOf(voices, { minMs = 150, ratioCents = 12 } = {}) {
  if (!voices.length) return [];
  const c0 = voices[0], hopS = c0.hop / c0.sampleRate, frames = c0.hz.length;
  // cuts: every voice's note starts, and where any voice starts or stops sounding
  const cuts = new Set([0, frames]);
  for (const v of voices) for (const n of toNotes(v)) { cuts.add(Math.round(n.t / hopS)); cuts.add(Math.min(frames, Math.round(n.end / hopS))); }
  let edges = [...cuts].filter((k) => k >= 0 && k <= frames).sort((a, b) => a - b);
  const minF = Math.max(1, Math.round(minMs / 1000 / hopS));
  // merge stretches shorter than minMs into the one before (or after, at the start)
  const merged = [edges[0]];
  for (let i = 1; i < edges.length; i++) { if (edges[i] - merged[merged.length - 1] < minF && i < edges.length - 1) continue; merged.push(edges[i]); }
  edges = merged;
  const out = [];
  for (let i = 0; i + 1 < edges.length; i++) {
    const a = edges[i], b = edges[i + 1], trim = Math.floor((b - a) * 0.2);
    const voicing = [];
    voices.forEach((v, vi) => {
      const ms = [];
      for (let k = a + trim; k < b - trim; k++) if (v.hz[k] > 0) ms.push(hzToMidi(v.hz[k]));
      if (ms.length >= Math.max(3, (b - a - 2 * trim) * 0.5)) voicing.push({ voice: vi + 1, midi: median(ms) });
    });
    if (voicing.length < 2) continue;
    voicing.sort((p, q) => p.midi - q.midi);
    const pcs = voicing.map((p) => ((Math.round(p.midi) % 12) + 12) % 12);
    const named = nameChord(pcs, pcs[0]);
    const rootMidi = named ? (() => { const r = voicing.find((p) => ((Math.round(p.midi) % 12) + 12) % 12 === named.root); return r ? r.midi : null; })() : null;
    for (const p of voicing) {
      p.note = noteName(p.midi);
      p.cents = Math.round((p.midi - Math.round(p.midi)) * 100);
      if (rootMidi !== null) {
        p.aboveRoot = Math.round((p.midi - rootMidi) * 100);
        const r = nearestRatio(p.aboveRoot, ratioCents);
        if (r) { p.ratio = r.ratio; p.ratioOff = Math.round(r.off); }
      }
    }
    const chord = { t0: Number((a * hopS).toFixed(3)), t1: Number((b * hopS).toFixed(3)), name: named?.name ?? null, root: named ? NAMES[named.root] : null, voicing };
    const prev = out[out.length - 1];
    // the same chord again, voiced the same, right after: one longer chord
    if (prev && prev.name === chord.name && prev.t1 === chord.t0 && prev.voicing.length === voicing.length && prev.voicing.every((p, j) => Math.abs(p.midi - voicing[j].midi) < 0.3)) prev.t1 = chord.t1;
    else out.push(chord);
  }
  return out;
}

/** One chord as a line of text: "1.00–1.90  Am9   A2 −3¢ · G3 +2¢ · C4 −15¢ (6/5 +1) · B4 +4¢". */
export function chordLine(ch) {
  const v = ch.voicing.map((p) => `${p.note} ${p.cents >= 0 ? "+" : "−"}${Math.abs(p.cents)}¢${p.ratio && p.aboveRoot ? ` (${p.ratio}${p.ratioOff ? ` ${p.ratioOff > 0 ? "+" : "−"}${Math.abs(p.ratioOff)}` : ""})` : ""}`).join(" · ");
  return `${ch.t0.toFixed(2)}–${ch.t1.toFixed(2)}  ${(ch.name ?? "?").padEnd(9)} ${v}`;
}

/** Chords as CSV: t0, t1, name, then each voice's note, midi and cents above the root. */
export function chordsCsv(chords) {
  const rows = ["t0,t1,chord,voicing_midi,voicing_notes,above_root_cents"];
  for (const c of chords) rows.push([c.t0, c.t1, c.name ?? "", c.voicing.map((p) => p.midi.toFixed(2)).join(" "), c.voicing.map((p) => p.note).join(" "), c.voicing.map((p) => p.aboveRoot ?? "").join(" ")].map((v) => (String(v).includes(",") ? `"${v}"` : v)).join(","));
  return rows.join("\n") + "\n";
}
