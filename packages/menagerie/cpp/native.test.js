// SPDX-License-Identifier: CC0-1.0
// Menagerie.hpp against the page's engines: every engine and every preset plays the same notes (a line, a
// chord, a slur, pressure and the mod wheel) through both, compared sample by sample. Needs a C++ compiler;
// skipped without one. Also checks that MenagerieTables.hpp is current.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ENGINES } from "../src/engines/index.js";
import { fill, renderNotes, renderMidi } from "../src/engine.js";

const here = import.meta.dirname;
const cxx = (() => { for (const c of [process.env.CXX, "g++", "clang++"].filter(Boolean)) { try { execFileSync(c, ["--version"], { stdio: "ignore" }); return c; } catch {} } return null; })();
const RATE = 44100;
const NOTES = [
  { t: 0, dur: 0.35, n: 48, vel: 0.9 }, { t: 0.4, dur: 0.3, n: 55, vel: 0.5 }, { t: 0.75, dur: 0.6, n: 62, vel: 0.75 },
  { t: 1.5, dur: 0.9, n: 60, vel: 0.8 }, { t: 1.5, dur: 0.9, n: 64, vel: 0.7 }, { t: 1.5, dur: 0.9, n: 67, vel: 0.6 },
  { t: 2.6, dur: 0.5, n: 72, vel: 1 },
];
const PRESS = [{ t: 0.8, v: 0.4 }, { t: 1.2, v: 0.9 }, { t: 2.0, v: 0 }];
const MOD = [{ t: 1.6, v: 0.5 }, { t: 2.2, v: 0 }];
const LEGATO = [{ t: 0, dur: 0.5, n: 57, vel: 0.8 }, { t: 0.4, dur: 0.5, n: 60, vel: 0.8 }, { t: 0.8, dur: 0.6, n: 64, vel: 0.8 }];
const enc = (xs, keys) => xs.map((x) => keys.map((k) => x[k]).join(":")).join(";");

describe("MenagerieTables.hpp", () => {
  it("is current with the engines", () => {
    execFileSync(process.execPath, [join(here, "build-tables.mjs"), "--check"], { stdio: "pipe" });
  });
});

describe.skipIf(!cxx)("Menagerie.hpp", () => {
  const dir = mkdtempSync(join(tmpdir(), "menagerie-native-"));
  const bin = join(dir, "render");
  execFileSync(cxx, ["-std=c++17", "-O2", "-ffp-contract=off", join(here, "test/render.cpp"), "-o", bin]);
  const cpp = (engine, params, notes, { legato = false, press = PRESS, mod = MOD, voices = 8 } = {}) => {
    const raw = execFileSync(bin, [engine.id, engine.params.map((p) => params[p.id]).join(","), enc(notes, ["t", "dur", "n", "vel"]), String(RATE), "0.8", String(voices), legato ? "1" : "0", "0.5", enc(press, ["t", "v"]), enc(mod, ["t", "v"])], { maxBuffer: 1 << 27 });
    return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  };
  const compare = (js, c) => {
    expect(c.length).toBe(js.length);
    let peak = 0, diff = 0;
    for (let i = 0; i < js.length; i++) { peak = Math.max(peak, Math.abs(js[i])); diff = Math.max(diff, Math.abs(js[i] - c[i])); }
    expect(peak).toBeGreaterThan(1e-3);
    return diff / peak;
  };
  for (const e of ENGINES.filter((x) => !x.needsStudy && x.id !== "clair" && x.id !== "windcore")) {   // borrowed: below and player.test.js
    for (const [name, values] of [["defaults", {}], ...Object.entries(e.presets)]) {
      it(`${e.name}: ${name} plays as the page plays it`, () => {
        const params = fill(e, values);
        const js = renderNotes(e, params, NOTES, { sampleRate: RATE, tail: 0.8, voices: 8, press: PRESS, mod: MOD, gain: 0.5 });
        const d = compare(js, cpp(e, params, NOTES)); if (process.env.SHOW) console.log(e.id, name, d.toExponential(2)); expect(d).toBeLessThan(1e-4);
      });
    }
    it(`${e.name}: a slur plays as the page plays it`, () => {
      const params = fill(e, {});
      const js = renderNotes(e, params, LEGATO, { sampleRate: RATE, tail: 0.8, voices: 1, legato: true, press: [], mod: [], gain: 0.5 });
      expect(compare(js, cpp(e, params, LEGATO, { legato: true, press: [], mod: [], voices: 1 }))).toBeLessThan(1e-4);
    });
  }
});

describe.skipIf(!cxx)("MenagerieBorrowed.hpp", () => {
  it("plays Clair, a Fieldwork study and WindCore from their own headers", () => {
    const dir = mkdtempSync(join(tmpdir(), "menagerie-borrowed-")), bin = join(dir, "borrowed");
    execFileSync(cxx, ["-std=c++17", "-O2", "-I", join(here, "../../../plugins/consort-dpf/core"), join(here, "test/borrowed.cpp"), "-o", bin]);
    const out = execFileSync(bin, [join(here, "../../fieldwork/examples/clair-air-choir.study.json")], { encoding: "utf8" });
    for (const id of ["clair", "study", "windcore"]) expect(Number(out.match(new RegExp(`${id} rms ([0-9.]+)`))?.[1])).toBeGreaterThan(0.005);
  }, 120_000);   // a C++ compile at -O2: past vitest's 5 s on a busy runner
});

// MPE: two notes on member channels, each bent its own way (one by 7 semitones, past the old ±2),
// with the master channel's bend added to both, and per-note pressure.
const MPE = [
  [0, 0xb0, 101, 0], [0, 0xb0, 100, 6], [0, 0xb0, 6, 15], [0, 0xb0, 101, 127], [0, 0xb0, 100, 127],
  [0, 0xe1, 0, 64], [0, 0xd1, 40, 0], [0, 0x91, 57, 100],
  [0.1, 0xe2, 0, 64], [0.1, 0x92, 64, 90],
  [0.4, 0xe1, 0x2b, 0x4c], [0.5, 0xd1, 110, 0], [0.6, 0xe2, 0x55, 0x3f], [0.7, 0xe0, 0, 0x50],
  [1.0, 0x81, 57, 64], [1.1, 0x82, 64, 64],
];
describe.skipIf(!cxx)("Menagerie.hpp MIDI", () => {
  const dir = mkdtempSync(join(tmpdir(), "menagerie-midi-"));
  const bin = join(dir, "midi");
  execFileSync(cxx, ["-std=c++17", "-O2", "-ffp-contract=off", join(here, "test/midi.cpp"), "-o", bin]);
  for (const id of ["subtractive", "fm", "karplus"]) {
    it(`${id}: MPE bytes play as the page plays them`, () => {
      const e = ENGINES.find((x) => x.id === id), params = fill(e, {});
      const js = renderMidi(e, params, MPE.map(([t, ...data]) => ({ t, data })), { sampleRate: RATE, tail: 0.6, voices: 8, gain: 0.5 });
      const raw = execFileSync(bin, [id, e.params.map((p) => params[p.id]).join(","), MPE.map((x) => x.join(":")).join(";"), String(RATE), "0.6", "8", "0.5"], { maxBuffer: 1 << 27 });
      const c = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
      expect(c.length).toBe(js.length);
      let peak = 0, diff = 0;
      for (let i = 0; i < js.length; i++) { peak = Math.max(peak, Math.abs(js[i])); diff = Math.max(diff, Math.abs(js[i] - c[i])); }
      expect(peak).toBeGreaterThan(1e-3);
      expect(diff / peak).toBeLessThan(1e-4);
    });
  }
});
