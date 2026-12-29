// SPDX-License-Identifier: CC0-1.0
// The expressive player: what each expression does to a note, and MenageriePlayer.hpp against player.js.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ENGINES, getEngine } from "./engines/index.js";
import { fill } from "./engine.js";
import { Player, renderPlayed, CONTROL } from "./player.js";
import { normalizePlay, normalizeRig, playFor, playForTable, MODES, BREATH_FROM } from "./play.js";
import { MorphPlayer } from "./morph.js";
import { TUNINGS, builtinTuning, parseScala, scalaTuning, scaleTable } from "./tunings.js";
import { measure } from "../../windcore/tools/render.mjs";

const RATE = 44100;
const rms = (x, a = 0, b = x.length) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); };
const at = (t) => Math.round(t * RATE);
/** The pitch a sustained subtractive tone sounds at, from zero crossings (Hz). */
function hz(x, a, b) {
  let n = 0, first = -1, last = -1;
  for (let i = a + 1; i < b; i++) if (x[i - 1] <= 0 && x[i] > 0) { if (first < 0) first = i; last = i; n++; }
  return n > 1 ? ((n - 1) * RATE) / (last - first) : 0;
}
const SINE = { ...fill(getEngine("subtractive"), {}), shape: 0.5, width: 0.5, osc2: 0, sub: 0, noise: 0, cutoff: 400, resonance: 0, envAmount: 0, keytrack: 0, drive: 0, attack: 0.002, decay: 0.1, sustain: 1, release: 0.05 };
const sub = getEngine("subtractive");

describe("play settings", () => {
  it("fill in, clamp and keep the patch's apart from the rig's", () => {
    expect(normalizePlay({ voices: 40, mode: "nope", glide: -1, breathLevel: 3 })).toMatchObject({ voices: 16, mode: "poly", glide: 0, breathLevel: 1 });
    expect(normalizeRig({ breath: "cc11", bend: 200 })).toMatchObject({ breath: "cc11", bend: 96, mpe: true, memberBend: 48 });
    expect(MODES).toContain("legato"); expect(BREATH_FROM).toContain("pressure");
  });
  it("come with each engine and with presets that play differently", () => {
    expect(playFor({ engine: "waveguide", name: "Waveguide: Clarinet" })).toMatchObject({ mode: "legato", breathLevel: 1, voices: 4 });
    expect(playFor({ engine: "fm", name: "FM: Bell" }).voices).toBe(16);
    expect(playFor({ engine: "fm", name: "FM: Bell", play: { voices: 3 } }).voices).toBe(3);
    expect(playForTable("additive", "Hollow wood").voices).toBe(6);
  });
});

describe("the player", () => {
  it("plays plain MIDI as the host did", () => {
    const x = renderPlayed(sub, SINE, [{ t: 0, midi: [0x90, 57, 100] }, { t: 0.5, midi: [0x80, 57, 0] }], { sampleRate: RATE, seconds: 0.8 });
    expect(hz(x, at(0.1), at(0.45))).toBeCloseTo(220, 0);
    expect(rms(x, at(0.7), at(0.8))).toBeLessThan(1e-3);
  });
  it("bends each MPE note on its own channel, and all of them from the manager", () => {
    const ev = [{ t: 0, midi: [0x91, 57, 100] }, { t: 0, midi: [0x92, 64, 100] },
      { t: 0.05, midi: [0xe1, 0, 0x40 + 0x0a] },   // channel 2 up: (0x4a<<7 - 8192)/8192 * 48 = 7.5 semitones
      { t: 0.6, midi: [0x80 | 1, 57, 0] }, { t: 0.6, midi: [0x82, 64, 0] }];
    const p = new Player(sub, RATE); p.setParams(SINE);
    for (const e of ev.slice(0, 3)) p.midi(e.midi);
    const out = new Float32Array(RATE * 0.3); p.render(out);
    expect(p.slots.find((s) => s.ch === 1).semis).toBeCloseTo((((0x4a << 7) - 8192) / 8192) * 48, 3);
    expect(p.slots.find((s) => s.ch === 2).semis).toBe(0);
    p.midi([0xe0, 0, 0x60]);   // the manager: + (0x60<<7 - 8192)/8192 * 2 for both
    p.render(new Float32Array(RATE * 0.1));
    expect(p.slots.find((s) => s.ch === 2).semis).toBeCloseTo((((0x60 << 7) - 8192) / 8192) * 2, 3);
  });
  it("takes its zones and bend ranges from MPE's own messages", () => {
    const p = new Player(sub, RATE, { rig: { mpe: false } });
    expect(p.lower).toBe(0);
    for (const m of [[0xb0, 101, 0], [0xb0, 100, 6], [0xb0, 6, 7]]) p.midi(m);   // MCM: 7 member channels
    expect(p.lower).toBe(7); expect(p.channels[3].range).toBe(48); expect(p.channels[9].range).toBe(2);
    for (const m of [[0xb3, 101, 0], [0xb3, 100, 0], [0xb3, 6, 24]]) p.midi(m);   // RPN 0 on a member: the zone's members
    expect(p.channels[1].range).toBe(24); expect(p.channels[7].range).toBe(24); expect(p.channels[0].range).toBe(2);
  });
  it("lets breath set loudness only once a breath controller has spoken", () => {
    const loud = renderPlayed(sub, SINE, [{ t: 0, midi: [0x90, 60, 100] }], { sampleRate: RATE, seconds: 0.3, play: { breathLevel: 1 } });
    expect(rms(loud, at(0.1), at(0.3))).toBeGreaterThan(0.02);
    const blown = renderPlayed(sub, SINE, [{ t: 0, midi: [0xb0, 2, 0] }, { t: 0, midi: [0x90, 60, 100] }, { t: 0.2, midi: [0xb0, 2, 127] }, { t: 0.2, midi: [0xb0, 34, 127] }],
      { sampleRate: RATE, seconds: 0.4, play: { breathLevel: 1 } });
    expect(rms(blown, at(0.05), at(0.19))).toBeLessThan(1e-4);
    expect(rms(blown, at(0.25), at(0.4))).toBeGreaterThan(0.02);
  });
  it("reads 14-bit breath (CC2 then CC34) and breath from CC11 or pressure", () => {
    const p = new Player(sub, RATE);
    p.midi([0xb0, 2, 64]); p.midi([0xb0, 34, 64]);
    expect(p.channels[0].breath).toBeCloseTo((64 * 128 + 64) / 16383, 6);
    const q = new Player(sub, RATE, { rig: { breath: "pressure" } }); q.midi([0xd0, 100]);
    expect(q.channels[0].breath).toBeCloseTo(100 / 127, 6); expect(q.channels[0].press).toBe(0);
    const r = new Player(sub, RATE, { rig: { breath: "cc11" } }); r.midi([0xb0, 11, 127]);
    expect(r.breathSeen).toBe(true); expect(r.channels[0].expr).toBe(1);
  });
  it("slurs legato notes with one envelope and glides between them", () => {
    const ev = [{ t: 0, midi: [0x90, 57, 100] }, { t: 0.3, midi: [0x90, 69, 100] }, { t: 0.35, midi: [0x80, 57, 0] }, { t: 0.9, midi: [0x80, 69, 0] }];
    const p = new Player(sub, RATE, { play: { mode: "legato", glide: 0.2 } }); p.setParams(SINE);
    const strikes = []; const on = p.slots[0].v.noteOn.bind(p.slots[0].v);
    p.slots[0].v.noteOn = (n, v, legato) => { strikes.push(legato); on(n, v, legato); };
    const x = new Float32Array(at(1));
    let pos = 0;
    for (const e of ev) { const f = at(e.t); p.render(x, pos, f); pos = f; p.midi(e.midi); }
    p.render(x, pos, x.length);
    expect(strikes).toEqual([false, true]);
    const mid = hz(x, at(0.32), at(0.37)), end = hz(x, at(0.6), at(0.85));
    expect(mid).toBeGreaterThan(225); expect(mid).toBeLessThan(430);   // on its way from A3 to A4
    expect(end).toBeCloseTo(440, -1);
  });
  it("goes back to a held note when the newest lets go (mono)", () => {
    const p = new Player(sub, RATE, { play: { mode: "mono" } }); p.setParams(SINE);
    p.midi([0x90, 60, 100]); p.midi([0x90, 64, 100]); p.midi([0x80, 64, 0]);
    expect(p.slots[0].key).toBe(60); expect(p.slots[0].down).toBe(true);
    p.midi([0x80, 60, 0]); expect(p.slots[0].down).toBe(false);
  });
  it("holds notes with the pedal and lets them go when it lifts", () => {
    const p = new Player(sub, RATE); p.setParams(SINE);
    p.midi([0xb0, 64, 127]); p.midi([0x90, 60, 100]); p.midi([0x80, 60, 0]);
    expect(p.slots.find((s) => s.key === 60).v.on).toBe(true);
    p.midi([0xb0, 64, 0]);
    expect(p.slots.find((s) => s.key === 60).v.on).toBe(false);
  });
  it("plays a tuning, leaves out its holes and retunes held notes", () => {
    const t = Array.from({ length: 128 }, (_, k) => k + 0.5); t[61] = NaN;
    const p = new Player(sub, RATE); p.setParams(SINE); p.setTuning(t);
    p.midi([0x90, 61, 100]); expect(p.slots.some((s) => s.down)).toBe(false);
    p.midi([0x90, 60, 100]); expect(p.slots.find((s) => s.down).target).toBe(60.5);
    t[60] = 59.75; p.setTuning(t); p.render(new Float32Array(CONTROL * 4));
    expect(p.slots.find((s) => s.down).target).toBe(59.75);
  });
  it("never uses more voices than the patch allows, and takes the oldest released first", () => {
    const p = new Player(sub, RATE, { play: { voices: 3 } }); p.setParams(SINE);
    for (const n of [60, 62, 64]) p.midi([0x90, n, 100]);
    p.midi([0x80, 62, 0]); p.midi([0x90, 67, 100]);
    expect(p.slots.slice(0, 3).map((s) => s.key).sort()).toEqual([60, 64, 67]);
    expect(p.slots.slice(3).every((s) => s.key === -1)).toBe(true);
  });
  it("plays a morph's engines when MorphPlayer is given players", () => {
    const a = { engine: "subtractive", params: SINE }, b = { engine: "fm", params: fill(getEngine("fm"), {}) };
    const m = new MorphPlayer({ kind: "bridge", a, bridge: { engine: "fm", params: b.params }, b }, RATE, { make: (e, sr) => new Player(e, sr) });
    m.setT(0.25); m.midi([0x91, 60, 100]);
    const out = new Float32Array(4096); m.render(out, 0, out.length);
    expect(rms(out)).toBeGreaterThan(0.01);
  });
});

describe("tunings", () => {
  it("keep middle C where it is and spread other scales one degree a key", () => {
    expect(builtinTuning("edo12").pitches).toBeNull();
    const just = builtinTuning("just").pitches;
    expect(just[60]).toBe(60); expect(just[64]).toBeCloseTo(63.8631, 4); expect(just[72]).toBe(72); expect(just[48]).toBe(48);
    const e19 = builtinTuning("edo19").pitches;
    expect(e19[79]).toBeCloseTo(72, 9); expect(e19[61]).toBeCloseTo(60 + 12 / 19, 9);
    expect(TUNINGS.every((t) => !t.degrees || scaleTable(t).length === 128)).toBe(true);
  });
  it("read a Scala file: comments, cents, ratios and the period", () => {
    const scl = "! meantone.scl\n!\nA small scale\n 3\n!\n 386.3137\n 3/2\n 2\n";
    const s = parseScala(scl);
    expect(s.name).toBe("A small scale"); expect(s.degrees.length).toBe(3); expect(s.degrees[2]).toBeCloseTo(701.955, 3); expect(s.period).toBeCloseTo(1200, 9);
    const t = scalaTuning(scl).pitches;
    expect(t[63]).toBeCloseTo(72, 9); expect(t[61]).toBeCloseTo(63.863137, 6);
    expect(() => parseScala("hello")).toThrow(); expect(() => parseScala("x\n3\n100.0\n")).toThrow();
  });
});

// ── MenageriePlayer.hpp against player.js ───────────────────────────────────
const cxx = (() => { for (const c of [process.env.CXX, "g++", "clang++"].filter(Boolean)) { try { execFileSync(c, ["--version"], { stdio: "ignore" }); return c; } catch {} } return null; })();
const here = import.meta.dirname;
const MODE = { poly: 0, mono: 1, legato: 2 }, BREATH = { cc2: 0, cc11: 1, pressure: 2, off: 3 };

/** A performance with every kind of expression: MPE notes on three channels, bends, pressure, CC74, breath, a pedal. */
const MPE_TAKE = [
  { t: 0, midi: [0xb0, 2, 20] }, { t: 0, midi: [0xb0, 34, 0] },
  { t: 0.01, midi: [0x91, 48, 100] }, { t: 0.05, midi: [0x92, 55, 70] }, { t: 0.1, midi: [0x93, 64, 90] },
  { t: 0.2, midi: [0xe1, 0, 0x48] }, { t: 0.3, midi: [0xd2, 90] }, { t: 0.35, midi: [0xb3, 74, 110] },
  { t: 0.4, midi: [0xb0, 2, 110] }, { t: 0.4, midi: [0xb0, 34, 33] }, { t: 0.45, midi: [0xe0, 0x10, 0x30] },
  { t: 0.5, midi: [0xb0, 64, 127] }, { t: 0.55, midi: [0x81, 48, 0] }, { t: 0.6, midi: [0xa2, 55, 64] },
  { t: 0.7, midi: [0x91, 67, 80] }, { t: 0.8, midi: [0xb0, 64, 0] }, { t: 0.9, midi: [0x82, 55, 0] },
  { t: 1.0, midi: [0x83, 64, 0] }, { t: 1.1, midi: [0x81, 67, 0] }, { t: 1.12, midi: [0xb0, 1, 90] },
];
/** A legato line with glide, a note it goes back to, and a held note under a pedal. */
const LEGATO_TAKE = [
  { t: 0, midi: [0x90, 57, 90] }, { t: 0.25, midi: [0x90, 60, 90] }, { t: 0.4, midi: [0x80, 57, 0] },
  { t: 0.5, midi: [0x90, 64, 90] }, { t: 0.65, midi: [0x80, 64, 0] }, { t: 0.8, midi: [0x80, 60, 0] },
  { t: 0.9, midi: [0x90, 62, 70] }, { t: 1.1, midi: [0x80, 62, 0] },
];

describe.skipIf(!cxx)("MenageriePlayer.hpp", () => {
  const bin = join(mkdtempSync(join(tmpdir(), "menagerie-player-")), "play");
  execFileSync(cxx, ["-std=c++17", "-O2", "-ffp-contract=off", join(here, "../cpp/test/play.cpp"), "-o", bin]);
  const cpp = (engine, params, events, { seconds, play, rig, tuning }) => {
    const pl = normalizePlay(play), rg = normalizeRig(rig);
    const args = [engine.id, engine.params.map((p) => params[p.id]).join(","), events.map((e) => [e.t, ...e.midi].join(":")).join(";"), String(RATE), String(seconds), "0.5",
      [pl.voices, MODE[pl.mode], pl.glide, pl.glideAlways ? 1 : 0, pl.pressTone, pl.timbreTone, pl.modWheel, pl.breathLevel, pl.breathTone].join(","),
      [rg.mpe ? 1 : 0, rg.bend, rg.memberBend, BREATH[rg.breath]].join(","), tuning ? tuning.map((x) => (Number.isFinite(x) ? x : "nan")).join(",") : ""];
    const raw = execFileSync(bin, args, { maxBuffer: 1 << 27 });
    return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  };
  const compare = (js, c) => {
    expect(c.length).toBe(js.length);
    let peak = 0, diff = 0;
    for (let i = 0; i < js.length; i++) { peak = Math.max(peak, Math.abs(js[i])); diff = Math.max(diff, Math.abs(js[i] - c[i])); }
    expect(peak).toBeGreaterThan(1e-3);
    return diff / peak;
  };
  const tuning = Array.from({ length: 128 }, (_, k) => k + 0.3 * Math.sin(k)); tuning[50] = NaN;
  // Clair and WindCore come from their own headers (WindCore in single precision, its JS in double): checked below
  for (const e of ENGINES.filter((x) => !x.needsStudy && x.id !== "clair" && x.id !== "windcore")) {
    const params = fill(e, Object.values(e.presets ?? {})[0] ?? {});
    it(`${e.name}: an MPE take with breath plays as the page plays it`, () => {
      const o = { seconds: 1.6, play: { voices: 6, glide: 0.05, glideAlways: true }, rig: {}, tuning };
      expect(compare(renderPlayed(e, params, MPE_TAKE, { sampleRate: RATE, ...o }), cpp(e, params, MPE_TAKE, o))).toBeLessThan(1e-4);
    });
    it(`${e.name}: a legato line plays as the page plays it`, () => {
      const o = { seconds: 1.6, play: { mode: "legato", glide: 0.08 }, rig: { mpe: false } };
      expect(compare(renderPlayed(e, params, LEGATO_TAKE, { sampleRate: RATE, ...o }), cpp(e, params, LEGATO_TAKE, o))).toBeLessThan(1e-4);
    });
  }
});

/** A wind player's line: breath swells from nothing, a slur up a fourth inside one breath, a crescendo, and a stop. */
const WIND_TAKE = [
  ...Array.from({ length: 16 }, (_, i) => ({ t: i * 0.02, midi: [0xb0, 2, Math.round((i / 15) * 90)] })),
  { t: 0.01, midi: [0x90, 57, 90] }, { t: 0.6, midi: [0x90, 62, 90] }, { t: 0.7, midi: [0x80, 57, 0] },
  { t: 1.0, midi: [0xb0, 2, 120] }, { t: 1.4, midi: [0x80, 62, 0] },
];

describe.skipIf(!cxx)("MenageriePlayer.hpp with WindCore", () => {
  const bin = join(mkdtempSync(join(tmpdir(), "menagerie-wind-")), "play");
  execFileSync(cxx, ["-std=c++17", "-O2", "-ffp-contract=off", join(here, "../cpp/test/play.cpp"), "-o", bin]);
  const e = getEngine("windcore");
  const both = (params, events, play, seconds) => {
    const pl = normalizePlay({ ...playForTable("windcore", ""), ...play }), rg = normalizeRig({ mpe: false });
    const args = [e.id, e.params.map((p) => params[p.id]).join(","), events.map((x) => [x.t, ...x.midi].join(":")).join(";"), String(RATE), String(seconds), "0.5",
      [pl.voices, MODE[pl.mode], pl.glide, pl.glideAlways ? 1 : 0, pl.pressTone, pl.timbreTone, pl.modWheel, pl.breathLevel, pl.breathTone].join(","),
      [rg.mpe ? 1 : 0, rg.bend, rg.memberBend, BREATH[rg.breath]].join(","), ""];
    const raw = execFileSync(bin, args, { maxBuffer: 1 << 27 });
    return [renderPlayed(e, params, events, { sampleRate: RATE, seconds, play: pl, rig: rg }), new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4)];
  };
  const alike = (js, c, stretches) => {
    expect(c.length).toBe(js.length);
    for (const [from, to, note] of stretches) {
      const a = measure(js, RATE, from, to, note), b = measure(c, RATE, from, to, note);
      expect(b.level).toBeGreaterThan(-45);                      // it plays the note
      expect(Math.abs(a.level - b.level)).toBeLessThan(0.3);     // dB
      expect(Math.abs(a.pitch - b.pitch)).toBeLessThan(0.03);    // 3 cents
      expect(Math.abs(b.pitch - note)).toBeLessThan(0.5);        // and it is the note played (drift and vibrato aside)
    }
  };
  for (const name of Object.keys(e.presets)) {
    it(`${name}: a breath controller's line plays as the page plays it`, () => {
      const [js, c] = both(fill(e, e.presets[name]), WIND_TAKE, {}, 1.6);
      alike(js, c, [[0.35, 0.58, 57], [0.75, 0.98, 62], [1.1, 1.38, 62]]);
    });
  }
  it("plays from the keys alone, a synthetic breath from velocity", () => {
    const [js, c] = both(fill(e, {}), LEGATO_TAKE, {}, 1.4);
    alike(js, c, [[0.3, 0.48, 60], [0.53, 0.64, 64]]);
  });
  it("stops when the breath does, though the key is held", () => {
    const take = [{ t: 0, midi: [0xb0, 2, 100] }, { t: 0.01, midi: [0x90, 60, 90] }, { t: 0.5, midi: [0xb0, 2, 0] }, { t: 1.4, midi: [0x80, 60, 0] }];
    const [js, c] = both(fill(e, {}), take, {}, 1.5);
    for (const x of [js, c]) {
      expect(measure(x, RATE, 0.2, 0.45, 60).level).toBeGreaterThan(-40);
      expect(measure(x, RATE, 1.0, 1.35, 60).level).toBeLessThan(-70);
    }
  });
});

