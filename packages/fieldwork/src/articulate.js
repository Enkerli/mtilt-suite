// SPDX-License-Identifier: CC0-1.0
/**
 * The shape model: a small neural network that learns how a sound's colour
 * moves, so a study can fill in between the notes it heard.
 *
 * A study keeps one harmonic shape per note it heard and blends the two
 * nearest when asked for a note in between. That is honest but stiff: the
 * colour can't change smoothly with pitch, and loud and soft, attack and
 * fade, are handled by separate rules. The shape model learns all of it at
 * once from every frame of every note: given where a note is (its pitch, its
 * velocity, how long it has sounded, how far under its peak it has fallen,
 * whether it was slurred into), it gives the level of each harmonic and each
 * noise band.
 *
 * What it predicts is the same picture a study draws (bars per harmonic,
 * bands of noise), so its answers can be shown, compared with the study's,
 * and played by the same voice. The envelope stays the study's, explicit and
 * editable; the network only decides the colour.
 */
import { BANDS, HARMONICS } from "./analyze.js";
import { makeNet, train, forward, saveNet, loadNet, parameterCount } from "./net.js";
import { learnStudy, zonesFor } from "./study.js";
import { noteFeatures } from "./learn.js";

export const SHAPE_FORMAT = "fieldwork-shape-model";
export const INPUTS = ["pitch", "velocity", "time", "loudness", "slurred"];
const OUT = HARMONICS + BANDS.length;
const SCALE = 30;   // outputs in units of 30 dB

/** The network's input for one moment of one note. */
export function shapeInput({ pitch, velocity = 90, t = 0.3, loudness = 0, slurred = false }) {
  return [(pitch - 60) / 24, (velocity - 64) / 64, Math.log2(Math.max(0, t) + 0.01) / 6, Math.max(-60, Math.min(6, loudness)) / 30, slurred ? 1 : 0];
}

/**
 * Training examples from note-feature records (learn.js noteFeatures, or exports/<route>/synth-notes.jsonl).
 * Frames more than 45 dB under their note's peak are left out: there is too little sound in them to learn colour from.
 */
export function shapeExamples(records, { every = 3, limit = 8000 } = {}) {
  const out = [];
  for (const r of records) {
    const { level, harm, noise, hz } = r.frames;
    const peak = Math.max(...level);
    const vel = r.control.velocity ?? 90;
    const weight = r.item?.weight ?? 1;
    for (let i = 0; i < level.length; i += every) {
      if (level[i] < peak - 45) continue;
      const y = new Float64Array(OUT), mask = new Uint8Array(OUT);
      let any = 0;
      for (let k = 0; k < HARMONICS; k++) { const v = harm[i][k]; if (v !== null && v > -90) { y[k] = v / SCALE; mask[k] = 1; any++; } }
      for (let b = 0; b < BANDS.length; b++) { const v = noise[i][b]; if (v !== null && v > -90) { y[HARMONICS + b] = v / SCALE; mask[HARMONICS + b] = 1; } }
      if (any < 2) continue;
      out.push({ x: shapeInput({ pitch: r.control.pitch, velocity: vel, t: i / hz, loudness: level[i] - peak, slurred: r.control.legatoIn }), y, mask, weight, key: Math.round(r.control.pitch) });
    }
  }
  if (out.length > limit) { const step = out.length / limit; return Array.from({ length: limit }, (_, i) => out[Math.floor(i * step)]); }
  return out;
}

/**
 * Train a shape model on note-feature records.
 * @returns the model as JSON-ready data: { format, inputs, net, trainedOn, loss }
 */
export function learnShapeModel(records, { hidden = 40, epochs = 40, seed = 7, about = {} } = {}) {
  const examples = shapeExamples(records);
  if (examples.length < 50) throw new Error("too few frames to train a shape model (at least 50 needed)");
  const net = makeNet([INPUTS.length, hidden, hidden, OUT], seed);
  const losses = train(net, examples, { epochs, rate: 0.004, seed: seed + 4 });
  const keys = [...new Set(examples.map((e) => e.key))].sort((a, b) => a - b);
  return {
    format: SHAPE_FORMAT, formatVersion: 1,
    inputs: INPUTS, outputs: { harmonics: HARMONICS, bands: BANDS.length, unitDb: SCALE },
    net: saveNet(net),
    trainedOn: { notes: records.length, frames: examples.length, keys, parameters: parameterCount(net), ...about },
    loss: { first: round(losses[0] * SCALE * SCALE), last: round(losses[losses.length - 1] * SCALE * SCALE), unit: "mean squared dB" },
  };
}
const round = (x) => Math.round(x * 10) / 10;

const nets = new WeakMap();
/** What the model says for one moment: { harm: dB per harmonic, noise: dB per band }, both relative to the note's level then. */
export function predictShape(model, at) {
  let net = nets.get(model);
  if (!net) { net = loadNet(model.net); nets.set(model, net); }
  const y = forward(net, shapeInput(at));
  const harm = new Float64Array(HARMONICS), noise = new Float64Array(BANDS.length);
  for (let k = 0; k < HARMONICS; k++) harm[k] = y[k] * SCALE;
  for (let b = 0; b < BANDS.length; b++) noise[b] = y[HARMONICS + b] * SCALE;
  return { harm, noise };
}

/**
 * The fair test: hide every note at one pitch, learn from the rest, and ask both the study (blending its
 * nearest zones) and the shape model for the hidden notes' colour. Only pitches with heard notes on both
 * sides are hidden, so it tests filling in, not guessing past the edges.
 * Returns, per hidden pitch and overall, the mean error in dB of each, on the harmonics within 50 dB of the
 * strongest, after lining up the overall level (only the shape counts).
 * @param {Array<{analysis, notes, meta}>} sources
 */
export function fillInCheck(sources, { epochs = 30 } = {}) {
  const records = sources.flatMap((s) => noteFeatures(s).map((r) => ({ ...r, source: s })));
  const keys = [...new Set(records.filter((r) => !r.control.legatoIn && r.control.seconds >= 0.25).map((r) => Math.round(r.control.pitch)))].sort((a, b) => a - b);
  const inner = keys.slice(1, -1);
  const rows = [];
  for (const key of inner) {
    const keep = records.filter((r) => Math.round(r.control.pitch) !== key);
    const hidden = records.filter((r) => Math.round(r.control.pitch) === key && !r.control.legatoIn && r.control.seconds >= 0.25);
    if (!hidden.length) continue;
    const model = learnShapeModel(keep, { epochs });
    const study = learnStudy(sources.map((s) => ({ ...s, notes: s.notes.filter((n) => n.pitch === null || Math.round(n.pitch) !== key) })).filter((s) => s.notes.some((n) => n.pitch !== null)), { name: "held out" });
    let eModel = 0, eStudy = 0, n = 0;
    for (const r of hidden) {
      const { level, harm, hz } = r.frames;
      const peak = Math.max(...level);
      for (let i = 0; i < level.length; i += 2) {
        if (level[i] < peak - 20) continue;
        const actual = harm[i];
        const m = predictShape(model, { pitch: r.control.pitch, velocity: r.control.velocity ?? 90, t: i / hz, loudness: level[i] - peak, slurred: false }).harm;
        const s = zoneShape(study, r.control.pitch);
        const a = shapeError(actual, m), b = shapeError(actual, s);
        if (a === null || b === null) continue;
        eModel += a; eStudy += b; n++;
      }
    }
    if (n) rows.push({ hidden: key, frames: n, model: round(eModel / n), study: round(eStudy / n) });
  }
  const total = rows.reduce((s, r) => s + r.frames, 0);
  const avg = (f) => (total ? round(rows.reduce((s, r) => s + r[f] * r.frames, 0) / total) : null);
  return { rows, model: avg("model"), study: avg("study") };
}

/** The study's harmonic shape at a pitch, blending its two nearest zones harmonic by harmonic (as the voice does near them). */
export function zoneShape(study, pitch) {
  const out = new Float64Array(HARMONICS);
  for (const [z, w] of zonesFor(study, pitch)) for (let k = 0; k < HARMONICS; k++) out[k] += w * (z.harm[k] > -110 ? z.harm[k] : -120);
  return out;
}

/** Mean absolute dB difference over the harmonics that matter, after matching the overall level. */
export function shapeError(actual, guess) {
  let top = -Infinity;
  for (const v of actual) if (v !== null && v > top) top = v;
  const idx = [];
  for (let k = 0; k < Math.min(actual.length, 24); k++) if (actual[k] !== null && actual[k] > top - 50) idx.push(k);
  if (idx.length < 3) return null;
  const off = idx.reduce((s, k) => s + (actual[k] - Math.max(-120, guess[k])), 0) / idx.length;
  return idx.reduce((s, k) => s + Math.abs(actual[k] - Math.max(-120, guess[k]) - off), 0) / idx.length;
}

/** Teach a study a shape model from the sources it was learned from. Returns the study, with `shape`. */
export function withShapeModel(study, sources, opts = {}) {
  const records = sources.flatMap((s) => noteFeatures(s, { item: s.meta?.id ? { id: s.meta.id, title: s.meta.title, licence: s.meta.licence, route: s.meta.route, weight: s.meta.weight ?? 1 } : null }));
  study.shape = learnShapeModel(records, opts);
  return study;
}
