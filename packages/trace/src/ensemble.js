// SPDX-License-Identifier: CC0-1.0
/**
 * Every voice of an ensemble, one line at a time (the second way of tracing
 * several voices; poly.js is the first).
 *
 * poly.js looks for pitches frame by frame, then joins them into voices. Where
 * two voices share harmonics (a tenor an octave above the bass, a lead a
 * twelfth above), the frame-by-frame search loses the upper one for whole
 * stretches, and the voices can't be joined through the gaps. So this works
 * the other way round, over the whole recording at once:
 *
 * 1. **The most present line.** A harmonic salience map over time (Klapuri's
 *    weights on a whitened spectrum) is searched for the one continuous line
 *    that explains the most of it: a Viterbi path that pays for every cent it
 *    moves between frames, so it follows one voice through its vibrato and
 *    glides rather than hopping between voices.
 * 2. **Take it out.** That line's harmonics are taken out of every frame, each
 *    down to what a smooth envelope of its neighbours says belongs to it, so a
 *    harmonic another voice shares keeps that voice's part.
 * 3. **Again**, for the next most present line, until there are as many lines
 *    as voices asked for. A line found later is held away from lines already
 *    found, so the same voice isn't found twice.
 * 4. **Each line refined** from its own harmonics, leaving out those another
 *    line shares, and the voices put in register order, lowest first.
 *
 * Returns { voices: [curve…] } lowest first, in track()'s form.
 */
import { fft, hzToMidi } from "./dsp.js";
import { assign } from "./poly.js";
import { candFeatures, looSalience, predict, CAND_MODEL } from "./candmodel.js";
import { learnEnvelope, cancelByEnvelope, findHidden } from "./separate.js";

export const ENSEMBLE_DEFAULTS = {
  voices: 4,
  fMin: 55, fMax: 1100,
  hopMs: 10,
  windowMs: 85,
  gridCents: 10,
  maxHz: 5000,
  maxHarmonics: 60,   // enough that a low voice is credited with its harmonics as far up as a high one
  harmonics: 12,       // harmonics read when refining a line
  moveCents: 45,       // a line pays 1 for every this many cents it moves between frames
  maxMoveCents: 350,   // and can't move further than this in one frame without falling silent
  silenceCost: 4,      // the price of falling silent or coming back
  silentBelow: 0.12,   // a line is silent where its salience is under this share of the frame's first line
  awayCents: 60,       // a later line keeps at least this far from lines already found
  extraLines: 2,       // lines looked for beyond the voices asked for (leftover harmonics), before voices are chosen
  ghostCents: 30,      // a line this close to a whole multiple of a stronger one at the same moment…
  ghostWeight: 0.25,   // …counts for this much when voices are chosen (a leftover harmonic, or a real doubling)
  model: true,         // judge candidates with the trained model (src/candmodel.js); false for the rules alone
  missingCost: 1.5,    // with the model: what leaving a voice unfound costs, against a candidate's log-likelihood
  fate: false,         // a line that moves exactly with a lower one, a whole multiple of it, is its harmonic
  fateWindow: 12,      // frames each side over which the two are compared
  fateVibCents: 5,     // the lower line must move at least this much (spread, cents) for the test to say anything
  fateRatio: 0.4,      // the multiple counts as the lower line's harmonic where the two differ by under this share of its movement
  fateWeight: 0.03,    // and then counts for this much
  hidden: 0,           // >0: look for voices hidden on another voice's harmonics (src/separate.js findHidden), at this weight
  hiddenOpts: null,    // options for findHidden
  twinCents: 0,        // two candidates closer than this at one moment: the weaker is a stray beside a voice…
  twinWeight: 0.05,    // …and counts for this much
  separate: 0,         // passes that search again, each line taken out by its own learned tone colour (src/separate.js)
  floorDb: -60,
};

const hann = (n) => Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));

/** Square-root magnitude spectra, one per hop, and each frame's level in dB. */
export function spectraOf(x, sampleRate, { hopMs, windowMs }) {
  let n = 1; while (n < (windowMs / 1000) * sampleRate) n <<= 1;
  const N = 2 * n, w = hann(n), hop = Math.round((hopMs / 1000) * sampleRate);
  const frames = Math.ceil(x.length / hop), mags = [], level = new Float64Array(frames);
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let k = 0; k < frames; k++) {
    re.fill(0); im.fill(0);
    const c = k * hop - (n >> 1);
    let e = 0;
    for (let i = 0; i < n; i++) { const j = c + i; const v = j >= 0 && j < x.length ? x[j] : 0; re[i] = v * w[i]; e += v * v; }
    level[k] = 10 * Math.log10(Math.max(e / n, 1e-24));
    fft(re, im);
    const m = new Float32Array(N / 2);
    for (let b = 0; b < N / 2; b++) m[b] = Math.sqrt(Math.hypot(re[b], im[b]));
    mags.push(m);
  }
  return { mags, level, hop, binHz: sampleRate / N };
}

/** The strongest bin near hz (±tol): { at, mag, hz (between bins, by a parabola on the log) }. */
export function peakNear(mag, binHz, hz, tol) {
  const lo = Math.max(1, Math.floor((hz * (1 - tol)) / binHz)), hi = Math.min(mag.length - 2, Math.ceil((hz * (1 + tol)) / binHz));
  if (hi < lo) return null;
  let b = lo;
  for (let i = lo; i <= hi; i++) if (mag[i] > mag[b]) b = i;
  const a = Math.log(mag[b - 1] + 1e-12), m = Math.log(mag[b] + 1e-12), c = Math.log(mag[b + 1] + 1e-12);
  const den = a - 2 * m + c, off = den < 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / den)) : 0;
  return { at: b, mag: mag[b], hz: (b + off) * binHz };
}

/** Salience of every grid pitch in one (whitened) spectrum. */
export function salienceRow(mag, binHz, grid, o, out) {
  // whitening: what stands above a running mean a third of an octave wide (at least ±250 Hz, so a
  // low voice's widely spaced harmonics aren't taken for the floor)
  const n = mag.length, pre = new Float64Array(n + 1), Y = new Float32Array(n);
  for (let b = 0; b < n; b++) pre[b + 1] = pre[b] + mag[b];
  for (let b = 0; b < n; b++) {
    const r = Math.max(2, Math.round(Math.max(250, 0.12 * b * binHz) / binHz));
    const lo = Math.max(0, b - r), hi = Math.min(n, b + r + 1); Y[b] = Math.max(0, mag[b] - (pre[hi] - pre[lo]) / (hi - lo));
  }
  let top = 0;
  for (let g = 0; g < grid.length; g++) {
    const f0 = grid[g];
    let s = 0;
    for (let h = 1; h <= o.maxHarmonics && h * f0 <= o.maxHz; h++) {
      // a stiff string's partials run sharp of whole multiples (f_h = h·f0·√(1 + B·h²)): with `inharm` (largest B
      // expected) the window reaches up that far
      const up = o.inharm ? Math.sqrt(1 + o.inharm * h * h) : 1;
      const lo = Math.max(1, Math.floor((h * f0 * 0.988) / binHz)), hi = Math.min(n - 1, Math.ceil((h * f0 * 1.012 * up) / binHz));
      let m = 0; for (let b = lo; b <= hi; b++) if (Y[b] > m) m = Y[b];
      s += (m * (f0 + 27)) / (h * f0 + 320);
    }
    out[g] = s; if (s > top) top = s;
  }
  return top;
}

/** The best continuous line through a salience map: grid index per frame, or -1 where silent. */
function bestLine(S, frames, G, o, gridCents, forbid) {
  const J = Math.max(1, Math.round(o.maxMoveCents / gridCents));
  const step = gridCents / o.moveCents;
  const pen = Float64Array.from({ length: J + 1 }, (_, d) => d * step);
  let prev = new Float64Array(G + 1), cur = new Float64Array(G + 1);
  const back = new Int16Array(frames * (G + 1));
  const em = (k, g) => (forbid && forbid(k, g) ? -1e9 : Math.log(S[k * G + g] + 1e-3));
  for (let g = 0; g < G; g++) prev[g] = em(0, g);
  prev[G] = Math.log(1e-3) + 1; // silent
  for (let k = 1; k < frames; k++) {
    let bestPrev = -Infinity, argPrev = 0;
    for (let g = 0; g < G; g++) if (prev[g] > bestPrev) { bestPrev = prev[g]; argPrev = g; }
    for (let g = 0; g < G; g++) {
      let best = prev[G] - o.silenceCost, arg = G;
      const lo = Math.max(0, g - J), hi = Math.min(G - 1, g + J);
      for (let p = lo; p <= hi; p++) { const v = prev[p] - pen[Math.abs(p - g)]; if (v > best) { best = v; arg = p; } }
      cur[g] = best + em(k, g); back[k * (G + 1) + g] = arg;
    }
    // silent: stays silent, or falls silent from the best line
    const stay = prev[G], fall = bestPrev - o.silenceCost;
    cur[G] = (stay >= fall ? stay : fall) + Math.log(o.silentBelow * 0.5 + 1e-3);
    back[k * (G + 1) + G] = stay >= fall ? G : argPrev;
    const t = prev; prev = cur; cur = t;
  }
  let s = 0; for (let g = 1; g <= G; g++) if (prev[g] > prev[s]) s = g;
  const path = new Int32Array(frames);
  for (let k = frames - 1; k >= 0; k--) { path[k] = s === G ? -1 : s; if (k > 0) s = back[k * (G + 1) + s]; }
  return path;
}

/** Take a line's harmonics out of a spectrum, each down to what its neighbours say is its own. */
export function cancel(mag, binHz, f0, o) {
  const H = Math.min(o.maxHarmonics * 2, Math.floor(o.maxHz / f0)), amps = [];
  for (let h = 1; h <= H; h++) {
    const up = o.inharm ? Math.sqrt(1 + o.inharm * h * h) : 1;
    amps.push(peakNear(mag, binHz, h * f0 * (1 + up) / 2, 0.015 + (up - 1) / 2));
  }
  for (let h = 1; h <= H; h++) {
    const p = amps[h - 1]; if (!p) continue;
    const nb = [amps[h - 2], amps[h]].filter(Boolean).map((q) => q.mag);
    const env = nb.length ? nb.reduce((s, v) => s + v, 0) / nb.length : p.mag;
    const take = Math.min(p.mag, (o.cancelFactor ?? 1.1) * env);
    // as wide as vibrato spreads a high harmonic over the window (about ±2%)
    const wide = Math.max(4, Math.ceil((0.02 * h * f0) / binHz));
    for (let b = Math.max(0, p.at - wide); b <= Math.min(mag.length - 1, p.at + wide); b++) mag[b] = Math.max(0, mag[b] - take * (mag[b] / Math.max(p.mag, 1e-12)));
  }
}

/** A line's pitch from its own harmonics (those no other line shares), weighted median of f_h / h. */
function refine(mag, binHz, hz, others, H) {
  const ests = [];
  for (let h = 1; h <= H; h++) {
    const target = h * hz;
    if (target > binHz * mag.length * 0.9) break;
    if (others.some((q) => { for (let g = 1; g <= H; g++) if (Math.abs(1200 * Math.log2((g * q) / target)) < 35) return true; return false; })) continue;
    const p = peakNear(mag, binHz, target, 0.01);
    if (p) ests.push({ f0: p.hz / h, w: p.mag });
  }
  if (!ests.length) return hz;
  ests.sort((a, b) => a.f0 - b.f0);
  const total = ests.reduce((s, e) => s + e.w, 0);
  let acc = 0;
  for (const e of ests) { acc += e.w; if (acc >= total / 2) return Math.abs(1200 * Math.log2(e.f0 / hz)) < 30 ? e.f0 : hz; }
  return hz;
}

/** Trace every voice of an ensemble (the number of voices given). */
export function trackEnsemble(x, sampleRate, opts = {}) {
  const o = { ...ENSEMBLE_DEFAULTS, ...opts };
  const { mags, level, hop, binHz } = spectraOf(x, sampleRate, o);
  const frames = mags.length;
  const grid = []; for (let c = 0; ; c += o.gridCents) { const f = o.fMin * 2 ** (c / 1200); if (f > o.fMax) break; grid.push(f); }
  const G = grid.length;
  let peak = -Infinity; for (const l of level) peak = Math.max(peak, l);
  const gate = Math.max(o.floorDb, peak - 50);
  const S = new Float32Array(frames * G), row = new Float32Array(G);
  const firstTop = new Float32Array(frames);
  const nLines = o.lines ?? o.voices + o.extraLines;
  const away = o.awayCents / o.gridCents;
  // one search: the most present line, take it out, again. `known` (the lines of an earlier search) lets each
  // line be taken out by its own tone colour, learned where no other line shares its harmonics.
  const search = (known) => {
    const work = mags.map((m) => Float32Array.from(m)), lines = [];
    for (let v = 0; v < nLines; v++) {
      for (let k = 0; k < frames; k++) {
        if (level[k] < gate) { S.fill(0, k * G, (k + 1) * G); continue; }
        salienceRow(work[k], binHz, grid, o, row);
        if (v === 0 && !known) { let t = 0; for (const s of row) t = Math.max(t, s); firstTop[k] = t || 1; }
        for (let g = 0; g < G; g++) S[k * G + g] = row[g] / firstTop[k];
      }
      const forbid = lines.length ? (k, g) => lines.some((L) => L.idx[k] >= 0 && Math.abs(L.idx[k] - g) < away) : null;
      const idx = bestLine(S, frames, G, o, o.gridCents, forbid);
      const hz = new Float32Array(frames), sal = new Float32Array(frames);
      for (let k = 0; k < frames; k++) {
        if (idx[k] < 0 || S[k * G + idx[k]] < o.silentBelow) { idx[k] = -1; continue; }
        hz[k] = grid[idx[k]]; sal[k] = S[k * G + idx[k]];
      }
      if (!known) { for (let k = 0; k < frames; k++) if (hz[k] > 0) cancel(work[k], binHz, hz[k], o); }
      else {
        // the other pitches at each moment: this search's lines so far, and the earlier search's lines that aren't this one
        const others = (k) => {
          const out = [];
          for (const L of lines) if (L.hz[k] > 0) out.push(L.hz[k]);
          for (const L of known) if (L.hz[k] > 0 && !(hz[k] > 0 && Math.abs(1200 * Math.log2(L.hz[k] / hz[k])) < o.awayCents)) out.push(L.hz[k]);
          return out;
        };
        const E = learnEnvelope(mags, binHz, hz, others, o);
        for (let k = 0; k < frames; k++) if (hz[k] > 0) cancelByEnvelope(work[k], binHz, hz[k], E, k, others(k), o);
      }
      lines.push({ idx, hz, sal });
    }
    return lines;
  };
  let lines = search(null);
  for (let p = 0; p < o.separate; p++) lines = search(lines);
  // which voice each pitch belongs to: the lines found are pitches, frame by frame; voices are kept in
  // register order through them (poly.js's assignment), so a line that slipped from one voice to
  // another at a chord change doesn't carry a voice with it
  if (o.linesOnly) return { lines: lines.map((L) => L.hz) };
  if (o.debug) o.debug.lines = lines;
  const ghostAny = o.ghostAny ?? [];
  const ghost = (c, all) => all.some((d) => d !== c && d.hz < c.hz && [2, 3, 4, 5, 6, 7, 8].some((h) => (h <= 6 && d.salience > c.salience) || ghostAny.includes(h) ? Math.abs(1200 * Math.log2(c.hz / (h * d.hz))) < o.ghostCents : false));
  // common fate: each line's pitch, refined between grid steps, so its movement can be compared with others'
  const fine = o.fate ? lines.map((L) => Float32Array.from(L.hz, (h, k) => (h > 0 ? refine(mags[k], binHz, h, [], 6) : 0))) : null;
  const follows = (i, j, k) => {
    // does line i move with line j (lower) around frame k, at a whole multiple of it?
    const a = fine[i], b = fine[j];
    const r0 = a[k] / b[k], h = Math.round(r0);
    if (h < 2 || h > 8 || Math.abs(1200 * Math.log2(r0 / h)) > o.ghostCents) return false;
    const d = [], m = [];
    for (let q = Math.max(0, k - o.fateWindow); q <= Math.min(frames - 1, k + o.fateWindow); q++) {
      if (!(a[q] > 0 && b[q] > 0) || Math.round(a[q] / b[q]) !== h) continue;
      d.push(1200 * Math.log2(a[q] / (h * b[q]))); m.push(1200 * Math.log2(b[q]));
    }
    if (d.length < o.fateWindow) return false;
    const sd = (v) => { const mu = v.reduce((s, x) => s + x, 0) / v.length; return Math.sqrt(v.reduce((s, x) => s + (x - mu) ** 2, 0) / v.length); };
    const mv = sd(m);
    return mv >= o.fateVibCents && sd(d) < o.fateRatio * mv;
  };
  // what only each line explains: its salience once every other line at that moment is taken out of the
  // original spectrum (so the order the lines were found in doesn't decide which keeps a shared harmonic)
  if (o.loo) {
    const one = new Float32Array(1);
    for (let k = 0; k < frames; k++) {
      const idx = lines.map((L, i) => i).filter((i) => lines[i].hz[k] > 0);
      if (idx.length < 2) continue;
      for (const i of idx) {
        const m = Float32Array.from(mags[k]);
        for (const j of idx) if (j !== i) cancel(m, binHz, lines[j].hz[k], o);
        salienceRow(m, binHz, [lines[i].hz[k]], o, one);
        const u = one[0] / firstTop[k], a = o.looMix ?? 1;
        lines[i].sal[k] = Math.pow(Math.max(u, 1e-6), a) * Math.pow(Math.max(lines[i].sal[k], 1e-6), 1 - a);
      }
    }
  }
  // a learned judge of each pitch (src/candmodel.js): trained on CC0 scores played by real instruments, it
  // says how likely a line's pitch at a moment is a voice rather than a leftover harmonic or a stray
  if (o.model === true) o.model = CAND_MODEL ?? false;
  const judge = o.model || o.collect;
  const looSal = judge ? looSalience(lines, mags, binHz, firstTop, frames, o) : null;
  const cands = Array.from({ length: frames }, (_, k) => {
    const idx = lines.map((L, i) => i).filter((i) => lines[i].hz[k] > 0);
    const here = idx.map((i) => ({ i, hz: lines[i].hz[k], salience: lines[i].sal[k] }));
    if (judge) {
      const fs = here.map((c) => candFeatures(k, c, here, lines, looSal, mags[k], binHz, level[k] - peak, frames));
      if (o.collect) here.forEach((c, j) => o.collect.push({ k, hz: c.hz, f: fs[j] }));
      if (o.model) return here.map((c, j) => ({ hz: c.hz, salience: Math.max(1e-4, predict(o.model, fs[j])) })).sort((a, b) => a.hz - b.hz);
    }
    return here.map((c) => {
      let w = ghost(c, here) ? o.ghostWeight : 1;
      if (o.fate && here.some((d) => d.hz < c.hz && follows(c.i, d.i, k))) { w = Math.min(w, o.fateWeight); if (o.debug) (o.debug.fated ??= new Set()).add(c.i * 1e6 + k); }
      return { hz: c.hz, salience: c.salience * w };
    }).sort((a, b) => a.hz - b.hz);
  });
  if (o.twinCents > 0) {
    // two pitches this close at one moment are one voice whose harmonics spread past what was taken out (vibrato
    // over the window), not two: the weaker counts for little
    for (const row of cands) for (let i = 0; i + 1 < row.length; i++) {
      const a = row[i], b = row[i + 1];
      if (Math.abs(1200 * Math.log2(b.hz / a.hz)) < o.twinCents) (a.salience < b.salience ? a : b).salience *= o.twinWeight;
    }
  }
  const assignOpts = { missing: o.model ? o.missingCost : 6, leapCap: o.leapCap ?? Infinity };
  let paths = assign(cands, o.voices, o.jumpCents ?? 250, assignOpts);
  if (o.hidden > 0) {
    // voices hidden on the chosen voices' harmonics: added as candidates where they hold, and the voices chosen again
    const vs = Array.from({ length: o.voices }, (_, v) => Float32Array.from(paths, (row) => row[v] || 0));
    const heard = (k) => lines.map((L) => L.hz[k]).filter((h) => h > 0);
    const found = findHidden(mags, binHz, vs, { ...o, heard: o.hiddenOpts?.useHeard ? heard : null, ...(o.hiddenOpts ?? {}) });
    if (o.debug) o.debug.hidden = found;
    if (found.length) {
      for (let k = 0; k < frames; k++) {
        for (const H of found) {
          if (!(H.hz[k] > 0)) continue;
          const sal = o.hidden * H.conf[k];
          const near = cands[k].find((c) => Math.abs(1200 * Math.log2(c.hz / H.hz[k])) < 50);
          if (near) near.salience = Math.max(near.salience, sal);
          else cands[k].push({ hz: H.hz[k], salience: sal });
        }
        cands[k].sort((a, b) => a.hz - b.hz);
      }
      paths = assign(cands, o.voices, o.jumpCents ?? 250, assignOpts);
    }
  }
  const out = Array.from({ length: o.voices }, () => new Float32Array(frames));
  for (let k = 0; k < frames; k++) {
    const row = paths[k];
    for (let v = 0; v < o.voices; v++) if (row[v] > 0) out[v][k] = refine(mags[k], binHz, row[v], row.filter((h, j) => j !== v && h > 0), o.harmonics);
  }
  const t = Float64Array.from({ length: frames }, (_, k) => (k * hop) / sampleRate);
  return {
    lines: lines.map((L) => L.hz),
    voices: out.map((hz) => ({ sampleRate, hop, fMin: o.fMin, fMax: o.fMax, t, hz, prob: Float32Array.from(hz, (f) => (f > 0 ? 1 : 0)), db: Float32Array.from(level) })),
  };
}
