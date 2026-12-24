// SPDX-License-Identifier: CC0-1.0
/**
 * Tunings for the player: a few built in, and any Scala file (.scl). Each becomes a table of 128 pitches as
 * fractional MIDI notes (Player.setTuning, menagerieTuning in the plugin): key 60, middle C, keeps its place, and
 * each key above or below is the next degree of the scale, so a scale with more or fewer than twelve degrees
 * spreads across the keys one degree a key (nineteen steps take nineteen keys to the octave).
 *
 * In the plugin and the app, an MTS-ESP master's tuning comes first when one is running; these are for when none
 * is, and for the browser. The temperaments are the ones Vane's TuningClient carries, cents from C.
 */

/** Built-in tunings: cents of each degree above the first, and the period (cents). */
export const TUNINGS = Object.freeze([
  { id: "edo12", name: "Twelve equal steps", degrees: null },
  { id: "just", name: "Just intonation (5-limit, on C)", degrees: [0, 111.73, 203.91, 315.64, 386.31, 498.04, 590.22, 701.96, 813.69, 884.36, 996.09, 1088.27], period: 1200 },
  { id: "pyth", name: "Pythagorean (on C)", degrees: [0, 113.69, 203.91, 294.13, 407.82, 498.04, 611.73, 701.96, 815.64, 905.87, 996.09, 1109.78], period: 1200 },
  { id: "meanqc", name: "Quarter-comma meantone", degrees: [0, 76.05, 193.16, 310.26, 386.31, 503.42, 579.47, 696.58, 772.63, 889.74, 1006.84, 1082.89], period: 1200 },
  { id: "werck3", name: "Werckmeister III", degrees: [0, 90.22, 192.18, 294.13, 390.22, 498.04, 588.27, 696.09, 792.18, 888.27, 996.09, 1092.18], period: 1200 },
  { id: "edo19", name: "Nineteen equal steps", degrees: Array.from({ length: 19 }, (_, i) => (i * 1200) / 19), period: 1200 },
  { id: "edo24", name: "Twenty-four equal steps (quarter tones)", degrees: Array.from({ length: 24 }, (_, i) => i * 50), period: 1200 },
  { id: "edo31", name: "Thirty-one equal steps", degrees: Array.from({ length: 31 }, (_, i) => (i * 1200) / 31), period: 1200 },
  { id: "bp", name: "Bohlen-Pierce (thirteen steps of a tritave)", degrees: Array.from({ length: 13 }, (_, i) => (i * 1901.955) / 13), period: 1901.955 },
]);

/**
 * A scale as 128 pitches. degrees: cents of each degree from the first (the first is 0); period: cents of the
 * repeat (1200 for an octave). root: the key that sounds degree 0 at its twelve-step pitch.
 */
export function scaleTable({ degrees, period }, root = 60) {
  if (!degrees) return Array.from({ length: 128 }, (_, k) => k);
  const n = degrees.length, out = [];
  for (let k = 0; k < 128; k++) {
    const steps = k - root, octave = Math.floor(steps / n), deg = ((steps % n) + n) % n;
    out.push(root + (octave * period + degrees[deg]) / 100);
  }
  return out;
}

/** A built-in tuning by id, as { name, pitches } (pitches: null for twelve equal steps). */
export function builtinTuning(id) {
  const t = TUNINGS.find((x) => x.id === id) ?? TUNINGS[0];
  return { name: t.name, pitches: t.degrees ? scaleTable(t) : null };
}

/**
 * A Scala .scl file: its description and degrees. Lines starting with "!" are comments; then the description, the
 * number of notes, and one pitch per line, in cents (with a ".") or as a ratio ("3/2", or "2" for 2/1). The last
 * pitch is the period. Throws on a file that isn't one.
 */
export function parseScala(text) {
  const lines = String(text).split(/\r?\n/).filter((l) => !l.startsWith("!"));
  if (lines.length < 2) throw new Error("Not a Scala file: it needs a description line and a count.");
  const name = lines[0].trim() || "Scala tuning";
  const count = parseInt(lines[1].trim(), 10);
  if (!(count > 0 && count <= 1024)) throw new Error("Not a Scala file: the second line should be how many notes it has.");
  const cents = [];
  for (const raw of lines.slice(2)) {
    if (cents.length === count) break;
    const w = raw.trim().split(/\s+/)[0];
    if (!w) continue;
    let c;
    if (w.includes(".")) c = Number(w);
    else { const [a, b = "1"] = w.split("/"); c = 1200 * Math.log2(Number(a) / Number(b)); }
    if (!Number.isFinite(c)) throw new Error(`Not a pitch Scala reads: "${w}".`);
    cents.push(c);
  }
  if (cents.length !== count) throw new Error(`The file says ${count} notes but has ${cents.length}.`);
  const period = cents[count - 1];
  if (!(period > 0)) throw new Error("The last pitch (the period) should be above the first.");
  return { name, degrees: [0, ...cents.slice(0, -1)], period };
}

/** A Scala file's text as { name, pitches }. */
export function scalaTuning(text, root = 60) {
  const s = parseScala(text);
  return { name: s.name, pitches: scaleTable(s, root) };
}
