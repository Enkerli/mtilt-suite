// SPDX-License-Identifier: CC0-1.0
/**
 * Modelling a sound into presets: for each engine, the settings that sound
 * most like it, and which engines come closest.
 *
 * A target is a note heard (its pitch, how hard, how long it was held, and
 * what features.js heard). It can come from a recording, from several (one
 * per note, as a sample library has them), or from a Fieldwork study played
 * at a few notes and loudnesses. Fitting across several notes finds a preset
 * that holds up across the keyboard instead of one that fits a single key.
 *
 * The search is an evolution strategy, the kind used for synth matching since
 * Horner, Beauchamp and Haken's FM matching (1993) and still a strong
 * baseline in the recent sound-matching papers: try the engine's presets and
 * a spread of random settings, then keep breeding around the best, widening
 * the steps while it improves and narrowing them when it doesn't. Every step
 * happens in each parameter's 0–1 place (engine.js), so "a small step" means
 * the same thing for a cutoff and a mix.
 *
 * Before trusting a measure to steer, check it: `concordance` asks whether
 * settings further from a sound also measure further from it, engine by
 * engine. The first patch fit in Vane went wrong exactly there.
 */
import { fill, fromUnits, renderNotes, toUnits } from "./engine.js";
import { Rng, Svf, clamp, hzToMidi } from "./dsp.js";
import { distance, heardAs, listen, summarize } from "./features.js";
import { SYNTH_ENGINES, engineById } from "./engines/index.js";

export const MATCH_RATE = 22050;

/** A recording brought to the matcher's rate: a low pass at its Nyquist, then interpolation. */
export function resample(x, from, to = MATCH_RATE) {
  if (from === to) return x;
  let y = x;
  if (to < from) {
    const f = new Svf(from), g = new Svf(from); f.set(to * 0.45, 0.3); g.set(to * 0.45, 0.3);
    y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = g.run(f.run(x[i]));
  }
  const n = Math.floor((y.length * to) / from), out = new Float32Array(n), r = from / to;
  for (let i = 0; i < n; i++) { const p = i * r, j = Math.floor(p), fr = p - j; out[i] = (y[j] ?? 0) + ((y[j + 1] ?? 0) - (y[j] ?? 0)) * fr; }
  return out;
}

/** The pitch of a single note, by YIN on its loudest stretch (Fieldwork's listener). */
export async function guessNote(x, sampleRate) {
  const { analyzeAudio } = await import("../../fieldwork/src/analyze.js");
  const a = analyzeAudio(x, sampleRate);
  const f = a.frames.filter((q) => q.voiced).map((q) => q.f0).sort((p, q) => p - q);
  return f.length ? hzToMidi(f[f.length >> 1]) : null;
}

/** Where the note was let go, guessed from the level: the last moment within 25 dB of its peak. */
export function guessHold(x, sampleRate) {
  const hop = Math.round(sampleRate * 0.01); let peak = 0; const lv = [];
  for (let c = 0; c < x.length; c += hop) { let s = 0; for (let i = c; i < Math.min(x.length, c + hop); i++) s += x[i] * x[i]; const v = Math.sqrt(s / hop); lv.push(v); peak = Math.max(peak, v); }
  let last = 0; for (let i = 0; i < lv.length; i++) if (lv[i] > peak * 0.056) last = i;
  return Math.max(0.15, (last * hop) / sampleRate);
}

/**
 * A target from a recording of one note.
 * @param {{ note?: number, velocity?: number, hold?: number, maxSeconds?: number, label?: string }} opts
 */
export function targetFromAudio(x, sampleRate, { note, velocity = 0.8, hold, maxSeconds = 2.5, label = "" } = {}) {
  let y = resample(x, sampleRate);
  // start at the first sound, end within maxSeconds
  let peak = 0; for (const v of y) peak = Math.max(peak, Math.abs(v));
  let s = 0; while (s < y.length && Math.abs(y[s]) < peak * 0.01) s++;
  y = y.subarray(Math.max(0, s - 32), Math.min(y.length, s + Math.round(maxSeconds * MATCH_RATE)));
  const held = Math.min(hold ?? guessHold(y, MATCH_RATE), maxSeconds * 0.85);
  return { note, velocity, hold: held, seconds: y.length / MATCH_RATE, summary: summarize(listen(y, MATCH_RATE, note), { release: held }), label };
}

/** Targets from any engine and preset (a Fieldwork study, Clair, or another engine's preset) played at a few notes and loudnesses. */
export function targetsFromPreset(engine, params, { notes = [48, 60, 72], velocities = [0.5, 0.9], hold = 0.9, tail = 0.8, assets = null } = {}) {
  const out = [];
  for (const note of notes) for (const velocity of velocities) {
    const x = renderNotes(engine, params, [{ t: 0, dur: hold, n: note, vel: velocity }], { sampleRate: MATCH_RATE, tail, voices: 1, assets });
    out.push({ note, velocity, hold, seconds: x.length / MATCH_RATE, summary: heardAs(x, MATCH_RATE, note, hold), label: `${engine.name} ${note}/${Math.round(velocity * 127)}` });
  }
  return out;
}

/** How far a preset sounds from the targets: the mean distance, and its parts. */
export function scorePreset(engine, params, targets, { assets = null } = {}) {
  let sum = 0; const parts = { colour: 0, movement: 0, level: 0, noise: 0, stretch: 0 };
  for (const t of targets) {
    const x = renderNotes(engine, params, [{ t: 0, dur: t.hold, n: t.note, vel: t.velocity }], { sampleRate: MATCH_RATE, tail: Math.max(0.1, t.seconds - t.hold), voices: 1, assets });
    const d = distance(t.summary, heardAs(x.subarray(0, Math.round(t.seconds * MATCH_RATE)), MATCH_RATE, t.note, t.hold));
    sum += d.total; for (const k of Object.keys(parts)) parts[k] += d[k];
  }
  for (const k of Object.keys(parts)) parts[k] /= targets.length;
  return { total: sum / targets.length, parts };
}

/**
 * The settings of one engine that sound most like the targets.
 * @returns {{ engine: string, params: object, distance: number, parts: object, evals: number, history: number[] }}
 */
export function fitEngine(engine, targets, { budget = 160, seed = 1, start = [], assets = null, onStep = null } = {}) {
  const rng = new Rng(seed), D = engine.params.length;
  const ints = engine.params.map((p) => p.curve === "int");
  const pool = [];
  let evals = 0;
  const history = [];
  const tryU = (u) => {
    const params = fromUnits(engine, u);
    const s = scorePreset(engine, params, targets, { assets });
    evals++;
    const cand = { u: u.slice(), params, distance: s.total, parts: s.parts };
    pool.push(cand); pool.sort((a, b) => a.distance - b.distance); if (pool.length > 12) pool.length = 12;
    history.push(pool[0].distance);
    onStep?.({ engine: engine.id, evals, best: pool[0].distance });
    return cand;
  };
  // 1. what we already know: the defaults, the engine's presets, any starting points given
  const seeds = [fill(engine), ...Object.values(engine.presets ?? {}).map((p) => fill(engine, p)), ...start.map((p) => fill(engine, p))];
  for (const p of seeds) { if (evals >= budget) break; tryU(toUnits(engine, p)); }
  // 2. a spread of random settings
  const spread = Math.min(Math.max(8, 2 * D), Math.floor(budget * 0.3));
  for (let i = 0; i < spread && evals < budget; i++) tryU(Array.from({ length: D }, () => rng.next()));
  // 3. breed around the best, with step sizes that grow on success and shrink on failure
  let sigma = 0.12;
  while (evals < budget) {
    const best = pool[0], mu = Math.min(4, pool.length);
    const mean = new Array(D).fill(0); let ws = 0;
    for (let j = 0; j < mu; j++) { const w = Math.log(mu + 1) - Math.log(j + 1); ws += w; for (let d = 0; d < D; d++) mean[d] += pool[j].u[d] * w; }
    for (let d = 0; d < D; d++) mean[d] /= ws;
    let improved = false;
    for (let c = 0; c < 6 && evals < budget; c++) {
      const from = rng.next() < 0.3 ? best.u : mean;
      const few = rng.next() < 0.35; // sometimes move only a few settings, so one good change isn't drowned by the rest
      const u = from.map((v, d) => {
        if (few && rng.next() > 3 / D) return v;
        if (ints[d] && rng.next() < 0.08) return rng.next();
        return clamp(v + sigma * rng.gauss(), 0, 1);
      });
      const cand = tryU(u);
      if (cand.distance < best.distance - 1e-6) improved = true;
    }
    sigma = clamp(sigma * (improved ? 1.2 : 0.85), 0.01, 0.35);
  }
  const b = pool[0];
  return { engine: engine.id, params: b.params, distance: b.distance, parts: b.parts, evals, history, pool: pool.slice(0, 4).map((x) => x.params) };
}

/**
 * Which engines come closest, and their best settings. Every engine gets a
 * first look; the closest few get the rest of the budget.
 */
export function matchSound(targets, { engines = SYNTH_ENGINES, budget = 160, keep = 4, firstLook = 24, seed = 1, onStep = null } = {}) {
  // an engine with more settings gets a longer first look, so it isn't judged on a few random tries
  const look = (e) => Math.max(firstLook, Object.keys(e.presets ?? {}).length + 1 + 2 * e.params.length);
  const first = engines.map((e, i) => fitEngine(e, targets, { budget: look(e), seed: seed + i, onStep }));
  first.sort((a, b) => a.distance - b.distance);
  const finals = first.slice(0, keep).map((r, i) => fitEngine(engineById[r.engine], targets, { budget: Math.max(firstLook, budget), seed: seed + 100 + i, start: r.pool, onStep }));
  finals.sort((a, b) => a.distance - b.distance);
  return { ranked: finals, glimpsed: first.slice(keep).map((r) => ({ engine: r.engine, distance: r.distance })) };
}

/**
 * Does the measure point the right way for this engine? Random settings are
 * moved by growing amounts; a measure worth steering with finds larger moves
 * further away. Returns Spearman's rank correlation between how far the
 * settings moved and how far they measured (1 = always in order).
 */
export function concordance(engine, { trials = 6, steps = [0.02, 0.05, 0.1, 0.2, 0.4], seed = 3, note = 60 } = {}) {
  const rng = new Rng(seed), pairs = [];
  const target = (params) => targetsFromPreset(engine, params, { notes: [note], velocities: [0.8], hold: 0.6, tail: 0.5 });
  for (let t = 0; t < trials; t++) {
    const u0 = engine.params.map(() => 0.15 + 0.7 * rng.next());
    const ref = target(fromUnits(engine, u0));
    const dir = engine.params.map(() => rng.gauss());
    const norm = Math.hypot(...dir) || 1;
    for (const s of steps) {
      const u = u0.map((v, d) => clamp(v + (s * dir[d] * Math.sqrt(dir.length)) / norm, 0, 1));
      pairs.push([s, scorePreset(engine, fromUnits(engine, u), ref).total]);
    }
  }
  return { engine: engine.id, spearman: spearman(pairs.map((p) => p[0]), pairs.map((p) => p[1])), pairs };
}

export function spearman(a, b) {
  const rank = (v) => { const o = v.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]); const r = new Array(v.length); o.forEach(([, i], k) => { r[i] = k; }); return r; };
  const ra = rank(a), rb = rank(b), n = a.length, ma = (n - 1) / 2;
  let num = 0, da = 0, dbb = 0;
  for (let i = 0; i < n; i++) { num += (ra[i] - ma) * (rb[i] - ma); da += (ra[i] - ma) ** 2; dbb += (rb[i] - ma) ** 2; }
  return num / Math.sqrt(da * dbb || 1);
}
