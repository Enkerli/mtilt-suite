// SPDX-License-Identifier: CC0-1.0
/**
 * Trace's editor, its parts without a page: the passage (start and end, checked), the phrases, a pitch typed
 * as hertz or as a note with cents, the set of pitch classes a line dwells on (the reference), what the cursor reads,
 * and a passage cut out of a curve for export.
 * Free of the DOM, so they are tested in Node (editor.test.js); page.mjs puts them on screen.
 */
import { runs } from "../../packages/trace/src/track.js";
import { hzToMidi } from "../../packages/trace/src/dsp.js";

/** The shortest passage a correction can cover: shorter marks are taken as a stray tap (and hold no pitch). */
export const MIN_PASSAGE = 0.02;

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
/** "A4", "C♯3 +12¢" (cents shown when they are not 0). */
export const noteName = (m) => {
  const n = Math.round(m), c = Math.round((m - n) * 100);
  return `${NAMES[((n % 12) + 12) % 12]}${Math.floor(n / 12) - 1}${c ? (c > 0 ? ` +${c}¢` : ` −${-c}¢`) : ""}`;
};
export const midiToHz = (m) => 440 * 2 ** ((m - 69) / 12);

const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

/**
 * A pitch as a musicker types it: "440", "440 Hz", "A4", "A4 -15", "B♭3 +20¢", "C#4−8 cents".
 * Returns { midi, hz } (20 to 5000 Hz) or null.
 */
export function parsePitch(text) {
  const s = String(text ?? "").trim().replace(/−/g, "-").replace(/,/g, ".");
  if (!s) return null;
  let hz = null;
  const num = /^(\d+(?:\.\d+)?)\s*(?:hz)?$/i.exec(s);
  if (num) hz = Number(num[1]);
  else {
    const m = /^([a-g])\s*([#♯b♭]?)\s*(-?\d)\s*(?:([+-])\s*(\d+(?:\.\d+)?)\s*(?:¢|c|cents?)?)?$/i.exec(s);
    if (!m) return null;
    const acc = m[2] === "#" || m[2] === "♯" ? 1 : m[2] === "b" || m[2] === "♭" ? -1 : 0;
    const cents = m[4] ? (m[4] === "-" ? -1 : 1) * Number(m[5]) : 0;
    const midi = 12 * (Number(m[3]) + 1) + STEP[m[1].toLowerCase()] + acc + cents / 100;
    hz = midiToHz(midi);
  }
  if (!(hz >= 20 && hz <= 5000)) return null;
  return { hz, midi: hzToMidi(hz) };
}

/**
 * Check a passage typed or tapped: start before end, at least MIN_PASSAGE long, inside the recording.
 * Returns { ok: true, t0, t1 } or { ok: false, message } in words a musicker can act on.
 */
export function checkPassage(t0, t1, total = Infinity) {
  if (!Number.isFinite(t0) || !Number.isFinite(t1)) return { ok: false, message: "Type a start and an end, in seconds." };
  if (t0 < 0) t0 = 0;
  if (t1 > total) t1 = total;
  if (t0 >= t1) return { ok: false, message: "The start must come before the end." };
  if (t1 - t0 < MIN_PASSAGE - 1e-9) {
    return { ok: false, message: `A passage needs at least 20 ms (0.02 s): anything shorter is taken as a stray tap, and holds too few cycles to hear a pitch in. This one lasts ${Math.round((t1 - t0) * 1000)} ms.` };
  }
  return { ok: true, t0, t1 };
}

/** The phrases (voiced stretches): { n, t0, t1, dur, low, high } with low/high in fractional MIDI. */
export function phrasesOf(curve) {
  if (!curve) return [];
  const step = curve.hop / curve.sampleRate;
  return runs(curve).map((r, i) => {
    const ms = [];
    for (let k = r.start; k < r.end; k++) ms.push(hzToMidi(curve.hz[k]));
    ms.sort((a, b) => a - b);
    const low = ms[Math.floor(ms.length * 0.02)], high = ms[Math.min(ms.length - 1, Math.floor(ms.length * 0.98))];
    const t1 = r.t1 + step;
    return { n: i + 1, t0: r.t0, t1, dur: t1 - r.t0, low, high };
  });
}

/** "Phrase 2, 0.58 to 1.15 s, 0.57 s, from D4 to F4" */
export function phraseWords(p) {
  const span = Math.round(p.low) === Math.round(p.high) ? `around ${noteName(Math.round(p.low))}` : `from ${noteName(Math.round(p.low))} to ${noteName(Math.round(p.high))}`;
  return `Phrase ${p.n}, ${p.t0.toFixed(2)} to ${p.t1.toFixed(2)} s, ${p.dur.toFixed(2)} s, ${span}`;
}

/** The frame nearest a time. */
export const frameAt = (curve, t) => Math.max(0, Math.min(curve.t.length - 1, Math.round((t * curve.sampleRate) / curve.hop)));

const pc = (n) => ((Math.round(n) % 12) + 12) % 12;
/** A pitch class's name: 0 → "C", 6 → "F♯". */
export const pcName = (p) => NAMES[pc(p)];

/**
 * The set of pitch classes a line dwells on, as the reference reads it: each voiced frame counts for its nearest
 * equal-tempered pitch class, and a class that holds at least `minShare` of the voiced time is in the set (so a
 * passing glide or a grace note is not). Listed from the class it dwells on most, then upwards: [2, 4, 6, 9, 11]
 * for a line that sits on D, E, F♯, A and B. Empty when nothing is pitched. Nothing is rounded in the curve.
 */
export function linePitchClasses(curve, { minShare = 0.03 } = {}) {
  const time = new Array(12).fill(0);
  let n = 0;
  for (const f of curve?.hz ?? []) if (f > 0) { time[pc(hzToMidi(f))]++; n++; }
  if (!n) return [];
  const home = time.indexOf(Math.max(...time));
  const out = [];
  for (let i = 0; i < 12; i++) { const p = (home + i) % 12; if (time[p] / n >= minShare) out.push(p); }
  return out;
}

const PC_STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
/**
 * Pitch classes as a musicker types them: note names with ♯/# or ♭/b, apart or with commas ("D E F# A B",
 * "c, eb, g"). Returns them without repeats, in the order typed, or null when a name isn't one.
 */
export function parsePitchClasses(text) {
  const words = String(text ?? "").trim().split(/[\s,;]+/).filter(Boolean);
  if (!words.length) return null;
  const out = [];
  for (const w of words) {
    const m = /^([a-g])([#♯b♭]?)$/i.exec(w);
    if (!m) return null;
    const p = pc(PC_STEP[m[1].toLowerCase()] + (m[2] === "#" || m[2] === "♯" ? 1 : m[2] ? -1 : 0));
    if (!out.includes(p)) out.push(p);
  }
  return out;
}
/** "D E F♯ A B" */
export const pitchClassWords = (pcs) => pcs.map(pcName).join(" ");

/** The note of the set nearest a fractional MIDI pitch (a whole MIDI key), or null for an empty set. */
export function nearestInSet(m, pcs) {
  if (!pcs?.length) return null;
  let best = null;
  for (let n = Math.floor(m) - 6; n <= Math.ceil(m) + 6; n++) if (pcs.includes(pc(n)) && (best == null || Math.abs(m - n) < Math.abs(m - best))) best = n;
  return best;
}

const centsWords = (c) => (c === 0 ? "exactly" : c > 0 ? `+${c} cents` : `−${-c} cents`);

/**
 * What the cursor reads, as words: time, hertz, and the pitch against the chosen reference.
 * reference: { kind: "set", pcs } (the nearest note of the set's pitch classes, and cents), { kind: "grid" }
 * (nearest equal-tempered note and cents), { kind: "drone", midi } (cents above the drone's pitch class, 0 to
 * 1199), or { kind: "none" } (hertz only). truth: the test line's true pitch, if known.
 */
export function cursorWords(curve, t, reference = { kind: "grid" }, truth = null) {
  const k = frameAt(curve, t), f = curve.hz[k];
  const time = `${t.toFixed(3)} s`;
  if (!(f > 0)) return `${time} · silent`;
  const m = hzToMidi(f);
  let rel = "";
  if (reference.kind === "grid") {
    const n = Math.round(m);
    rel = ` · ${noteName(n)} ${centsWords(Math.round((m - n) * 100))}`;
  } else if (reference.kind === "set" && reference.pcs?.length) {
    const n = nearestInSet(m, reference.pcs);
    rel = ` · ${noteName(n)} ${centsWords(Math.round((m - n) * 100))}, nearest in the set`;
  } else if (reference.kind === "drone" && Number.isFinite(reference.midi)) {
    const c = ((Math.round((m - reference.midi) * 100) % 1200) + 1200) % 1200;
    rel = ` · ${c} cents above the drone's ${noteName(Math.round(reference.midi)).replace(/-?\d+$/, "")}`;
  }
  const tf = truth ? truth(curve.t[k]) : 0;
  const tr = tf > 0 ? ` (true pitch ${tf.toFixed(2)} Hz, ${noteName(hzToMidi(tf))})` : "";
  return `${time} · ${f.toFixed(2)} Hz${rel}${tr}`;
}

/** A passage cut out of a curve, starting at 0 s (every export format reads it as a whole curve). */
export function sliceCurve(curve, t0, t1) {
  const a = frameAt(curve, t0), b = Math.max(a + 1, Math.min(curve.t.length, frameAt(curve, t1) + 1));
  const off = curve.t[a];
  return {
    ...curve,
    t: Float64Array.from(curve.t.subarray(a, b), (v) => v - off),
    hz: curve.hz.slice(a, b), prob: curve.prob.slice(a, b), db: curve.db.slice(a, b),
    offset: off,
  };
}

/** The share of voiced time within `cents` of an equal-tempered note (a reference reading, not a grade). */
export function nearGrid(curve, cents = 10) {
  let n = 0, near = 0;
  for (const f of curve.hz) if (f > 0) { n++; const m = hzToMidi(f); if (Math.abs(m - Math.round(m)) * 100 < cents) near++; }
  return n ? near / n : null;
}

/** The share of voiced time within `cents` of a note of the set's pitch classes (a reading, not a grade). */
export function nearSet(curve, pcs, cents = 10) {
  if (!pcs?.length) return null;
  let n = 0, near = 0;
  for (const f of curve.hz) if (f > 0) { n++; const m = hzToMidi(f); if (Math.abs(m - nearestInSet(m, pcs)) * 100 < cents) near++; }
  return n ? near / n : null;
}

/**
 * The cursor's arrow-key step for the visible span (seconds): a hundredth of it, rounded to 1, 2 or 5 times a
 * power of ten and never under 1 ms, so zooming in makes the steps finer; `big` (Shift) is ten times that.
 * 4.3 s in view: 50 ms (Shift 0.5 s); 1 s: 10 ms (Shift 100 ms); 0.1 s: 1 ms (Shift 10 ms).
 */
export function cursorStep(span, big = false) {
  const raw = Math.max(0.001, (Number(span) || 0) / 100);
  const p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
  const nice = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  return Number((Math.max(0.001, nice) * (big ? 10 : 1)).toPrecision(6));
}
/** "10 ms", "0.5 s" */
export const stepWords = (s) => (s < 1 ? `${Math.round(s * 1000)} ms` : `${+s.toFixed(2)} s`);

/** "0.58–1.15 s (0.57 s)" */
export const spanWords = (t0, t1) => `${t0.toFixed(2)}–${t1.toFixed(2)} s (${(t1 - t0).toFixed(2)} s)`;

/** Words for a correction, as the list of applied corrections shows it. */
export function hintWords(h) {
  const what = h.silent ? "nothing sounds" : h.sound ? "something sounds" : h.octave ? `an octave ${h.octave < 0 ? "lower" : "higher"}`
    : h.midi != null ? `at ${noteName(h.midi)} (${midiToHz(h.midi).toFixed(1)} Hz)` : "changed";
  return `${h.t0.toFixed(2)}–${h.t1.toFixed(2)} s: ${what}`;
}
