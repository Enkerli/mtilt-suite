// SPDX-License-Identifier: Unlicense
/**
 * WindCore in JS: Vane's reed, cone and mouth model (cpp/WindCore.h), its character layer (cpp/WindCharacter.h) and
 * the synthetic breath that stands in for a wind controller (cpp/BreathEnvelope.h), line for line, so Menagerie's
 * page, matcher and morph reach the same instrument its plugin plays.
 *
 * The C++ keeps its state in single precision; this keeps it in double. The two are not bit-identical: windcore.test.js
 * renders both and holds them to the same pitch, level and harmonics (as the Cardenza firmware's check does).
 *
 *   const c = new Character();            // the 27 controls, 0..1
 *   const e = new Engine(); e.prepare(48000); e.p = { ...c.params }; e.shared = c.tables;
 *   e.setPitch(60, 0); e.setGate(true); e.setBreath(0.7);
 *   for (...) out[i] = e.tickHost();
 */
import { DATA } from "./windcore-data.mjs";

const PI = Math.PI;
const f32 = Math.fround;
const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
const noteHz = (n) => 440 * 2 ** ((n - 69) / 12);
/** C's lround: halves away from zero. */
const lround = (x) => (x < 0 ? -Math.round(-x) : Math.round(x));

export const CONTROLS = DATA.controls;
export const NUM_CONTROLS = CONTROLS.length;
export const PARAM_DEFAULTS = Object.freeze({ ...DATA.params });
const NUM_CURVES = 9;
export const CURVE = { cutoff: 0, lossRatio: 1, coneBeta: 2, chamber: 3, baffle: 4, aperture: 5, lay: 6, embTrack: 7, boreLoss: 8 };

/** Per-note corrections (WindCore.h struct Tables). */
export class Tables {
  constructor() {
    this.tuneCents = new Float32Array(128); this.tuneLoud = new Float32Array(128); this.tuneBend = new Float32Array(128);
    this.gainDb = new Float32Array(128); this.bellAdd = new Float32Array(128); this.floorAdd = new Float32Array(128);
    this.curve = Array.from({ length: NUM_CURVES }, () => new Float32Array(128).fill(1));
  }
}

// ── The character layer (WindCharacter.h) ────────────────────────────────────

export function toPhysical(i, v) {
  const c = CONTROLS[i];
  if (c.scale === "log") return c.lo * (c.hi / c.lo) ** v;
  if (c.scale === "square") return c.lo + (c.hi - c.lo) * v * v;
  return c.lo + (c.hi - c.lo) * v;
}
export function defaultPosition(i) {
  const c = CONTROLS[i];
  if (c.scale === "log") return f32(Math.log(c.def / c.lo) / Math.log(c.hi / c.lo));
  if (c.scale === "square") return f32(Math.sqrt(Math.max(0, (c.def - c.lo) / (c.hi - c.lo))));
  return f32((c.def - c.lo) / (c.hi - c.lo));
}
export const findControl = (id) => CONTROLS.findIndex((c) => c.id === id);

export class Character {
  constructor() {
    this.params = { ...PARAM_DEFAULTS };
    this.tables = new Tables();
    this.pos = new Float32Array(NUM_CONTROLS);
    for (let i = 0; i < NUM_CONTROLS; i++) this.pos[i] = defaultPosition(i);
    this.rebuild();
  }
  get(i) { return this.pos[i]; }
  /** Every control (NUM_CONTROLS values, 0..1). Returns true if anything changed. */
  set(v) {
    let changed = false;
    for (let i = 0; i < NUM_CONTROLS; i++) {
      const x = f32(clamp(v[i], 0, 1));
      if (x !== this.pos[i]) { this.pos[i] = x; changed = true; }
    }
    if (changed) this.rebuild();
    return changed;
  }
  add(t, w) {
    const tb = this.tables;
    for (let n = 0; n < 128; n++) { tb.tuneCents[n] += w * t.cents[n]; tb.gainDb[n] += w * t.gain[n]; }
  }
  rebuild() {
    const tb = this.tables;
    tb.tuneCents.set(DATA.baseCents); tb.tuneLoud.set(DATA.baseLoud); tb.gainDb.set(DATA.baseGain);
    tb.tuneBend.set(DATA.baseBend); tb.bellAdd.set(DATA.bellAdd); tb.floorAdd.set(DATA.floorAdd);
    for (let k = 0; k < NUM_CURVES; k++) tb.curve[k].set(DATA.curves[k]);
    for (let i = 0; i < NUM_CONTROLS; i++) {
      const c = CONTROLS[i];
      this.params[c.param] = f32(toPhysical(i, this.pos[i]));
      if (c.trim < 0) continue;
      const d = defaultPosition(i), x = this.pos[i];
      if (Math.abs(x - d) < 1e-9) continue;
      if (x > d) this.add(DATA.trims[2 * c.trim + 1], f32((x - d) / (1 - d)));
      else this.add(DATA.trims[2 * c.trim], f32((d - x) / d));
    }
    const depth = toPhysical(DATA.mouthDepth, this.pos[DATA.mouthDepth]);
    if (DATA.mouthIsTract && depth > 0) {
      const lf = Math.log(toPhysical(DATA.mouth, this.pos[DATA.mouth])), A = DATA.mouthAnchorHz;
      let i = 0;
      while (i < A.length - 2 && lf >= Math.log(A[i + 1])) ++i;
      const l0 = Math.log(A[i]), l1 = Math.log(A[i + 1]);
      const t = clamp((lf - l0) / (l1 - l0), 0, 1), w = depth / CONTROLS[DATA.mouthDepth].hi;
      this.add(DATA.mouthTrims[i], w * (1 - t));
      this.add(DATA.mouthTrims[i + 1], w * t);
    }
  }
}

// ── The engine (WindCore.h class Engine) ─────────────────────────────────────

const OS = 2, TAPS = 4, BUF = 8192, DEC_N = 48, CTL = 16, C = 343;
const LIFE_HZ = [4.5, 0.8, 3.5, 2.0];
const VOW_F1 = [320, 700, 300], VOW_F2 = [900, 1200, 2300];
const BODY_NOTE = [0, 45, 52, 64, 72, 78, 86, 127], BODY_SCALE = [0.73, 0.73, 1.0, 1.0, 1.12, 1.3, 1.75, 1.75];
const BODY_HZ = [450, 800, 1650, 2800, 5600], BODY_DB = [3.0, -4.0, 5.0, 3.5, -5.0], BODY_Q = [1.4, 2.0, 1.6, 1.5, 0.9];
const peak = () => ({ b0: 1, b1: 0, b2: 0, a1: 0, a2: 0, z1: 0, z2: 0 });

export class Engine {
  constructor() {
    this.p = { ...PARAM_DEFAULTS };   // the settings as set; the horn's curves act on top of them
    this.seed = 0x12345;              // air noise; give stacked engines different ones
    this.own = new Tables();
    this.shared = null;
    this.fsHost = 48000; this.fs = 96000; this.T = 1 / 96000;
    this.buf = new Float32Array(BUF);
    this.taps = Array.from({ length: TAPS }, () => ({ note: -1, g: 0, target: 0, d: -1, dInc: 0 }));
    this.mouth = [0, 1].map(() => ({ s1: 0, s2: 0, g: 0, k: 0, den: 0, A: 0 }));
    this.dec = new Float32Array(2 * DEC_N); this.decH = new Float32Array(DEC_N);
    this.peaks = Array.from({ length: 5 }, peak);
    this.vow = Array.from({ length: 4 }, peak);
    this.ln = new Float64Array(4);
    this.lastPressure = 0; this.lastFlow = 0; this.lastOpen = 0;
    this.prepare(48000);
  }
  tables() { return this.shared ?? this.own; }

  prepare(hostRate) {
    this.fsHost = hostRate; this.fs = hostRate * OS;
    this.nzLoA = f32(1 - Math.exp((-2 * PI * 700) / this.fs)); this.nzRA = f32(1 - Math.exp((-2 * PI * 1800) / this.fs)); this.nzRloA = f32(1 - Math.exp((-2 * PI * 150) / this.fs));
    this.T = 1 / this.fs;
    this.designDecimator();
    this.reset();
  }

  reset() {
    this.buf.fill(0);
    this.w = 0; this.uM = 0; this.pPrev = 0; this.pC = 0; this.rx = 0; this.rv = 0; this.gamma = 0;
    this.pM = this.p.embMin; this.pMTarget = this.p.embMin; this.tongue = 0; this.tongueTarget = 0;
    this.lp1 = 0; this.lpA = 1; this.bz1 = 0; this.bz2 = 0; this.b0 = 1; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0;
    this.nz = 0; this.nzA = 1; this.uPrev = 0;
    this.aIn = 0; this.bCh = 0; this.rCh = 0; this.gCh = 0; this.layS = 0.06; this.wr = 0; this.qr = 1; this.airS = 0;
    this.gAtk = 0; this.gRel = 0; this.tUp = 0; this.tDown = 0; this.gTarget = 0; this.keyRate = 0;
    for (const m of this.mouth) Object.assign(m, { s1: 0, s2: 0, g: 0, k: 0, den: 0, A: 0 });
    for (const t of this.taps) Object.assign(t, { note: -1, g: 0, target: 0, d: -1, dInc: 0 });
    this.dec.fill(0); this.decPos = 0;
    this.sh1 = 0; this.shA = 0; this.shG = 1; this.outG = 1;
    this.tick = 0; this.held = 0; this.curNote = -1; this.curTap = -1; this.x1 = -1; this.rng = this.seed >>> 0; this.bendSemis = 0;
    this.zetaS = -1; this.first = true; this.breath = 0; this.zetaE = 0; this.noteS = -1; this.above = false; this.q = { ...this.p };
    this.burstT = 0; this.burstAmp = 0; this.burstTau = 0.008; this.tongueWasLow = true;
    this.nzLo = 0; this.nzR = 0; this.nzRlo = 0; this.bl1 = 0; this.bl2 = 0; this.respS = 0; this.respA = 1; this.respMix = 1; this.scoopNow = 0; this.respTick = 0;
    for (const k of this.peaks) Object.assign(k, peak());
    this.bodyScale = -1; this.bodyDone = -1; this.bodyAmt = -1;
    for (const k of this.vow) Object.assign(k, peak());
    this.vowS = -1; this.vowDepthS = 0; this.vowDone = -9; this.vowDepthDone = -9;
    this.vowF1S = this.vowF2S = this.vowF1Done = this.vowF2Done = this.vowF3S = this.vowF4S = this.vowF3Done = this.vowF4Done = 0; this.vowN = 2;
    this.voiceIn = 0; this.voicePrev = 0; this.voiceNow = 0;
    this.ln.fill(0); this.lifeBreath = 1; this.lifeEmb = 1; this.lifeCents = 0; this.vibPhase = 0; this.noteAge = 0; this.slurPhase = 1;
    this.lifeRng = (Math.imul(this.seed, 2654435761) + 0x9e3779b1) >>> 0;
  }

  /** Pitch-driven use: the note as a fractional MIDI number, without bend. A jump of more than half a semitone is a
   *  key change; smaller moves retune the horn. */
  setPitch(note, bendSemitones) {
    this.bendSemis = bendSemitones;
    note = clamp(note, 0, 127);
    this.above = note > this.p.topNote + 0.5;
    if (this.above) { this.tongueTarget = 0; return; }
    if (this.curTap >= 0 && Math.abs(note - this.taps[this.curTap].note) <= 0.5) { this.taps[this.curTap].note = note; return; }
    this.keyTo(note);
  }
  setGate(on) { this.tongueTarget = on && !this.above ? 1 : 0; }
  setBreath(b) { this.breath = clamp(b, 0, 1); }
  setBend(semis) { this.bendSemis = semis; }
  setMouthInput(v) { this.voicePrev = this.voiceIn; this.voiceIn = v; }
  tongueStroke() { this.tongue = 0; this.tongueWasLow = true; }
  noteOn(note) {
    note = clamp(note, 0, 127); ++this.held;
    this.above = note > this.p.topNote;
    if (this.above) { this.tongueTarget = 0; return; }
    this.keyTo(note); this.tongueTarget = 1;
  }
  noteOff() { if (this.held > 0) --this.held; if (this.held === 0) this.tongueTarget = 0; }

  /** One host-rate sample. */
  tickHost() {
    const p = this.p, dec = this.dec, decH = this.decH;
    let y = 0;
    for (let k = 0; k < OS; ++k) {
      this.voiceNow = this.voicePrev + ((this.voiceIn - this.voicePrev) * (k + 1)) / OS;
      const v = this.tickInternal();
      dec[this.decPos] = v; dec[this.decPos + DEC_N] = v;
      this.decPos = (this.decPos + 1) % DEC_N;
    }
    for (let i = 0, d = this.decPos; i < DEC_N; ++i) y += dec[d + i] * decH[i];
    if (p.respond > 0.001) {
      if ((this.respTick++ & 15) === 0) {
        const tau = Math.max(0.002, p.bloom / 2.3);
        this.respS += (1 - Math.exp(-16 / (this.fsHost * tau))) * (this.breath - this.respS);
        const w = clamp(1 - p.respond * (1 - this.respS), 0, 1);
        const f0 = noteHz(this.curNote < 0 ? 60 : this.curNote) * 1.2;
        const fc = Math.min(0.45 * this.fsHost, f0 * Math.max(1, 12000 / f0) ** (w * Math.sqrt(w)));
        this.respA = 1 - Math.exp((-2 * PI * fc) / this.fsHost); this.respMix = w * w * w;
      }
      this.bl1 += this.respA * (y - this.bl1); this.bl2 += this.respA * (this.bl1 - this.bl2);
      y = this.bl2 + this.respMix * (y - this.bl2);
    } else { this.bl1 = this.bl2 = y; this.respS = this.breath; }
    const lpv = this.sh1 + this.shA * (y - this.sh1); this.sh1 = lpv;
    y = lpv + this.shG * (y - lpv);
    if (this.bodyAmt > 0) for (const k of this.peaks) { const o = k.b0 * y + k.z1; k.z1 = k.b1 * y - k.a1 * o + k.z2; k.z2 = k.b2 * y - k.a2 * o; y = o; }
    if (this.vowDepthDone > 0.01) for (let vi = 0; vi < this.vowN; ++vi) { const k = this.vow[vi]; const o = k.b0 * y + k.z1; k.z1 = k.b1 * y - k.a1 * o + k.z2; k.z2 = k.b2 * y - k.a2 * o; y = o; }
    return y * this.outG;
  }

  designDecimator() {
    let sum = 0;
    for (let i = 0; i < DEC_N; ++i) {
      const n = i - (DEC_N - 1) / 2, fc = 0.225;
      const s = Math.abs(n) < 1e-9 ? 2 * fc : Math.sin(2 * PI * fc * n) / (PI * n);
      const win = 0.42 - 0.5 * Math.cos((2 * PI * i) / (DEC_N - 1)) + 0.08 * Math.cos((4 * PI * i) / (DEC_N - 1));
      this.decH[i] = s * win; sum += this.decH[i];
    }
    for (let i = 0; i < DEC_N; ++i) this.decH[i] = this.decH[i] / sum;
  }

  /** Phase lag of the reflection filter at wn (rad/sample). */
  filterLag(wn) {
    const c1 = Math.cos(-wn), s1 = Math.sin(-wn), c2 = Math.cos(-2 * wn), s2 = Math.sin(-2 * wn);
    const nr = this.b0 + this.b1 * c1 + this.b2 * c2, ni = this.b1 * s1 + this.b2 * s2;
    const dr = 1 + this.a1 * c1 + this.a2 * c2, di = this.a1 * s1 + this.a2 * s2;
    const lr = 1 - (1 - this.lpA) * c1, li = -(1 - this.lpA) * s1;   // lpA / (1 - (1 - lpA) z1)
    // h = n / d * lpA / l
    const den = (dr * lr - di * li), deni = (dr * li + di * lr);
    const hr = this.lpA * (nr * den + ni * deni), hi = this.lpA * (ni * den - nr * deni);
    return -Math.atan2(hi, hr);
  }

  /** Round-trip delay (samples) that puts the bore's first resonance at f. */
  delayFor(f) {
    const wn = 2 * PI * f * this.T;
    const wc = wn * this.bCh, X = (0.5 * this.aIn) / Math.tan(0.5 * wn) - wc / (1 + wc * this.rCh * wc * this.rCh);
    const theta = X > 1e-9 ? PI - Math.atan(1 / X) : 0.5 * PI;
    const rr = wn / Math.max(1e-6, this.wr), reedLag = Math.atan2(this.qr * rr, 1 - rr * rr);
    return Math.max(2, (2 * theta - this.filterLag(wn) - this.p.reedComp * reedLag) / wn);
  }

  control() {
    const p = this.p, T = this.T;
    const dt = f32(CTL * T);
    const sm = 1 - Math.exp(-dt / Math.max(1e-4, p.glide));
    const key = 1 - Math.exp(-dt / Math.max(1e-4, p.keyTime * 0.4));

    // Life: slow random movement of breath, embouchure and pitch, vibrato, and the dip at a slur.
    {
      for (let i = 0; i < 4; ++i) {
        this.lifeRng = (Math.imul(this.lifeRng, 1664525) + 1013904223) >>> 0;
        const white = (this.lifeRng | 0) * (1 / 2147483648);
        const a = 1 - Math.exp(-6.2831853 * LIFE_HZ[i] * dt);
        this.ln[i] += a * (white * Math.sqrt((3 * (2 - a)) / a) - this.ln[i]);
      }
      this.noteAge += dt;
      this.slurPhase = Math.min(1, this.slurPhase + dt / Math.max(0.005, p.slurTime));
      const hump = Math.sin(3.14159265 * this.slurPhase);
      this.lifeBreath = 10 ** ((p.wobble * 2 * Math.tanh(0.5 * (0.5 * this.ln[0] + 0.85 * this.ln[1]))) / 20) * (1 - clamp(p.slurDip, 0, 0.95) * hump * hump);
      this.lifeEmb = 1 + p.shimmer * 2 * Math.tanh(0.5 * this.ln[2]);
      const grow = clamp((this.noteAge - p.vibDelay) / 0.3, 0, 1);
      this.vibPhase += 6.2831853 * p.vibRate * dt; if (this.vibPhase > 6.2831853) this.vibPhase -= 6.2831853;
      this.lifeCents = p.drift * 2 * Math.tanh(0.5 * this.ln[3]) + p.vibDepth * grow * grow * (3 - 2 * grow) * Math.sin(this.vibPhase);
    }
    // The horn's proportions at this note (gliding with the keys in a slur).
    const q = this.q;
    {
      const tc = this.tables();
      const nt = Math.min(clamp(this.curNote < 0 ? 60 : this.curNote, 0, 127), p.hornTop);
      this.noteS = this.noteS < 0 ? nt : this.noteS + key * (nt - this.noteS);
      const n0 = clamp(Math.trunc(this.noteS), 0, 126), fr = this.noteS - n0;
      const at = (c) => c[n0] + fr * (c[n0 + 1] - c[n0]);
      Object.assign(q, p);
      q.cutoffK = p.cutoffK * at(tc.curve[CURVE.cutoff]);
      q.lossRatio = p.lossRatio * at(tc.curve[CURVE.lossRatio]);
      q.coneBeta = clamp(p.coneBeta * at(tc.curve[CURVE.coneBeta]), 0.115, 0.42);
      q.chamber = clamp(p.chamber * at(tc.curve[CURVE.chamber]), 0.9, 2.2);
      q.baffle = clamp(p.baffle * at(tc.curve[CURVE.baffle]), 1, 12);
      q.aperture = clamp(p.aperture * at(tc.curve[CURVE.aperture]), 0.5, 2.6);
      q.lay = clamp(p.lay * at(tc.curve[CURVE.lay]), 0.004, 0.35);
      q.embTrack = clamp(p.embTrack * at(tc.curve[CURVE.embTrack]), 0, 1);
      q.boreLoss = Math.min(0.998, p.boreLoss * at(tc.curve[CURVE.boreLoss]));
      q.bell = p.bell + at(tc.bellAdd);
      q.embFloor = clamp(p.embFloor + at(tc.floorAdd), 0, 0.95);
    }
    // Mouth as heard: the two resonances glide when the vowel is played (about 20 ms).
    {
      const gl = 1 - Math.exp(-dt / 0.02);
      this.vowS = this.vowS < 0 ? p.vowel : this.vowS + gl * (clamp(p.vowel, 0, 1) - this.vowS);
      this.vowDepthS += gl * (Math.max(0, p.vowelDepth) - this.vowDepthS);
      const direct = p.vowelF1 > 0 && p.vowelF2 > 0;
      if (direct) {
        const a = clamp(p.vowelF1, 150, 1500), b = clamp(p.vowelF2, 400, 4000);
        this.vowF1S = this.vowF1S > 0 ? this.vowF1S * (a / this.vowF1S) ** gl : a; this.vowF2S = this.vowF2S > 0 ? this.vowF2S * (b / this.vowF2S) ** gl : b;
      } else this.vowF1S = this.vowF2S = 0;
      const direct3 = direct && p.vowelF3 > 0, direct4 = direct3 && p.vowelF4 > 0;
      if (direct3) { const c = clamp(p.vowelF3, 1000, 5000); this.vowF3S = this.vowF3S > 0 ? this.vowF3S * (c / this.vowF3S) ** gl : c; } else this.vowF3S = 0;
      if (direct4) { const d4 = clamp(p.vowelF4, 1500, 6000); this.vowF4S = this.vowF4S > 0 ? this.vowF4S * (d4 / this.vowF4S) ** gl : d4; } else this.vowF4S = 0;
      const nv = direct4 ? 4 : direct3 ? 3 : 2;
      const moved = (direct && Math.abs(this.vowF1S - this.vowF1Done) + Math.abs(this.vowF2S - this.vowF2Done) > 0.003 * this.vowF1S)
        || (direct3 && Math.abs(this.vowF3S - this.vowF3Done) > 0.003 * this.vowF3S) || (direct4 && Math.abs(this.vowF4S - this.vowF4Done) > 0.003 * this.vowF4S) || nv !== this.vowN;
      if (moved || (!direct && this.vowF1Done > 0) || Math.abs(this.vowS - this.vowDone) > 0.002 || Math.abs(this.vowDepthS - this.vowDepthDone) > 0.02) {
        const u = this.vowS * 2, i = u < 1 ? 0 : 1, t = u - i;
        const f = [VOW_F1[i] * (VOW_F1[i + 1] / VOW_F1[i]) ** t, VOW_F2[i] * (VOW_F2[i + 1] / VOW_F2[i]) ** t, this.vowF3S, this.vowF4S];
        if (this.vowF1S > 0) { f[0] = this.vowF1S; f[1] = this.vowF2S; }
        const g = [0.75 * this.vowDepthS, this.vowDepthS, 0.7 * p.vowelUpper * this.vowDepthS, 0.5 * p.vowelUpper * this.vowDepthS];
        for (let k = nv; k < 4; ++k) Object.assign(this.vow[k], peak());
        this.vowN = nv;
        for (let k = 0; k < nv; ++k) {
          const A = 10 ** (g[k] / 40), w0 = (6.2831853 * Math.min(0.45 * this.fsHost, f[k])) / this.fsHost;
          const al = Math.sin(w0) / (2 * Math.max(0.5, p.vowelQ)), cs = Math.cos(w0), a0 = 1 + al / A, v = this.vow[k];
          v.b0 = (1 + al * A) / a0; v.b1 = (-2 * cs) / a0; v.b2 = (1 - al * A) / a0; v.a1 = (-2 * cs) / a0; v.a2 = (1 - al / A) / a0;
        }
        this.vowDone = this.vowS; this.vowDepthDone = this.vowDepthS; this.vowF1Done = this.vowF1S; this.vowF2Done = this.vowF2S; this.vowF3Done = this.vowF3S; this.vowF4Done = this.vowF4S;
      }
    }
    // Body: the pattern's frequencies follow the size of the horn for this part of the range, moving slowly.
    {
      let i = 0; while (i < 6 && this.noteS > BODY_NOTE[i + 1]) ++i;
      const t = clamp((this.noteS - BODY_NOTE[i]) / (BODY_NOTE[i + 1] - BODY_NOTE[i]), 0, 1);
      const target = (BODY_SCALE[i] + t * (BODY_SCALE[i + 1] - BODY_SCALE[i])) * p.bodySize;
      this.bodyScale = this.bodyScale < 0 ? target : this.bodyScale + 0.003 * (target - this.bodyScale);
      if (Math.abs(this.bodyScale - this.bodyDone) > 0.002 * this.bodyScale || Math.abs(p.body - this.bodyAmt) > 1e-4) {
        for (let k = 0; k < 5; ++k) {
          const A = 10 ** ((p.body * BODY_DB[k]) / 40);
          const w0 = (6.2831853 * Math.min(0.45 * this.fsHost, BODY_HZ[k] * this.bodyScale)) / this.fsHost;
          const al = Math.sin(w0) / (2 * BODY_Q[k]), cs = Math.cos(w0), a0 = 1 + al / A, v = this.peaks[k];
          v.b0 = (1 + al * A) / a0; v.b1 = (-2 * cs) / a0; v.b2 = (1 - al * A) / a0; v.a1 = (-2 * cs) / a0; v.a2 = (1 - al / A) / a0;
        }
        this.bodyDone = this.bodyScale; this.bodyAmt = p.body;
      }
    }
    // The horn follows the note: missing cone = a share of the full cone, up to coneMax.
    const fNow = noteHz(Math.min(this.curNote < 0 ? 60 : this.curNote, p.hornTop));
    const x1T = Math.min(p.coneMax, (q.coneBeta * C) / (2 * fNow));
    this.x1 = this.x1 < 0 ? x1T : this.x1 + key * (x1T - this.x1);
    const x1 = this.x1, fs = this.fs;
    this.aIn = f32(C / (x1 * fs));
    this.bCh = f32((fs * q.chamber * x1) / (3 * C));
    this.rCh = f32(3 / Math.max(0.05, q.chamber * q.baffle));
    this.gCh = f32(1 / (1 / Math.max(1e-6, this.bCh) + this.rCh));
    // Tone-hole cutoff: 2nd-order lowpass, gain boreLoss.
    {
      const fc = clamp(q.cutoffK / x1, p.cutoffMin, 0.35 * fs);
      const K = Math.tan(PI * fc * T), qf = 0.7071, n = 1 / (1 + K / qf + K * K);
      this.b0 = f32(K * K * n * q.boreLoss); this.b1 = f32(2 * this.b0); this.b2 = this.b0;
      this.a1 = f32(2 * (K * K - 1) * n); this.a2 = f32((1 - K / qf + K * K) * n);
      const fl = Math.min(p.lossHz, 0.45 * fs, (q.lossRatio * q.coneBeta * C) / (2 * x1) / 0.3);
      this.lpA = f32(1 - Math.exp(-2 * PI * fl * T));
    }
    if (this.zetaS < 0) { this.zetaS = q.aperture; this.layS = q.lay; this.airS = p.air; }
    this.zetaS += sm * (q.aperture * this.lifeEmb - this.zetaS); this.layS += sm * (q.lay - this.layS);
    this.airS += sm * (p.air * 10 ** ((p.airTilt * (this.noteS - 60)) / 20) - this.airS);
    this.wr = f32(2 * PI * Math.min(0.2 * fs, Math.max(p.reedFreq, (p.reedLift * q.coneBeta * C) / (2 * x1))) * T); this.qr = p.reedDamp;
    this.nzA = f32(1 - Math.exp(-2 * PI * p.airTone * T));
    // Mouth resonances (state-variable band-passes with a known instantaneous part).
    for (let i = 0; i < 2; ++i) {
      const m = this.mouth[i];
      const f = Math.min(0.4 * fs, p.mouthFreq * (i === 0 ? 1 : p.mouth2Ratio));
      const g = f32(Math.tan(PI * f * T)), k = 1 / Math.max(0.5, p.mouthQ);
      const A = p.mouthDepth * (i === 0 ? 1 : p.mouth2Level);
      m.g = g; m.k = k; m.den = 1 / (1 + k * g + g * g);
      m.A += sm * (A - m.A);
    }
    // Breath to mouth pressure: the player opens the embouchure as they blow harder.
    {
      const bb = this.breath ** p.breathCurve;
      this.pMTarget = p.embMin + (1 - p.embMin) * bb;
      const share = p.breathFloor * Math.min(1, this.breath / Math.max(1e-4, p.breathKnee)) + (p.breathTop - p.breathFloor) * bb;
      this.pMTarget *= this.lifeBreath;
      this.gTarget = share * this.pMTarget;
    }
    this.scoopNow *= Math.exp((-CTL * T) / 0.045);
    this.gAtk = f32(1 - Math.exp(-T / Math.max(1e-4, p.breathAttack + p.weight)));
    this.gRel = f32(1 - Math.exp(-T / Math.max(1e-4, p.breathRelease + 0.5 * p.weight)));
    this.tUp = f32(T / Math.max(1e-4, p.tongueTime)); this.tDown = f32(T / Math.max(1e-4, p.tongueStop));
    this.keyRate = f32(T / Math.max(1e-4, p.keyTime));
    // Tap delays (pitch, bend, tuning table).
    const tb = this.tables();
    const embS = Math.sqrt(this.pM);
    for (const t of this.taps) {
      if (t.note < 0) continue;
      const ni = clamp(lround(t.note), 0, 127);
      const f = noteHz(t.note + this.bendSemis + 0.01 * (this.lifeCents + this.scoopNow) + (tb.tuneCents[ni] + (tb.tuneLoud[ni] + tb.tuneBend[ni] * embS) * embS) * 0.01);
      const D = Math.min(BUF - 8, this.delayFor(f));
      if (t.d < 0) { t.d = D; t.dInc = 0; } else t.dInc = (D - t.d) / CTL;
    }
    const ni = clamp(this.curNote, 0, 127);
    const og = p.outGain * 10 ** (tb.gainDb[ni] / 20);
    this.outG = this.first ? og : this.outG + key * (og - this.outG);
    this.shA = f32(1 - Math.exp((-2 * PI * 2000) / this.fsHost)); this.shG = 10 ** (q.bell / 20);
    this.first = false;
  }

  keyTo(note) {
    this.curNote = lround(note);
    let gmax = 0;
    for (const t of this.taps) gmax = Math.max(gmax, t.g);
    let best = 0;
    if (gmax <= 0) { this.taps[0].g = 1; this.x1 = -1; }   // first note: nothing is sounding, so the horn can simply be set
    else {
      // every other note change is a key moving, tongued or not: the bore keeps its sound
      for (let i = 1; i < TAPS; ++i) if (this.taps[i].g < this.taps[best].g) best = i;
      for (const t of this.taps) t.target = 0;
      if (this.tongue > 0.5) this.slurPhase = 0;
      if (this.tongue > 0.5 && this.p.keyNoise > 0) { this.burstT = 0; this.burstAmp = this.p.keyNoise; this.burstTau = 0.6 * this.p.chiffTime; }
    }
    Object.assign(this.taps[best], { note, target: 1, d: -1, dInc: 0 });
    this.curTap = best; this.noteAge = 0;
  }

  readTap(d) {
    const di = Math.trunc(d), fr = d - di, M = BUF - 1, b = this.buf;
    const i = (this.w - di) & M;
    const y0 = b[(i + 1) & M], y1 = b[i], y2 = b[(i - 1) & M], y3 = b[(i - 2) & M];
    const c0 = y1, c1 = y2 - y0 * (1 / 3) - y1 * 0.5 - y3 * (1 / 6);
    const c2 = 0.5 * (y0 + y2) - y1, c3 = (1 / 6) * (y3 - y0) + 0.5 * (y1 - y2);
    return ((c3 * fr + c2) * fr + c1) * fr + c0;
  }

  tickInternal() {
    if (this.tick === 0) this.control();
    this.tick = (this.tick + 1) % CTL;
    const p = this.p, q = this.q;

    // --- bore: what comes back from the open end
    let pin = 0, gsum = 0;
    for (const t of this.taps) {
      if (t.target > t.g) t.g = Math.min(t.target, t.g + this.keyRate);
      else if (t.target < t.g) t.g = Math.max(t.target, t.g - this.keyRate);
      if (t.note >= 0) t.d += t.dInc;
      gsum += t.g;
    }
    if (gsum > 0) {
      let ssum = 0;
      for (const t of this.taps) if (t.g > 0 && t.d >= 0) { const s = t.g / gsum, sm = s * s * (3 - 2 * s); pin += sm * this.readTap(t.d); ssum += sm; }
      if (ssum > 0) pin /= ssum;
    }
    this.lp1 += this.lpA * (pin - this.lp1);
    const refl = this.b0 * this.lp1 + this.bz1;
    this.bz1 = this.b1 * this.lp1 - this.a1 * refl + this.bz2;
    this.bz2 = this.b2 * this.lp1 - this.a2 * refl;
    const pMinus = -refl, radiated = pin - refl;

    // --- breath and tongue
    this.gamma += (this.gTarget > this.gamma ? this.gAtk : this.gRel) * (this.gTarget - this.gamma);
    this.pM += (this.pMTarget > this.pM ? this.gAtk : this.gRel) * (this.pMTarget - this.pM);
    const pM = this.pM;
    this.zetaE = this.zetaS * Math.sqrt(pM) * (q.embFloor + (1 - q.embFloor) * pM ** q.embTrack) * (1 + p.loudOpen * pM * pM);
    if (this.tongueTarget > this.tongue) this.tongue = Math.min(this.tongueTarget, this.tongue + this.tUp);
    else if (this.tongueTarget < this.tongue) this.tongue = Math.max(this.tongueTarget, this.tongue - this.tDown);
    if (this.tongue < 0.02) this.tongueWasLow = true;
    else if (this.tongueWasLow && this.tongue > 0.05) {
      this.tongueWasLow = false;
      if (p.chiff > 0) { this.burstT = 0; this.burstAmp = p.chiff; this.burstTau = Math.max(0.001, p.chiffTime); }
      this.scoopNow = p.scoop;
    }

    // --- mouth: pressure at the reed = gamma - (tract impedance * flow)
    let Sm = 0, Bm = 0;
    for (const m of this.mouth) {
      if (m.A <= 0) continue;
      Sm += m.A * m.k * (m.s1 - m.g * m.s2) * m.den;
      Bm += m.A * m.k * m.g * m.den;
    }

    // --- bore seen from the reed: p = V + W u
    const aIn = this.aIn, gCh = this.gCh;
    const W = 1 / (1 + 0.5 * aIn + gCh);
    const V = W * (2 * pMinus - this.uM - 0.5 * aIn * this.pPrev + gCh * this.pC);

    // --- reed channel flow, solved exactly with the linear parts
    const o = 1 + this.rx;
    const open = 0.5 * (o + Math.sqrt(o * o + this.layS * this.layS));
    const tg = this.tongue, kz = this.zetaE * open * tg * tg * (3 - 2 * tg);
    const A = this.gamma * (1 + p.voiceSing * this.voiceNow) - Sm - V, B = W + Bm, Bk = B * kz;
    const u = A >= 0 ? kz * 0.5 * (-Bk + Math.sqrt(Bk * Bk + 4 * A)) : -kz * 0.5 * (-Bk + Math.sqrt(Bk * Bk - 4 * A));
    const dp = A - B * u;

    // turbulence: noise carried by the flow
    this.rng = (Math.imul(this.rng, 1664525) + 1013904223) >>> 0;
    const white = (this.rng | 0) * (1 / 2147483648);
    this.nz += this.nzA * (white - this.nz);
    let un = this.airS * Math.abs(u) * this.nz * 8 + clamp(p.voiceAir, 0, 4) * Math.abs(u) * this.voiceNow;
    let direct = 0;
    if (this.burstAmp > 0) {
      this.burstT += this.T;
      const xb = this.burstT / this.burstTau;
      const e = this.burstAmp * xb * Math.exp(1 - xb) * Math.sqrt(Math.max(0, this.gamma));
      const c = clamp(p.chiffColor, 0, 1);
      const share = 0.25 + c * (p.chiffDirect - 0.25);
      this.nzLo += this.nzLoA * (this.nz - this.nzLo);
      this.nzR += this.nzRA * (white - this.nzR); this.nzRlo += this.nzRloA * (this.nzR - this.nzRlo);
      un += (1 - share) * e * (c * this.nz + (1 - c) * 2 * this.nzR) * 1.5;
      const air = (this.nz - this.nzLo) * 0.35, reed = (this.nzR - this.nzRlo) * 0.9;
      direct = share * e * (c * air + (1 - c) * reed);
      if (xb > 10) this.burstAmp = 0;
    }

    const pr = V + W * (u + un);

    // --- state updates
    this.uM += 0.5 * aIn * (pr + this.pPrev);
    this.uM *= 0.99995;
    this.pPrev = pr;
    this.pC += (gCh * (pr - this.pC)) / Math.max(1e-6, this.bCh);
    this.buf[this.w] = pr - pMinus;
    this.w = (this.w + 1) & (BUF - 1);
    for (const m of this.mouth) {
      if (m.A <= 0) { m.s1 = m.s2 = 0; continue; }
      const bp = (m.g * (u - m.s2) + m.s1) * m.den;
      const v1 = bp - m.s1;
      m.s1 = bp + v1;
      const lp = m.s2 + m.g * bp;
      m.s2 = lp + m.g * bp;
    }
    this.rv += this.wr * (this.wr * (-dp / pM - this.rx) - this.qr * this.rv);
    this.rx += this.rv;
    if (this.rx < -1.5) { this.rx = -1.5; this.rv = 0; }
    this.lastPressure = pr; this.lastFlow = u; this.lastOpen = open;
    return radiated + direct;
  }
}

// ── Synthetic breath (BreathEnvelope.h) ──────────────────────────────────────

export const BREATH_ENVELOPE_DEFAULTS = Object.freeze({ attackMs: 35, decayMs: 120, sustain: 0.8, releaseMs: 180, velToAttack: 0.6 });

/** An envelope that stands in for a wind controller: velocity scales the peak and shortens the attack, and a legato
 *  note re-aims it without a new attack (several notes in one breath). */
export class BreathEnvelope {
  constructor() { this.sr = 48000; this.reset(); }
  prepare(sampleRate) { this.sr = sampleRate > 0 ? sampleRate : 48000; this.reset(); }
  reset() { this.stage = 0; this.level = 0; this.peak = 0; this.phase = 0; this.releaseFrom = 0; }   // 0 idle, 1 attack, 2 decay, 3 sustain, 4 release
  get active() { return this.stage !== 0; }
  noteOn(velocity, legato, resumeLevel = 0) {
    this.peak = f32(clamp(velocity, 0, 1));
    if (legato && this.stage === 0 && resumeLevel > 0) this.level = clamp(resumeLevel, 0, 1);
    if (legato && (this.stage !== 0 || this.level > 0)) { this.stage = 3; return; }
    this.stage = 1; this.phase = 0;
  }
  noteOff() { if (this.stage === 0) return; this.releaseFrom = this.level; this.stage = 4; this.phase = 0; }
  /** Advance by `samples`; the new level. */
  advance(samples, q = BREATH_ENVELOPE_DEFAULTS) {
    if (this.stage === 0) return 0;
    const dt = (samples / this.sr) * 1000;
    if (this.stage === 1) {
      const ms = Math.max(1, q.attackMs * (1 - 0.85 * clamp(q.velToAttack, 0, 1) * this.peak));
      this.phase += dt;
      if (this.phase >= ms) { this.stage = 2; this.phase = 0; this.level = this.peak; } else this.level = this.peak * (ms > 0 ? this.phase / ms : 1);
    } else if (this.stage === 2) {
      const ms = Math.max(1, q.decayMs), target = this.peak * clamp(q.sustain, 0, 1);
      this.phase += dt;
      if (this.phase >= ms) { this.stage = 3; this.level = target; } else this.level = this.peak + (target - this.peak) * (this.phase / ms);
    } else if (this.stage === 3) this.level += (this.peak * clamp(q.sustain, 0, 1) - this.level) * 0.05;
    else if (this.stage === 4) {
      const ms = Math.max(1, q.releaseMs);
      this.phase += dt;
      if (this.phase >= ms) this.reset(); else this.level = this.releaseFrom * (1 - this.phase / ms);
    }
    return (this.level = clamp(this.level, 0, 1));
  }
}
