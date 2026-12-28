// SPDX-License-Identifier: CC0-1.0
// A voice learned once from one render of the WindCore probe: six harmonics, at three breath levels, in two
// moments of each note (the onset and the settled tone). Small enough to read, edit and play in Pd.
// Ported from the CC0 kit "MTILT · Learn once, play locally" (lab.py, wind and rank).
import { NOTES, SLOTS, pyRound } from "./midi.js";

const frequency = (n) => 440 * 2 ** ((n - 69) / 12);

/** A WAV file (16, 24 or 32 bit integer PCM) as { rate, samples } (channels averaged), and whether it may clip. */
export function readWav(bytes) {
  const raw = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  const tag = (j) => String.fromCharCode(raw[j], raw[j + 1], raw[j + 2], raw[j + 3]);
  if (tag(0) !== "RIFF" || tag(8) !== "WAVE") throw new Error("Need a WAV file.");
  let j = 12, fmt = null, data = null;
  while (j + 8 <= raw.length) {
    const id = tag(j), size = view.getUint32(j + 4, true);
    if (id === "fmt ") fmt = { format: view.getUint16(j + 8, true), channels: view.getUint16(j + 10, true), rate: view.getUint32(j + 12, true), bits: view.getUint16(j + 22, true) };
    if (id === "data") data = [j + 8, Math.min(size, raw.length - j - 8)];
    j += 8 + size + (size & 1);
  }
  if (!fmt || !data) throw new Error("This WAV file has no format or no sound.");
  const w = fmt.bits / 8;
  if (fmt.format !== 1 && fmt.format !== 0xfffe) throw new Error("Use integer PCM, not floating point.");
  if (![2, 3, 4].includes(w)) throw new Error("Use 16, 24 or 32 bit integer PCM.");
  const frames = Math.floor(data[1] / (w * fmt.channels));
  const samples = new Float64Array(frames);
  const scale = 2 ** (w === 3 ? 31 : 8 * w - 1);
  let peak = 0;
  for (let f = 0; f < frames; f++) {
    let sum = 0;
    for (let c = 0; c < fmt.channels; c++) {
      const at = data[0] + (f * fmt.channels + c) * w;
      const v = w === 2 ? view.getInt16(at, true) : w === 4 ? view.getInt32(at, true)
        : ((raw[at] | (raw[at + 1] << 8) | (raw[at + 2] << 16)) << 8);
      const x = v / scale;
      peak = Math.max(peak, Math.abs(x));
      sum += x;
    }
    samples[f] = sum / fmt.channels;
  }
  return { rate: fmt.rate, samples, clipping: peak > 0.9999 };
}

/** The kit's synthetic reed exercise, played through the probe: 15 seconds at 24 kHz, no WindCore audio. */
export function synthetic() {
  const rate = 24000, signal = new Float64Array(rate * SLOTS.length);
  const len = Math.trunc(0.75 * rate);
  SLOTS.forEach(([n, b], i) => {
    const a = b / 127, j = i * rate + Math.floor(rate / 8);
    for (let h = 1; h <= 6; h++) {
      const gain = 0.32 * a ** 1.35 * (h % 2 ? 1 : 0.59) * h ** (-2.15 + 1.15 * a + (n - 55) * 0.022);
      for (let k = 0; k < len; k++) {
        const t = k / rate;
        const env = (1 - Math.exp(-t / 0.014)) * Math.min(1, Math.max(0, (0.75 - t) / 0.055));
        const drift = 1 + 0.48 * h * Math.exp(-t / 0.085);
        signal[j + k] += gain * env * drift * Math.sin(2 * Math.PI * t * frequency(n) * h + 0.25 * h);
      }
    }
  });
  return { rate, samples: signal };
}

/** The six harmonic amplitudes of `x` in a Hann window from `start` seconds for `duration`, at fundamental `f`. */
function measure(x, rate, start, duration, f) {
  const j = pyRound(start * rate), L = pyRound(duration * rate);
  if (j < 0 || j + L > x.length) throw new Error("The recording is too short, or the offset is wrong.");
  let wsum = 0;
  const y = new Float64Array(L);
  for (let k = 0; k < L; k++) { const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * k) / (L - 1)); wsum += w; y[k] = x[j + k] * w; }
  const out = [];
  for (let h = 1; h <= 6; h++) {
    const step = (2 * Math.PI * f * h) / rate;
    let re = 0, im = 0;
    for (let k = 0; k < L; k++) { re += y[k] * Math.cos(step * k); im += y[k] * Math.sin(step * k); }
    out.push((2 * Math.hypot(re, im)) / wsum);
  }
  return out;
}
const norm = (v) => Math.hypot(...v);
const round6 = (x) => Math.round(x * 1e6) / 1e6;

/** Every probe slot measured: { train: [note][30,70,110][attack, steady][6], tests: [note][50,90][…], cents }. */
export function measureProbe({ rate, samples }, { offsetMs = 0 } = {}) {
  const train = NOTES.map(() => []), tests = NOTES.map(() => []), cents = [];
  SLOTS.forEach(([n, b], i) => {
    const t = i + 0.125 + offsetMs / 1000;
    let f = frequency(n), best = -Infinity, bestC = 0;
    for (let c = -40; c <= 40; c += 2) {
      const e = norm(measure(samples, rate, t + 0.36, 0.2, f * 2 ** (c / 1200)));
      if (e > best) { best = e; bestC = c; }
    }
    cents.push(bestC);
    f *= 2 ** (bestC / 1200);
    const v = [measure(samples, rate, t + 0.025, 0.065, f), measure(samples, rate, t + 0.36, 0.2, f)];
    if (v[1].reduce((s, x) => s + x, 0) < 1e-5) throw new Error(`Probe ${i + 1} is silent (note ${n}, CC2 ${b}). Check routing, timing and threshold.`);
    (b === 50 || b === 90 ? tests : train)[NOTES.indexOf(n)].push(v);
  });
  return { train: train.map((note) => note.map((pair) => pair.map((h) => h.map(round6)))), tests, cents };
}

/** The voice from a probe render (or the synthetic exercise), and how well it guesses the held-out breath levels. */
export function fitVoice(audio, { offsetMs = 0, source } = {}) {
  const { train, tests, cents } = measureProbe(audio ?? synthetic(), { offsetMs });
  // The held-out levels 50 and 90 guessed halfway between their neighbours, and from 70 alone.
  const error = (guess) => [0, 1].map((phase) => {
    let num = 0, den = 0;
    NOTES.forEach((_, n) => [0, 1].forEach((l) => tests[n][l][phase].forEach((ref, h) => {
      num += Math.abs(guess(n, l)[phase][h] - ref); den += ref;
    })));
    return Math.round((100 * num) / den * 100) / 100;
  });
  const mid = (n, l) => [0, 1].map((p) => train[n][l][p].map((x, h) => (x + train[n][l + 1][p][h]) / 2));
  const report = {
    heldOutCC: [50, 90],
    metric: "sum absolute amplitude error / sum reference amplitudes (%) [attack, steady]",
    interpolation: error(mid),
    fixedCC70: error((n) => train[n][1]),
    measuredCents: cents,
  };
  const voice = {
    source: source ?? (audio ? "probe render" : "Synthetic reed exercise (no WindCore audio)"),
    notes: NOTES, breath: [30, 70, 110],
    axes: "note / CC2 / [attack, steady] / harmonics 1..6",
    amplitudes: train,
  };
  return { voice, report };
}

/**
 * Rank candidate renders of the same probe against a target by fitted dynamics only: one gain trim per
 * candidate, then the mean dB difference across the two windows at the training levels. The pick names a
 * real, editable preset you kept; it does not recover a unique set of parameters.
 */
export function rank(target, candidates, { offsetMs = 0 } = {}) {
  const ref = measureProbe(target, { offsetMs });
  const flat = (x) => x.flat(3);
  const R = flat(ref.train), held = flat(ref.tests);
  const floor = Math.max(...R) * 0.001;
  const results = candidates.map(({ name, audio }) => {
    const m = measureProbe(audio, { offsetMs });
    const A = flat(m.train), B = flat(m.tests);
    const gain = A.reduce((s, a, k) => s + a * R[k], 0) / A.reduce((s, a) => s + a * a, 0);
    // Mean |dB| per window: entries are ordered note, level, window, harmonic.
    const metric = (x, y) => [0, 1].map((p) => {
      const ks = x.map((_, k) => k).filter((k) => Math.floor(k / 6) % 2 === p);
      return ks.reduce((s, k) => s + Math.abs(20 * Math.log10((x[k] * gain + floor) / (y[k] + floor))), 0) / ks.length;
    });
    const fit = metric(A, R), test = metric(B, held);
    return { candidate: name, trimDB: Math.round(20 * Math.log10(Math.max(1e-12, gain)) * 1000) / 1000,
      fitMeanDB: (fit[0] + fit[1]) / 2, fitAttackSustainDB: fit.map((x) => Math.round(x * 1000) / 1000),
      checkAttackSustainDB: test.map((x) => Math.round(x * 1000) / 1000) };
  });
  if (!results.length) throw new Error("Give at least one candidate render.");
  results.sort((a, b) => a.fitMeanDB - b.fitMeanDB);
  return { selectionCC: [30, 70, 110], checkCC: [50, 90], selected: results[0].candidate, results };
}
