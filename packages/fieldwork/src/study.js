// SPDX-License-Identifier: CC0-1.0
/**
 * A sound study: what Fieldwork learns of a sound from recordings of it, as a
 * patch the suite can play, edit and explain.
 *
 * It is not a black box that copies audio. Every number in a study is one a
 * musicker can point at and change: how strong each harmonic is, how the
 * noise sits under them, how fast a note starts and fades, how the sound gets
 * brighter as it gets louder, its vibrato, how it slides from note to note.
 * The articulations (attack, legato, release, swell, staccato) come from the
 * notes it heard, and the voice in voice.js plays them back.
 *
 * Sources are recordings already analysed (analyze.js), each with what is
 * known about it: who made it, its licence, which route it travels (open or
 * private, catalogue.js), and when it is a sampled note, its velocity or
 * dynamic marking.
 */
import { BANDS, HARMONICS, analyzeAudio, findNotes } from "./analyze.js";
import { db, fitLine, hzToMidi, median } from "./dsp.js";

export const STUDY_FORMAT = "fieldwork-study";
export const STUDY_V = 1;

const DYNAMICS = { ppp: 16, pp: 33, p: 49, mp: 64, mf: 80, f: 96, ff: 112, fff: 127 };

/** Velocity from what a source says of itself: a velocity, a dynamic marking, or nothing. */
export function velocityOf(meta = {}) {
  if (typeof meta.velocity === "number") return meta.velocity;
  const d = String(meta.dynamic ?? "").toLowerCase();
  return DYNAMICS[d] ?? null;
}

/**
 * Listen to one recording: analyse it, find its notes, and (for strings that
 * stretch their harmonics) listen again with the stretch accounted for.
 * @param {Float32Array} samples @param {number} sampleRate @param {object} [meta]
 */
export function listen(samples, sampleRate, meta = {}) {
  let analysis = analyzeAudio(samples, sampleRate, meta.analysis ?? {});
  let notes = findNotes(analysis);
  const B = estimateInharmonicity(analysis, notes);
  if (B > 5e-5) {
    analysis = analyzeAudio(samples, sampleRate, { ...(meta.analysis ?? {}), inharmonicity: B });
    notes = findNotes(analysis);
  }
  analysis.inharmonicity = B;
  return { analysis, notes, meta, samples, sampleRate };
}

/** B in f_k = k·f1·√(1 + B·k²), from the measured peaks (0 for a sound whose harmonics line up). */
export function estimateInharmonicity(analysis, notes) {
  const per = [];
  for (const n of notes) {
    if (n.pitch === null) continue;
    let sxy = 0, sxx = 0;
    for (let i = n.start; i < n.end; i++) {
      const f = analysis.frames[i];
      if (!f.voiced || !(f.harmHz[0] > 0)) continue;
      const f1 = f.harmHz[0], top = f.harm[0];
      for (let k = 3; k <= HARMONICS; k++) {
        const hz = f.harmHz[k - 1];
        if (!(hz > 0) || f.harm[k - 1] < top - 50) continue;
        const y = (hz / (k * f1)) ** 2 - 1, x = k * k;
        if (Math.abs(y) > 0.3) continue;
        sxy += x * y; sxx += x * x;
      }
    }
    if (sxx > 0) per.push(sxy / sxx);
  }
  const B = per.length ? median(per) : 0;
  return B > 1e-5 ? Math.min(B, 0.01) : 0;
}

/** dB/octave: the slope of the harmonic levels against log2(k), the simplest measure of brightness. */
export function tiltOf(harm, upTo = 16) {
  const xs = [], ys = [];
  const top = Math.max(...harm.slice(0, upTo));
  for (let k = 1; k <= upTo; k++) {
    const v = harm[k - 1];
    if (v <= top - 70) continue;
    xs.push(Math.log2(k)); ys.push(v);
  }
  return xs.length >= 3 ? fitLine(xs, ys).slope : NaN;
}

const harmRms = (harm) => { let s = 0; for (const v of harm) if (v > -110) s += (10 ** (v / 20)) ** 2 / 2; return db(Math.sqrt(s)); };

/**
 * What one note tells: its envelope, its harmonics in the middle and at the
 * start, its noise, vibrato and scoop. Frames are those of the note itself.
 */
export function measureNote(analysis, note) {
  const { frames, hopSeconds } = analysis;
  const fr = frames.slice(note.start, note.end);
  const level = fr.map((f) => f.db);
  // The attack ends at the first frame within 3 dB of the loudest that has stopped rising quickly;
  // the peak is the loudest frame in the 0.1 s after that (a later swell is the body, not the attack).
  const maxDb = Math.max(...level), look = Math.max(2, Math.round(0.02 / hopSeconds));
  let attackEnd = 0;
  while (attackEnd < level.length - 1 && !(level[attackEnd] >= maxDb - 3 && (level[Math.min(level.length - 1, attackEnd + look)] - level[attackEnd]) < 1.5)) attackEnd++;
  let peakAt = attackEnd;
  for (let i = attackEnd; i < Math.min(level.length, attackEnd + Math.round(0.1 / hopSeconds)); i++) if (level[i] > level[peakAt]) peakAt = i;
  const peakDb = level[peakAt];
  // attack time: from the first frame above peak − 30 dB to the first within 1 dB of the peak
  let a0 = 0; while (a0 < peakAt && level[a0] < peakDb - 30) a0++;
  let a1 = a0; while (a1 < peakAt && level[a1] < peakDb - 1) a1++;
  const attack = Math.max(0.002, (a1 - a0) * hopSeconds);
  // body: from the peak to where the release starts (the last frame within 6 dB of the body's level)
  const bodyFrom = peakAt + 1;
  let relFrom = level.length - 1;
  const lateLevel = median(level.slice(Math.floor(level.length * 0.5), Math.floor(level.length * 0.8)));
  while (relFrom > bodyFrom && level[relFrom] < lateLevel - 6) relFrom--;
  const body = []; for (let i = bodyFrom; i <= relFrom; i++) body.push(i);
  const line = fitLine(body.map((i) => i * hopSeconds), body.map((i) => level[i]));
  const struck = body.length * hopSeconds > 0.15 && line.slope < -6 && line.r2 > 0.6;
  let decay, sustain, t60 = null;
  if (struck) {
    t60 = Math.min(30, -60 / line.slope);
    decay = t60 / 6.9;             // as a time constant (seconds to fall to 1/e)
    sustain = 0;
  } else {
    const mid = body.length ? median(body.map((i) => level[i])) : peakDb;
    sustain = Math.min(1, 10 ** ((mid - peakDb) / 20));
    let d = bodyFrom; while (d < relFrom && level[d] > mid + 1) d++;
    decay = Math.max(0.005, (d - peakAt) * hopSeconds);
  }
  // release: the fall after the body, as the time to drop 30 dB (doubled for 60)
  const tail = level.slice(relFrom);
  let release = 0.12;
  if (tail.length > 3) {
    const tl = fitLine(tail.map((_, i) => i * hopSeconds), tail);
    if (tl.slope < -10) release = Math.min(4, Math.max(0.01, -30 / tl.slope / 2.3));
  }
  // spectra: the middle of the body (sustain) and the attack
  const pick = (from, to) => fr.slice(Math.max(0, from), Math.max(Math.max(0, from) + 1, to)).filter((f) => f.voiced);
  const midFrames = pick(bodyFrom + Math.round((relFrom - bodyFrom) * 0.2), bodyFrom + Math.round((relFrom - bodyFrom) * 0.7));
  const attackFrames = pick(a0, Math.max(a1 + 1, a0 + Math.round(0.03 / hopSeconds)));
  const medHarm = (fs) => {
    const out = new Float32Array(HARMONICS).fill(-120);
    if (!fs.length) return out;
    for (let k = 0; k < HARMONICS; k++) out[k] = median(fs.map((f) => f.harm[k]));
    return out;
  };
  const medNoise = (fs) => BANDS.map((_, b) => (fs.length ? median(fs.map((f) => f.noise[b])) : -120));
  const harm = medHarm(midFrames.length ? midFrames : fr.filter((f) => f.voiced));
  const harmAttack = medHarm(attackFrames.length ? attackFrames : midFrames);
  const ref = harmRms(harm);
  const rel = (h) => Array.from(h, (v) => (v > -110 ? v - ref : -120));
  const noiseMid = medNoise(midFrames.length ? midFrames : fr).map((v) => v - ref);
  const noiseAttack = medNoise(fr.slice(a0, Math.max(a1 + 1, a0 + 2))).map((v) => v - ref);
  // how each harmonic fades through a struck note, in dB per second
  let harmDecay = null;
  if (struck) {
    harmDecay = [];
    for (let k = 0; k < HARMONICS; k++) {
      const xs = [], ys = [];
      for (const i of body) { const v = fr[i].harm[k]; if (fr[i].voiced && v > -100) { xs.push(i * hopSeconds); ys.push(v); } }
      harmDecay.push(xs.length > 4 ? Math.min(0, fitLine(xs, ys).slope) : null);
    }
  }
  // vibrato and scoop, from the pitch track
  const pitch = note.pitch;
  const cents = fr.map((f) => (f.voiced && pitch !== null ? (hzToMidi(f.f0) - pitch) * 100 : null));
  const vib = vibratoOf(cents.slice(bodyFrom, relFrom), hopSeconds);
  const firstVoiced = cents.findIndex((c) => c !== null);
  let scoop = 0, settle = 0;
  if (!note.legatoIn && firstVoiced >= 0) {
    scoop = median(cents.slice(firstVoiced, firstVoiced + 3).filter((c) => c !== null));
    let s = firstVoiced; while (s < cents.length && (cents[s] === null || Math.abs(cents[s]) > 15)) s++;
    settle = (s - firstVoiced) * hopSeconds;
  }
  // brightness against loudness, frame by frame through the note
  const tiltPairs = [];
  for (const f of fr) { if (!f.voiced) continue; const t = tiltOf(Array.from(f.harm)); if (Number.isFinite(t)) tiltPairs.push([f.db, t]); }
  return {
    pitch, t0: note.t0, seconds: note.t1 - note.t0, legatoIn: note.legatoIn, peakDb,
    envelope: { attack, decay, sustain, release, t60 }, kind: struck ? "struck" : "sustained",
    harm: rel(harm), attackDelta: rel(harmAttack).map((v, k) => (v > -110 && harm[k] > -110 ? v - (harm[k] - ref) : 0)),
    noise: noiseMid, noiseAttack, harmDecay, vibrato: vib, scoop: { cents: scoop || 0, seconds: settle }, tiltPairs,
  };
}

/** Rate (Hz), depth (cents) and when it sets in, from a stretch of cents around the note's pitch. */
export function vibratoOf(cents, hopSeconds) {
  const vals = cents.map((c) => (c === null ? 0 : c));
  const n = vals.length;
  if (n * hopSeconds < 0.4) return { rate: 0, depth: 0, delay: 0 };
  // remove the slow drift with a 0.3 s moving average
  const w = Math.max(3, Math.round(0.3 / hopSeconds)), det = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0, c = 0;
    for (let j = Math.max(0, i - (w >> 1)); j < Math.min(n, i + (w >> 1) + 1); j++) { s += vals[j]; c++; }
    det[i] = vals[i] - s / c;
  }
  let cross = 0, sq = 0;
  for (let i = 1; i < n; i++) { if ((det[i - 1] < 0) !== (det[i] < 0)) cross++; sq += det[i] * det[i]; }
  const rate = cross / 2 / (n * hopSeconds), depth = Math.sqrt(2 * sq / n);
  if (rate < 3 || rate > 9 || depth < 6) return { rate: 0, depth: 0, delay: 0 };
  // delay: when a 0.2 s running depth first reaches half the overall depth
  const r = Math.max(2, Math.round(0.2 / hopSeconds));
  let delay = 0;
  for (let i = r; i < n; i++) {
    let s = 0; for (let j = i - r; j < i; j++) s += det[j] * det[j];
    if (Math.sqrt(2 * s / r) > depth / 2) { delay = (i - r) * hopSeconds; break; }
  }
  return { rate, depth, delay };
}

/** How long a legato move takes: from leaving the old pitch to reaching the new (seconds). */
export function glideOf(analysis, prev, next) {
  if (prev.pitch === null || next.pitch === null) return null;
  const { frames, hopSeconds } = analysis;
  let leave = next.start, arrive = next.start;
  for (let i = next.start; i > prev.start; i--) { const f = frames[i]; if (f.voiced && Math.abs(hzToMidi(f.f0) - prev.pitch) < 0.2) { leave = i; break; } }
  for (let i = next.start; i < next.end; i++) { const f = frames[i]; if (f.voiced && Math.abs(hzToMidi(f.f0) - next.pitch) < 0.2) { arrive = i; break; } }
  return Math.max(0, (arrive - leave) * hopSeconds);
}

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const avgArrays = (arrs) => arrs[0].map((_, k) => mean(arrs.map((a) => a[k]).filter((v) => v !== null && v > -110)) || -120);

/**
 * Learn a study from listened sources.
 * @param {Array<{analysis, notes, meta}>} sources from listen()
 * @param {{ name?: string }} [opts]
 */
export function learnStudy(sources, { name = "Study" } = {}) {
  const measured = [];
  const glides = [];
  for (const src of sources) {
    // When the source says which note it holds (a sampled note, a probe passage), keep only that note.
    const want = typeof src.meta.note === "number" ? src.meta.note : null;
    const notes = src.notes.filter((n) => n.pitch !== null && n.t1 - n.t0 >= 0.1 && (want === null || Math.abs(n.pitch - want) < 0.8));
    for (let i = 0; i < notes.length; i++) {
      const m = measureNote(src.analysis, notes[i]);
      m.velocity = velocityOf(src.meta);
      m.articulation = src.meta.articulation ?? null;
      m.weight = weightOf(src.meta);
      measured.push(m);
      if (notes[i].legatoIn && i > 0) { const g = glideOf(src.analysis, notes[i - 1], notes[i]); if (g !== null) glides.push(g); }
    }
  }
  if (!measured.length) throw new Error("no pitched notes long enough to learn from (at least 0.1 s each)");
  // Velocity where the source didn't say: from loudness, the loudest note heard as 112.
  const loudest = Math.max(...measured.map((m) => m.peakDb));
  for (const m of measured) if (m.velocity === null) m.velocity = Math.max(20, Math.min(127, 112 + (m.peakDb - loudest) * 2));
  // Zones: one per semitone heard, from its notes.
  const byKey = new Map();
  for (const m of measured) { const k = Math.round(m.pitch); if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(m); }
  const zones = [...byKey.entries()].sort((a, b) => a[0] - b[0]).map(([key, all]) => {
    // A zone's sound comes from its plain notes: started fresh, long enough, not a swell or a staccato.
    // Slurred, short and swelled notes teach glide, release and brightness instead.
    const plain = all.filter((m) => !m.legatoIn && m.seconds >= 0.25 && m.articulation !== "swell" && m.articulation !== "staccato");
    const ms = plain.length ? plain : all;
    const env = (f) => median(ms.map((m) => m.envelope[f]));
    const decays = ms.map((m) => m.harmDecay).filter(Boolean);
    return {
      note: key,
      pitch: median(ms.map((m) => m.pitch)),
      notes: plain.length,
      velocity: median(ms.map((m) => m.velocity)),
      levelDb: median(ms.map((m) => m.peakDb)),
      kind: ms.filter((m) => m.kind === "struck").length * 2 > ms.length ? "struck" : "sustained",
      envelope: { attack: env("attack"), decay: env("decay"), sustain: env("sustain"), release: env("release") },
      harm: round(avgArrays(ms.map((m) => m.harm)), 1),
      attackDelta: round(avgArrays(ms.map((m) => m.attackDelta.map((v) => (v === 0 ? null : v)))).map((v) => (v === -120 ? 0 : v)), 1),
      noise: round(avgArrays(ms.map((m) => m.noise)), 1),
      noiseAttack: round(avgArrays(ms.map((m) => m.noiseAttack)), 1),
      harmDecay: decays.length ? round(decays[0].map((_, k) => mean(decays.map((d) => d[k]).filter((v) => v !== null)) || 0), 2) : null,
    };
  });
  // What holds across the whole range.
  const pairs = measured.flatMap((m) => m.tiltPairs);
  const tl = fitLine(pairs.map((p) => p[0]), pairs.map((p) => p[1]));
  const vibs = measured.map((m) => m.vibrato).filter((v) => v.rate > 0);
  const scoops = measured.filter((m) => !m.legatoIn).map((m) => m.scoop);
  const vels = measured.map((m) => m.velocity), peaks = measured.map((m) => m.peakDb);
  const lv = fitLine(vels, peaks);
  const atk = fitLine(vels, measured.map((m) => Math.log(m.envelope.attack)));
  const B = median(sources.map((s) => s.analysis.inharmonicity ?? 0));
  const judged = measured.filter((m) => !m.legatoIn && m.seconds >= 0.4 && m.articulation !== "swell");
  const struckShare = (judged.length ? judged : measured).filter((m) => m.kind === "struck").length / (judged.length || measured.length);
  const study = {
    format: STUDY_FORMAT, formatVersion: STUDY_V, name,
    kind: struckShare > 0.5 ? "struck" : "sustained",
    range: { low: zones[0].note, high: zones[zones.length - 1].note },
    heard: { notes: measured.length, sources: sources.length, seconds: round1(sum(sources.map((s) => s.analysis.seconds))) },
    zones,
    brightness: {
      // dB per octave of harmonics for each dB louder: how much brighter the sound gets as it gets louder
      perDb: Number.isFinite(tl.slope) && pairs.length > 20 && tl.r2 > 0.05 ? round1(tl.slope * 100) / 100 : 0,
      fit: round1(tl.r2 * 100) / 100,
    },
    inharmonicity: B,
    vibrato: vibs.length ? { rate: round1(median(vibs.map((v) => v.rate))), depth: round1(median(vibs.map((v) => v.depth))), delay: round1(median(vibs.map((v) => v.delay)) * 100) / 100 } : { rate: 0, depth: 0, delay: 0 },
    scoop: scoops.length ? { cents: round1(median(scoops.map((s) => s.cents))), seconds: round1(median(scoops.map((s) => s.seconds)) * 1000) / 1000 } : { cents: 0, seconds: 0 },
    glide: glides.length ? round1(median(glides) * 1000) / 1000 : 0.06,
    dynamics: {
      // dB louder for each step of velocity, when the sources spread across dynamics
      dbPerVelocity: lv.r2 > 0.3 && lv.slope > 0 ? round1(lv.slope * 1000) / 1000 : 0.3,
      // how the attack shortens with velocity (natural-log seconds per velocity step)
      attackPerVelocity: atk.r2 > 0.3 ? Math.round(atk.slope * 10000) / 10000 : 0,
    },
    controls: { brightness: 0, breath: 0, attack: 0, release: 0, vibrato: 0, stretch: 0 },
    learnedFrom: sources.map((s) => ({ id: s.meta.id ?? null, title: s.meta.title ?? null, licence: s.meta.licence ?? null, route: s.meta.route ?? null })),
    // who made the recordings: CC0 asks nothing, but saying so is what a good source deserves
    credits: [...new Set(sources.map((s) => [s.meta.sourceName, s.meta.credit].filter(Boolean).join(": ")).filter(Boolean))],
  };
  return study;
}

function weightOf(meta = {}) {
  const r = (meta.ratings ?? []).filter((x) => x.on === "sound" || x.on === "overall");
  return r.length ? mean(r.map((x) => x.value)) / 3 : 1;
}
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const round1 = (x) => Math.round(x * 10) / 10;
const round = (arr, d) => arr.map((v) => Math.round(v * 10 ** d) / 10 ** d);

/** The zone(s) to play note n from, with weights: the two nearest by pitch. */
export function zonesFor(study, n) {
  const z = study.zones;
  if (n <= z[0].pitch) return [[z[0], 1]];
  if (n >= z[z.length - 1].pitch) return [[z[z.length - 1], 1]];
  let i = 0; while (z[i + 1].pitch < n) i++;
  const w = (n - z[i].pitch) / (z[i + 1].pitch - z[i].pitch);
  return [[z[i], 1 - w], [z[i + 1], w]];
}

/** The zone that speaks for the study: the one heard most often, the middlemost among equals. */
export function representativeZone(study) {
  const z = study.zones, mid = (z.length - 1) / 2;
  let best = 0;
  for (let i = 1; i < z.length; i++) if (z[i].notes > z[best].notes || (z[i].notes === z[best].notes && Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return z[best];
}
