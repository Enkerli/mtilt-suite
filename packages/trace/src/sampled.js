// SPDX-License-Identifier: CC0-1.0
/**
 * Score lines played on real recorded instruments, with each part's true pitch curve known.
 *
 * A sample set is a folder of single recorded notes (the CC0 Versilian Community Sample Library: a Steinway B,
 * a tenor saxophone, a saxello). Each note is traced once on its own by the mono tracker, which is within a
 * cent or two on such notes (docs/STRESS_TESTS.md), so its own pitch curve, vibrato and drift included, is
 * known. A score's note is then played from the recorded note nearest in pitch, resampled by the small ratio
 * between them, and its truth is that note's own traced curve times the same ratio. The mix is real
 * instruments' sound (a real reed, real piano strings with their inharmonicity), and the truth carries each
 * note's real nuance, not a synthesiser's.
 *
 * Node only (reads folders). The sample sets themselves are not in the repository: `loadSampleSet` reads them
 * from a VCSL checkout: the folder named by VCSL_DIR, build/vcsl (which tools/train-round.mjs fetches), or Fieldwork's.
 */
import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readWav, mixDown } from "./wav.js";
import { track } from "./track.js";

/** The sets this repository knows: a VCSL folder, the tracker preset that measures its notes, how to play them. */
export const SAMPLE_SETS = {
  piano: { dir: "Chordophones/Zithers/Grand Piano, Steinway B/Sus", pick: /_vl3_/, preset: "any", tuned: true, decay: true, release: 0.12, fMax: 2100 },
  tenor: { dir: "Aerophones/Reed Aerophones/Tenor Saxophone/Vibrato", preset: "sax", release: 0.06 },
  tenorNV: { dir: "Aerophones/Reed Aerophones/Tenor Saxophone/Non-Vibrato", pick: /_vl2_/, preset: "sax", release: 0.06 },
  saxello: { dir: "Aerophones/Reed Aerophones/Saxello/Vibrato", preset: "sax", release: 0.06 },
  saxelloNV: { dir: "Aerophones/Reed Aerophones/Saxello/Non-Vibrato", pick: /_vl2_/, preset: "sax", release: 0.06 },
};

const SR = 48000;
const midiOf = (hz) => 69 + 12 * Math.log2(hz / 440);

/** Linear resampling to `to` Hz. */
function resample(x, from, to) {
  if (from === to) return x;
  const n = Math.floor((x.length * to) / from), y = new Float32Array(n), r = from / to;
  for (let i = 0; i < n; i++) { const p = i * r, k = Math.floor(p), f = p - k; y[i] = (x[k] ?? 0) * (1 - f) + (x[k + 1] ?? 0) * f; }
  return y;
}

/** Where a recorded note starts: its first sample above a fortieth of its peak (−32 dB), less 5 ms. */
function onsetOf(x) {
  let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
  const th = peak / 40;
  for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > th) return Math.max(0, i - 240);
  return 0;
}

/**
 * Reads and measures one sample set. Each note: { file, x (48 kHz, from its onset), hz (traced curve at 4 ms,
 * 0 where unvoiced), midi (its median pitch), rms }. Measurements are cached in `cacheDir` (they take a while).
 */
export function loadSampleSet(name, { vcsl = process.env.VCSL_DIR, cacheDir, seconds = 6 } = {}) {
  const set = SAMPLE_SETS[name];
  if (!set) throw new Error(`no sample set called ${name}`);
  if (!vcsl) throw new Error("no VCSL folder: set VCSL_DIR or pass { vcsl }");
  const dir = join(vcsl, set.dir);
  if (!existsSync(dir)) throw new Error(`no folder ${dir} (fetch VCSL's ${set.dir})`);
  const files = readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".wav") && (!set.pick || set.pick.test(f))).sort();
  const cacheFile = cacheDir && join(cacheDir, `${name}.json`);
  const cache = cacheFile && existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")) : {};
  const notes = [];
  let changed = false;
  for (const f of files) {
    const path = join(dir, f), st = statSync(path), key = `${f}:${st.size}`;
    const w = readWav(readFileSync(path));
    let x = resample(mixDown(w.channels), w.sampleRate, SR);
    x = x.subarray(onsetOf(x), Math.min(x.length, onsetOf(x) + Math.round(seconds * SR)));
    let m = cache[key];
    if (!m) {
      const c = track(x, SR, { preset: set.preset, ...(set.fMax ? { fMax: set.fMax } : {}) });
      const voiced = c.hz.filter((h) => h > 0).map(midiOf).sort((a, b) => a - b);
      m = { hop: c.t[1] - c.t[0], hz: Array.from(c.hz, (h) => Math.round(h * 1000) / 1000), midi: voiced.length ? voiced[voiced.length >> 1] : null };
      cache[key] = m; changed = true;
    }
    if (m.midi == null) continue;
    // a tuned instrument's note measured far from any semitone was measured wrong (a partial taken for it): left out
    if (set.tuned && Math.abs(m.midi - Math.round(m.midi)) > 0.3) continue;
    let e = 0; for (let i = 0; i < Math.min(x.length, SR); i++) e += x[i] * x[i];
    notes.push({ file: f, x, hop: m.hop, hz: Float32Array.from(m.hz), midi: m.midi, rms: Math.sqrt(e / Math.min(x.length, SR)) || 1e-6 });
  }
  if (changed && cacheFile) { mkdirSync(cacheDir, { recursive: true }); writeFileSync(cacheFile, JSON.stringify(cache)); }
  notes.sort((a, b) => a.midi - b.midi);
  return { name, ...set, notes };
}

/** The recorded note nearest `midi`, and how far it was shifted (semitones). */
function nearest(set, midi) {
  let best = null;
  for (const n of set.notes) if (!best || Math.abs(n.midi - midi) < Math.abs(best.midi - midi)) best = n;
  return best;
}

/**
 * Plays score lines ([{ name, notes: [{ t0, t1, midi }] }], lowest first) on sample sets, one set per line
 * (`sets[i]`, or the last for the rest). Returns { x, sampleRate, truths (t → Hz, per line), parts, shifts
 * (the largest shift used, semitones, per line) }.
 */
export function playSampled(ls, sets, { sampleRate = SR, levels, gap = 0.012, seed = 7 } = {}) {
  if (sampleRate !== SR) throw new Error("playSampled renders at 48 kHz");
  let total = 0;
  for (const l of ls) for (const n of l.notes) total = Math.max(total, n.t1);
  const tail = 1.0, len = Math.ceil((total + tail) * SR), x = new Float32Array(len);
  const step = 0.001, truthArr = ls.map(() => new Float32Array(Math.ceil((total + tail) / step)));
  const shifts = [];
  let rnd = seed >>> 0;
  const rand = () => ((rnd = (rnd * 1664525 + 1013904223) >>> 0) / 4294967296);
  ls.forEach((l, v) => {
    const set = sets[Math.min(v, sets.length - 1)], lvl = levels?.[v] ?? 1;
    let maxShift = 0;
    for (const n of l.notes) {
      const s = nearest(set, n.midi), shift = n.midi - s.midi, ratio = 2 ** (shift / 12);
      maxShift = Math.max(maxShift, Math.abs(shift));
      const vel = 0.85 + 0.3 * rand();
      const start = Math.round(n.t0 * SR), held = Math.max(0.05, n.t1 - n.t0 - gap);
      const rel = set.release ?? 0.06, fadeIn = set.decay ? 0.002 : 0.012;
      const dur = Math.min(held + rel, (s.x.length - 2) / SR / ratio);
      const g = (0.12 * vel * lvl) / s.rms;
      for (let i = 0; i < dur * SR; i++) {
        const p = i * ratio, k = Math.floor(p), f = p - k;
        const t = i / SR;
        let env = Math.min(1, t / fadeIn);
        if (t > held) env *= Math.max(0, 1 - (t - held) / rel);
        const y = (s.x[k] * (1 - f) + s.x[k + 1] * f) * env * g;
        if (start + i < len) x[start + i] += y;
      }
      // the truth while the note is held: the recorded note's own curve at the matching moment, times the ratio
      const ta = truthArr[v];
      for (let t = 0; t < Math.min(held, dur); t += step) {
        const j = Math.round((t * ratio) / s.hop), h = s.hz[j] ?? 0;
        const at = Math.round((n.t0 + t) / step);
        if (at < ta.length) ta[at] = h > 0 ? h * ratio : 0;
      }
    }
    shifts.push(maxShift);
  });
  let peak = 0; for (const s of x) peak = Math.max(peak, Math.abs(s));
  for (let i = 0; i < len; i++) x[i] *= 0.5 / (peak || 1);
  const truths = truthArr.map((a) => (t) => a[Math.round(t / step)] ?? 0);
  return { x, sampleRate: SR, truths, parts: ls.length, shifts };
}

/** The default VCSL folder: VCSL_DIR, else a checkout beside this one that Fieldwork's fetch made. */
export function findVcsl() {
  if (process.env.VCSL_DIR) return process.env.VCSL_DIR;
  const repoCopy = new URL("../../../build/vcsl", import.meta.url).pathname;
  for (const d of [repoCopy, "/home/claude/sgossner/vcsl", join(process.env.HOME ?? "", "sgossner/vcsl"), join(process.env.HOME ?? "", "Music/MTILT/Fieldwork/vcsl")]) if (existsSync(join(d, "Chordophones"))) return d;
  return null;
}

