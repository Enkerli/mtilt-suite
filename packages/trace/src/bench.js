// SPDX-License-Identifier: CC0-1.0
/**
 * Test lines with a known pitch curve, and the measures that score a curve
 * against them.
 *
 * Each scene is synthesised here, harmonic by harmonic, from a pitch curve
 * written down first, so the right answer is known to the hundredth of a cent
 * at every frame. The curves carry what a tracker must keep: scoops into
 * notes, legato glides, vibrato that fades in, slow drift, a bass string's
 * sharp attack, a sax fall, a synth's portamento and fast trills. The sounds
 * are stand-ins, not recordings: a voice through moving formants, a plucked
 * bass with a stretched spectrum, a bright reed with breath, a seven-voice
 * detuned saw and a square. Real recordings come next (see docs/TRACE.md).
 */

import { seeded, cents, db } from "./dsp.js";

const TAU = 2 * Math.PI;

/**
 * A phrase as a pitch curve in cents above C-1 (MIDI × 100) plus an amplitude
 * envelope. notes: [{ midi, dur (s), rest (s before it), legato, glide (s),
 * scoop (cents), scoopTime (s), vib: { rate, depth (cents, peak), delay },
 * fall (cents), attackBend (cents) }].
 */
export function phrase(notes, { drift = 6, seed = 1, attack = 0.03, release = 0.06 } = {}) {
  const rnd = seeded(seed);
  const driftSines = Array.from({ length: 4 }, (_, i) => ({ f: 0.15 + rnd() * 0.9 * (i + 1) / 2, ph: rnd() * TAU, a: drift * (0.6 / (i + 1)) }));
  let t = 0;
  const segs = [];
  for (const n of notes) {
    t += n.rest ?? 0;
    segs.push({ ...n, t0: t, t1: t + n.dur });
    t += n.dur;
  }
  const total = t + 0.3;
  const pitchAt = (time) => {
    let i = segs.findIndex((s) => time >= s.t0 && time < s.t1);
    if (i < 0) return null;
    const s = segs[i], u = time - s.t0, prev = segs[i - 1];
    let c = s.midi * 100;
    const legatoIn = s.legato && prev && Math.abs(prev.t1 - s.t0) < 1e-9;
    if (legatoIn && s.glide) {
      if (u < s.glide) { const w = 0.5 - 0.5 * Math.cos(Math.PI * (u / s.glide)); c = prev.midi * 100 + (c - prev.midi * 100) * w; }
    }
    if (!legatoIn && s.scoop) c += s.scoop * Math.exp(-u / (s.scoopTime ?? 0.06));
    if (s.attackBend) c += s.attackBend * Math.exp(-u / 0.05);
    if (s.vib) {
      const { rate, depth, delay = 0.2 } = s.vib;
      const fade = Math.min(1, Math.max(0, (u - delay) / 0.3));
      c += depth * fade * Math.sin(TAU * rate * u);
    }
    if (s.fall) { const left = s.t1 - time; if (left < 0.25) c -= s.fall * (1 - left / 0.25) ** 2; }
    for (const d of driftSines) c += d.a * Math.sin(TAU * d.f * time + d.ph);
    return c;
  };
  const ampAt = (time) => {
    let i = segs.findIndex((s) => time >= s.t0 && time < s.t1 + release);
    if (i < 0) return 0;
    // a later note that has started wins over a releasing one
    for (let j = i + 1; j < segs.length && segs[j].t0 <= time; j++) i = j;
    const s = segs[i], u = time - s.t0, prev = segs[i - 1];
    const legatoIn = s.legato && prev && Math.abs(prev.t1 - s.t0) < 1e-9;
    const a = legatoIn ? 1 : Math.min(1, u / attack);
    const r = time > s.t1 ? Math.max(0, 1 - (time - s.t1) / release) : 1;
    const decay = s.decay ? Math.exp(-u / s.decay) : 1;
    return a * r * decay * (s.gain ?? 1);
  };
  const lastPitch = (time) => {
    // the pitch a releasing note keeps
    for (let i = segs.length - 1; i >= 0; i--) if (time >= segs[i].t1 && time < segs[i].t1 + release) return pitchAt(segs[i].t1 - 1e-6);
    return null;
  };
  return { total, segs, cents: (time) => pitchAt(time) ?? lastPitch(time), amp: ampAt };
}

const resonance = (f, fc, bw) => 1 / Math.sqrt(1 + ((f * f - fc * fc) / (f * bw)) ** 2);
const VOWELS = { a: [[730, 90], [1090, 110], [2440, 160]], i: [[290, 60], [2250, 100], [3000, 170]], o: [[570, 80], [840, 90], [2410, 160]], u: [[320, 70], [870, 90], [2250, 150]] };

/** The timbres: harmonic k's level for pitch f at time t (and position u in the phrase). */
const TIMBRES = {
  voice: (vowelAt) => (k, f, t) => {
    const fs = vowelAt(t);
    let g = 0;
    for (const [fc, bw] of fs) g += resonance(k * f, fc, bw * 1.6);
    return (g + 0.08) * k ** -1.1;
  },
  bass: ({ pluck = 0.13, weakFundamental = 1 } = {}) => (k) => (k === 1 ? weakFundamental : 1) * Math.abs(Math.sin(Math.PI * k * pluck)) / k,
  sax: () => (k, f) => {
    const hz = k * f;
    return k ** -0.45 * (0.35 + resonance(hz, 520, 260) + 0.8 * resonance(hz, 1550, 700) + 0.3 * resonance(hz, 2900, 900));
  },
  saw: () => (k) => 1 / k,
  square: () => (k) => (k % 2 ? 1 / k : 0),
};

/**
 * Render a phrase with a timbre. Returns { x, sampleRate, truth(t) → Hz or 0, voicedAt(t) }.
 * opts: { sampleRate, B (inharmonicity), detune: [cents…] (unison voices),
 * breath (noise level, dB under the tone), harmonicDecay (s, per k) }
 */
export function render(ph, timbre, { sampleRate = 48000, B = 0, detune = [0], breath = -Infinity, harmonicDecay = 0, seed = 7 } = {}) {
  const rnd = seeded(seed);
  const n = Math.ceil(ph.total * sampleRate), x = new Float32Array(n);
  const nyq = 0.45 * sampleRate;
  const voices = detune.map((d) => ({ d: 2 ** (d / 1200), ph: new Float64Array(80).map(() => rnd() * TAU) }));
  const block = 32;
  let levels = new Float64Array(80);
  let noteStart = 0, lastAmp = 0;
  for (let i = 0; i < n; i += block) {
    const time = i / sampleRate;
    const c = ph.cents(time);
    const f = c == null ? 0 : 440 * 2 ** ((c - 6900) / 1200);
    if (f > 0) for (let k = 1; k < 80; k++) levels[k] = timbre(k, f, time);
    const ampNow = ph.amp(time);
    if (ampNow > 0 && lastAmp === 0) noteStart = time;
    lastAmp = ampNow;
    for (let j = i; j < Math.min(n, i + block); j++) {
      const tt = j / sampleRate, amp = ph.amp(tt);
      const cc = ph.cents(tt);
      if (cc == null || amp === 0) continue;
      const f0 = 440 * 2 ** ((cc - 6900) / 1200);
      let s = 0;
      for (const v of voices) {
        const fv = f0 * v.d;
        for (let k = 1; k < 80; k++) {
          const fk = k * fv * Math.sqrt(1 + B * k * k);
          if (fk > nyq) break;
          v.ph[k] += (TAU * fk) / sampleRate;
          if (v.ph[k] > TAU) v.ph[k] -= TAU;
          let lv = levels[k];
          if (harmonicDecay) lv *= Math.exp(-(tt - noteStart) * k / harmonicDecay);
          s += lv * Math.sin(v.ph[k]);
        }
      }
      x[j] = (s / voices.length) * amp;
    }
  }
  // normalise to -6 dBFS peak, then breath
  let peak = 0;
  for (let j = 0; j < n; j++) peak = Math.max(peak, Math.abs(x[j]));
  const g = peak > 0 ? 0.5 / peak : 1;
  for (let j = 0; j < n; j++) x[j] *= g;
  if (breath > -Infinity) {
    const level = 0.5 * 10 ** (breath / 20);
    let lp = 0;
    for (let j = 0; j < n; j++) {
      const w = rnd() * 2 - 1;
      lp += 0.3 * (w - lp); // a soft hiss, not white
      x[j] += level * (w - lp) * Math.sqrt(ph.amp(j / sampleRate));
    }
  }
  const truth = (t) => {
    if (ph.amp(t) < 0.003) return 0; // under -50 dB counts as silence
    const c = ph.cents(t);
    return c == null ? 0 : 440 * 2 ** ((c - 6900) / 1200);
  };
  return { x, sampleRate, truth };
}

/** White noise at a signal-to-noise ratio (dB over the voiced RMS). */
export function addNoise(x, snrDb, seed = 3) {
  const rnd = seeded(seed);
  let e = 0, m = 0;
  for (const v of x) if (Math.abs(v) > 1e-4) { e += v * v; m++; }
  const level = Math.sqrt(e / Math.max(1, m)) * 10 ** (-snrDb / 20) * Math.sqrt(3);
  return Float32Array.from(x, (v) => v + level * (rnd() * 2 - 1));
}

/** A small room (Schroeder: four combs, two all-passes), mixed in. */
export function addRoom(x, sampleRate, { wet = 0.35, rt = 1.2 } = {}) {
  const combs = [0.0297, 0.0371, 0.0411, 0.0437].map((s) => Math.round(s * sampleRate));
  const out = new Float32Array(x.length);
  for (const L of combs) {
    const g = 10 ** ((-3 * L) / (rt * sampleRate)), buf = new Float32Array(L);
    for (let i = 0, p = 0; i < x.length; i++, p = (p + 1) % L) { const y = buf[p]; buf[p] = x[i] + g * y; out[i] += y / 4; }
  }
  for (const [s, g] of [[0.005, 0.7], [0.0017, 0.7]]) {
    const L = Math.round(s * sampleRate), buf = new Float32Array(L);
    for (let i = 0, p = 0; i < x.length; i++, p = (p + 1) % L) { const b = buf[p], v = out[i] + g * b; buf[p] = v; out[i] = b - g * v; }
  }
  return Float32Array.from(x, (v, i) => (1 - wet) * v + wet * out[i]);
}

/** The scenes: one phrase per source, each a few seconds long. */
export function scenes() {
  const voiceNotes = [
    { midi: 57, dur: 0.7, scoop: -90, scoopTime: 0.07, vib: { rate: 5.4, depth: 35, delay: 0.25 } },
    { midi: 60, dur: 0.55, legato: true, glide: 0.12, vib: { rate: 5.6, depth: 30, delay: 0.2 } },
    { midi: 64, dur: 0.9, legato: true, glide: 0.16, vib: { rate: 5.8, depth: 55, delay: 0.3 } },
    { midi: 62, dur: 0.45, rest: 0.18, scoop: -60 },
    { midi: 67, dur: 1.2, legato: true, glide: 0.2, vib: { rate: 5.2, depth: 45, delay: 0.35 }, fall: 150 },
    { midi: 52, dur: 0.8, rest: 0.25, scoop: -120, scoopTime: 0.1, vib: { rate: 5, depth: 25, delay: 0.3 } },
  ];
  const bassNotes = [
    { midi: 28, dur: 0.6, attackBend: 14, decay: 1.4 },
    { midi: 33, dur: 0.45, rest: 0.05, attackBend: 12, decay: 1.4 },
    { midi: 36, dur: 0.5, legato: true, glide: 0.15, decay: 1.6 },
    { midi: 38, dur: 0.4, rest: 0.05, attackBend: 10, decay: 1.2 },
    { midi: 43, dur: 0.7, rest: 0.05, attackBend: 10, decay: 1.2, vib: { rate: 4.5, depth: 18, delay: 0.3 } },
    { midi: 28, dur: 0.8, rest: 0.1, attackBend: 16, decay: 1.5 },
  ];
  const saxNotes = [
    { midi: 55, dur: 0.5, scoop: -130, scoopTime: 0.06 },
    { midi: 58, dur: 0.35, legato: true, glide: 0.05 },
    { midi: 62, dur: 0.8, legato: true, glide: 0.07, vib: { rate: 5, depth: 22, delay: 0.3 } },
    { midi: 65, dur: 0.3, rest: 0.12, scoop: -80 },
    { midi: 63, dur: 0.3, legato: true, glide: 0.04 },
    { midi: 60, dur: 1.0, legato: true, glide: 0.06, vib: { rate: 5.3, depth: 28, delay: 0.25 }, fall: 400 },
    { midi: 47, dur: 0.7, rest: 0.2, scoop: -100, vib: { rate: 4.8, depth: 20, delay: 0.3 } },
  ];
  const leadNotes = [
    { midi: 69, dur: 0.4 },
    { midi: 76, dur: 0.5, legato: true, glide: 0.09 },
    { midi: 81, dur: 0.8, legato: true, glide: 0.09, vib: { rate: 6.5, depth: 50, delay: 0.15 } },
    { midi: 79, dur: 0.12, legato: true, glide: 0.01 },
    { midi: 81, dur: 0.12, legato: true, glide: 0.01 },
    { midi: 79, dur: 0.12, legato: true, glide: 0.01 },
    { midi: 81, dur: 0.12, legato: true, glide: 0.01 },
    { midi: 84, dur: 0.6, legato: true, glide: 0.12, vib: { rate: 7, depth: 70, delay: 0.1 } },
    { midi: 93, dur: 0.5, legato: true, glide: 0.25 },
    { midi: 57, dur: 0.6, rest: 0.2 },
  ];
  let vowel = (t) => (t < 2.2 ? VOWELS.a : t < 3.6 ? VOWELS.i : VOWELS.o);
  return [
    { id: "voice", label: "Solo voice (formants a, i, o)", preset: "voice", ph: phrase(voiceNotes, { drift: 6, seed: 11 }), timbre: TIMBRES.voice(vowel), opts: { breath: -32 } },
    { id: "bass", label: "Electric bass (plucked, stretched)", preset: "bass", ph: phrase(bassNotes, { drift: 2, seed: 12, attack: 0.004, release: 0.05 }), timbre: TIMBRES.bass(), opts: { B: 0.00015, harmonicDecay: 6 } },
    { id: "bass-weak", label: "Electric bass, weak fundamental", preset: "bass", ph: phrase(bassNotes, { drift: 2, seed: 12, attack: 0.004, release: 0.05 }), timbre: TIMBRES.bass({ weakFundamental: 0.12 }), opts: { B: 0.00015, harmonicDecay: 6 } },
    { id: "sax", label: "Saxophone (bright reed, breath)", preset: "sax", ph: phrase(saxNotes, { drift: 5, seed: 13 }), timbre: TIMBRES.sax(), opts: { breath: -26 } },
    { id: "lead-saw", label: "Synth lead (7-voice detuned saw)", preset: "lead", ph: phrase(leadNotes, { drift: 0, seed: 14, attack: 0.005 }), timbre: TIMBRES.saw(), opts: { detune: [-18, -11, -5, 0, 5, 11, 18] } },
    { id: "lead-square", label: "Synth lead (square)", preset: "lead", ph: phrase(leadNotes, { drift: 0, seed: 15, attack: 0.005 }), timbre: TIMBRES.square(), opts: {} },
  ];
}

/**
 * Score a curve against the truth, frame by frame.
 * Returns { recall, falseAlarm, rpa50, rpa10, rpa5, medianCents, p95Cents, octave }:
 * rpaN is the share of truly voiced frames traced within N cents.
 */
export function score(curve, truth) {
  let tv = 0, tu = 0, hit = 0, fa = 0, in50 = 0, in10 = 0, in5 = 0, oct = 0;
  const errs = [];
  for (let k = 0; k < curve.hz.length; k++) {
    const t = curve.t[k], f = truth(t), e = curve.hz[k];
    if (f > 0) {
      tv++;
      if (e > 0) {
        hit++;
        const d = Math.abs(cents(e, f));
        errs.push(d);
        if (d <= 50) in50++;
        if (d <= 10) in10++;
        if (d <= 5) in5++;
        if (d > 600) oct++;
      }
    } else { tu++; if (e > 0) fa++; }
  }
  errs.sort((a, b) => a - b);
  const q = (p) => (errs.length ? errs[Math.min(errs.length - 1, Math.floor(p * errs.length))] : NaN);
  return { recall: hit / tv, falseAlarm: tu ? fa / tu : 0, rpa50: in50 / tv, rpa10: in10 / tv, rpa5: in5 / tv, medianCents: q(0.5), p95Cents: q(0.95), octave: oct / tv };
}

export { db };

/**
 * A four-part choir (bass, tenor, alto, soprano) singing a short chorale-like
 * phrase, each voice with its own vowel, vibrato and scoops, so each voice's
 * true curve is known. Returns { x, sampleRate, truths: [t → Hz] low to high }.
 */
export function choir({ sampleRate = 48000, seed = 21, parts = 4 } = {}) {
  const chords = [[48, 55, 64, 72], [43, 55, 62, 71], [45, 57, 64, 72], [41, 57, 65, 69], [43, 55, 62, 71], [36, 55, 64, 72]];
  const durs = [0.9, 0.7, 0.8, 0.9, 0.7, 1.4];
  const vibs = [{ rate: 4.8, depth: 18 }, { rate: 5.3, depth: 25 }, { rate: 5.6, depth: 30 }, { rate: 6.0, depth: 35 }];
  const vowelsByPart = [VOWELS.o, VOWELS.a, VOWELS.u, VOWELS.a];
  const which = parts === 4 ? [0, 1, 2, 3] : parts === 2 ? [0, 3] : [0, 2, 3];
  const n = Math.ceil((durs.reduce((s, d) => s + d, 0) + 0.4) * sampleRate);
  const x = new Float32Array(n);
  const truths = [];
  for (const v of which) {
    const notes = chords.map((c, i) => ({ midi: c[v], dur: durs[i], legato: i > 0, glide: 0.08 + 0.02 * v, scoop: i === 0 ? -60 : 0, vib: { ...vibs[v], delay: 0.2 } }));
    const ph = phrase(notes, { drift: 5, seed: seed + v });
    const r = render(ph, TIMBRES.voice(() => vowelsByPart[v]), { sampleRate, breath: -40, seed: seed + 10 * v });
    for (let i = 0; i < Math.min(n, r.x.length); i++) x[i] += r.x[i] * (v === 0 ? 0.9 : 0.7);
    truths.push(r.truth);
  }
  let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
  for (let i = 0; i < n; i++) x[i] *= 0.5 / peak;
  return { x, sampleRate, truths };
}

// ── Noisier material (Alex, 2026-12-23: lines with drums under them, occasional duophony, ensembles) ──

/**
 * A drum kit playing a plain rock-ish groove: kick (a falling sine thump), snare (noise and a 190 Hz body),
 * closed hi-hat (bright noise ticks) on eighths. Float32Array of `seconds`, peak 0.5.
 */
export function drums(seconds, { sampleRate = 48000, bpm = 112, seed = 5, swing = 0 } = {}) {
  const rnd = seeded(seed), n = Math.ceil(seconds * sampleRate), x = new Float32Array(n);
  const beat = 60 / bpm;
  const hit = (t0, fn, len) => { const a = Math.round(t0 * sampleRate), m = Math.round(len * sampleRate); for (let i = 0; i < m && a + i < n; i++) x[a + i] += fn(i / sampleRate); };
  let hp = 0, last = 0;
  const bright = () => { const w = rnd() * 2 - 1; hp = 0.85 * (hp + w - last); last = w; return hp; };
  for (let t = 0, k = 0; t < seconds; t += beat / 2, k++) {
    const at = t + (k % 2 ? swing * beat / 2 : 0);
    hit(at, (u) => 0.18 * bright() * Math.exp(-u / 0.025), 0.12);                         // hat on every eighth
    const step = k % 8;
    if (step === 0 || step === 3 || step === 5) {
      let ph = 0;
      hit(at, (u) => { ph += TAU * (48 + 110 * Math.exp(-u / 0.03)) / sampleRate; return 0.9 * Math.sin(ph) * Math.exp(-u / 0.18); }, 0.45);
    }
    if (step === 2 || step === 6) {
      let ph = 0;
      hit(at, (u) => { ph += TAU * 190 / sampleRate; return (0.45 * (rnd() * 2 - 1) * Math.exp(-u / 0.06) + 0.35 * Math.sin(ph) * Math.exp(-u / 0.05)); }, 0.3);
    }
  }
  let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
  for (let i = 0; i < n; i++) x[i] *= 0.5 / peak;
  return x;
}

/** a + b·gain (b may be shorter), as a new array. */
const mix = (a, b, gain) => Float32Array.from(a, (v, i) => v + (i < b.length ? b[i] * gain : 0));

/**
 * The noisier scenes: the mono tracker must stay on the line it's given (truth) while drums play under it,
 * a second voice joins it now and then, or a room smears it. Each: { id, label, preset, x, sampleRate, truth }.
 */
export function noisyScenes({ sampleRate = 48000 } = {}) {
  const base = Object.fromEntries(scenes().map((s) => [s.id, s]));
  const out = [];
  const line = (id) => { const s = base[id]; return render(s.ph, s.timbre, { ...s.opts, sampleRate }); };
  const sax = line("sax"), bass = line("bass"), lead = line("lead-saw"), voice = line("voice");
  out.push({ id: "sax+drums", label: "Saxophone over drums (drums as loud as the sax)", preset: "sax", x: mix(sax.x, drums(sax.x.length / sampleRate, { sampleRate }), 1), sampleRate, truth: sax.truth });
  out.push({ id: "bass+drums", label: "Electric bass over drums (the kick under every phrase)", preset: "bass", x: mix(bass.x, drums(bass.x.length / sampleRate, { sampleRate, bpm: 100 }), 0.8), sampleRate, truth: bass.truth });
  out.push({ id: "lead+drums+room", label: "Synth lead over drums, in a room", preset: "lead", x: addRoom(mix(lead.x, drums(lead.x.length / sampleRate, { sampleRate, bpm: 124 }), 0.9), sampleRate, { wet: 0.25 }), sampleRate, truth: lead.truth });
  // Duophony: a second singer joins the line a third or a sixth below for two of its notes, softer.
  const s = base.voice;
  const second = phrase(s.ph.segs.map((seg, i) => ({ ...seg, midi: seg.midi - (i === 2 ? 4 : i === 4 ? 9 : 0), rest: i === 0 ? 0 : seg.rest })), { drift: 5, seed: 31 });
  const sec = render(second, TIMBRES.voice(() => VOWELS.o), { sampleRate, breath: -40, seed: 33 });
  const joined = Float32Array.from(voice.x);
  for (const i of [2, 4]) {
    const seg = s.ph.segs[i], a = Math.round((seg.t0 + 0.05) * sampleRate), b = Math.min(joined.length, Math.round(seg.t1 * sampleRate));
    for (let j = a; j < b; j++) { const w = Math.min(1, (j - a) / (0.04 * sampleRate), (b - j) / (0.04 * sampleRate)); joined[j] += 0.55 * w * sec.x[j]; }
  }
  out.push({ id: "voice+second", label: "Solo voice, a second voice joining softly for two notes", preset: "voice", x: joined, sampleRate, truth: voice.truth });
  out.push({ id: "voice+noise", label: "Solo voice, hiss 15 dB under it", preset: "voice", x: addNoise(voice.x, 15), sampleRate, truth: voice.truth });
  return out;
}

/**
 * An ensemble singing or playing a progression, every part's true curve known: a vocal quartet (SATB, the
 * close harmony of barbershop and jazz quartets, with sevenths and ninths) or a five-part sax section (AATTB,
 * drop-2 voicings, parallel moves). Each part has its own timbre, vibrato and scoops; `drums` adds a kit under
 * it. Returns { x, sampleRate, truths: [t → Hz] lowest first, chords: [{ t0, t1, name, midis }], parts }.
 */
export function ensemble({ kind = "quartet", sampleRate = 48000, seed = 41, drumsLevel = 0, room = 0 } = {}) {
  const Q = {
    // Cmaj7, Am9 (no root in the top), Dm7, G13, Cmaj9, Ab7#11, Cmaj7(add6): bass, tenor, lead (melody in 2nd), baritone…
    // written lowest first: bass, baritone, tenor-ish, soprano-ish
    chords: [
      { name: "Cmaj7", m: [48, 59, 64, 67] }, { name: "Am9", m: [45, 55, 60, 71] }, { name: "Dm7", m: [50, 57, 60, 65] },
      { name: "G13", m: [43, 53, 59, 64] }, { name: "Cmaj9", m: [48, 59, 62, 64] }, { name: "Ab7♯11", m: [44, 54, 60, 62] },
      { name: "C6/9", m: [48, 57, 62, 64] },
    ],
    durs: [1.0, 0.9, 0.8, 0.9, 1.0, 0.8, 1.6],
    timbre: (v) => TIMBRES.voice(() => [VOWELS.o, VOWELS.a, VOWELS.u, VOWELS.a][v]),
    vib: (v) => ({ rate: 4.9 + 0.35 * v, depth: 16 + 6 * v }),
    level: (v) => [0.95, 0.7, 0.7, 0.75][v],
  };
  const S = {
    // Dm9, G13, Cmaj9, A7♭9, Dm9, Db7♯11, Cmaj9(6): baritone, tenor 2, tenor 1, alto 2, alto 1, drop-2-ish
    chords: [
      { name: "Dm9", m: [38, 53, 57, 60, 64] }, { name: "G13", m: [43, 53, 59, 64, 69] }, { name: "Cmaj9", m: [36, 52, 59, 62, 67] },
      { name: "A7♭9", m: [45, 55, 61, 64, 70] }, { name: "Dm9", m: [38, 53, 57, 60, 64] }, { name: "D♭7♯11", m: [37, 53, 59, 63, 67] },
      { name: "C6/9", m: [36, 52, 57, 62, 67] },
    ],
    durs: [0.9, 0.8, 1.0, 0.8, 0.9, 0.8, 1.6],
    timbre: (v) => { const t = TIMBRES.sax(); return v === 0 ? (k, f) => t(k, f) * (k === 1 ? 1.4 : 1) : t; },
    vib: (v) => ({ rate: 5.0 + 0.3 * v, depth: 10 + 4 * v }),
    level: (v) => [0.9, 0.7, 0.7, 0.7, 0.75][v],
  };
  const spec = kind === "sax" ? S : Q, parts = spec.chords[0].m.length;
  const total = spec.durs.reduce((s, d) => s + d, 0) + 0.4;
  const n = Math.ceil(total * sampleRate), x = new Float32Array(n), truths = [];
  for (let v = 0; v < parts; v++) {
    const notes = spec.chords.map((c, i) => ({ midi: c.m[v], dur: spec.durs[i], legato: i > 0, glide: 0.07 + 0.015 * v, scoop: i === 0 ? -50 - 10 * v : 0, vib: { ...spec.vib(v), delay: 0.25 } }));
    const ph = phrase(notes, { drift: 4, seed: seed + v });
    const r = render(ph, spec.timbre(v), { sampleRate, breath: kind === "sax" ? -32 : -40, seed: seed + 10 * v });
    for (let i = 0; i < Math.min(n, r.x.length); i++) x[i] += r.x[i] * spec.level(v);
    truths.push(r.truth);
  }
  let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v));
  for (let i = 0; i < n; i++) x[i] *= 0.5 / peak;
  let y = x;
  if (drumsLevel > 0) y = mix(y, drums(total, { sampleRate, bpm: 96 }), drumsLevel);
  if (room > 0) y = addRoom(y, sampleRate, { wet: room });
  let t = 0;
  const chords = spec.chords.map((c, i) => { const o = { t0: t, t1: t + spec.durs[i], name: c.name, midis: c.m }; t += spec.durs[i]; return o; });
  return { x: y, sampleRate, truths, chords, parts };
}

/**
 * A score's lines sung or played with a known pitch curve per voice (lines from src/scores.js, lowest first):
 * real part-writing (crossings, octave doublings, unisons, suspensions, rests) where `ensemble()` has
 * progressions written for the test. kind "voices" sings each line on its own vowel; "sax" plays them as
 * reeds; "pluck" plucks them (an accompaniment under a sung line). A note that follows the last without a gap glides into it (legato); a repeated pitch is sung
 * again. `tempo` stretches time (2 = half as fast). Returns { x, sampleRate, truths, parts }.
 */
export function fromScore(ls, { kind = "voices", sampleRate = 48000, seed = 61, tempo = 1, drumsLevel = 0, room = 0 } = {}) {
  const parts = ls.length;
  const vowels = [VOWELS.o, VOWELS.a, VOWELS.u, VOWELS.a, VOWELS.i, VOWELS.o];
  let total = 0;
  for (const l of ls) for (const n of l.notes) total = Math.max(total, n.t1 * tempo);
  total += 0.4;
  const len = Math.ceil(total * sampleRate), x = new Float32Array(len), truths = [];
  for (let v = 0; v < parts; v++) {
    const notes = [];
    let end = 0;
    for (const n of ls[v].notes) {
      const t0 = n.t0 * tempo, t1 = n.t1 * tempo, gap = t0 - end, prev = notes.at(-1);
      if (kind === "pluck") { notes.push({ midi: n.midi, dur: Math.max(0.06, t1 - Math.max(t0, end)), rest: Math.max(0, gap), decay: 1.2 }); end = Math.max(end, t1); continue; }
      const legato = !!prev && gap < 0.005 && prev.midi !== n.midi;
      notes.push({
        midi: n.midi, dur: Math.max(0.06, t1 - Math.max(t0, end)), rest: Math.max(0, gap), legato,
        glide: legato ? Math.min(0.08, 0.25 * (t1 - t0)) : 0, scoop: legato ? 0 : -30 - 8 * (v % 3),
        vib: { rate: 4.8 + 0.3 * v, depth: kind === "sax" ? 10 + 3 * v : 15 + 5 * v, delay: 0.25 },
      });
      end = Math.max(end, t1);
    }
    const pluck = kind === "pluck";
    const ph = phrase(notes, pluck ? { drift: 1, seed: seed + v, attack: 0.004, release: 0.08 } : { drift: 4, seed: seed + v });
    const timbre = pluck ? TIMBRES.bass({ pluck: 0.12 }) : kind === "sax" ? TIMBRES.sax() : TIMBRES.voice(() => vowels[v % vowels.length]);
    const r = render(ph, timbre, pluck ? { sampleRate, B: 0.0001, harmonicDecay: 4, seed: seed + 10 * v } : { sampleRate, breath: kind === "sax" ? -32 : -40, seed: seed + 10 * v });
    for (let i = 0; i < Math.min(len, r.x.length); i++) x[i] += r.x[i] * (v === 0 ? 0.9 : 0.72);
    truths.push(r.truth);
  }
  let peak = 0; for (const s of x) peak = Math.max(peak, Math.abs(s));
  for (let i = 0; i < len; i++) x[i] *= 0.5 / (peak || 1);
  let y = x;
  if (drumsLevel > 0) y = mix(y, drums(total, { sampleRate, bpm: 96 }), drumsLevel);
  if (room > 0) y = addRoom(y, sampleRate, { wet: room });
  return { x: y, sampleRate, truths, parts };
}
