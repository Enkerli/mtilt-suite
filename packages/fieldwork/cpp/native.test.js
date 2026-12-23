// FieldworkVoice.hpp against voice.js: one performance (attacks, a slur, controls, breath, bend, the mod
// wheel, a release) through both, with and without the shape model, compared sample by sample.
// Needs a C++ compiler; skipped without one.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { StudySynth } from "../src/voice.js";

const here = import.meta.dirname;
const cxx = (() => { for (const c of [process.env.CXX, "g++", "clang++"].filter(Boolean)) { try { execFileSync(c, ["--version"], { stdio: "ignore" }); return c; } catch {} } return null; })();
const RATE = 48000, SECONDS = 6;

const events = [
  [0.0, 0, 0x90, 60, 100], [0.6, 0, 0x80, 60, 0],
  [0.7, 1, "brightness", 0.4], [0.7, 1, "breath", -0.3],
  [0.7, 0, 0x90, 64, 60], [0.8, 0, 0x90, 67, 110], [1.4, 0, 0x80, 64, 0],
  [1.6, 1, "legato", 1], [1.6, 0, 0x90, 62, 90], [1.9, 0, 0x90, 65, 90], [2.0, 0, 0x80, 62, 0],
  [2.2, 0, 0xb0, 1, 90], [2.3, 0, 0xb0, 2, 40], [2.6, 0, 0xb0, 2, 127], [2.8, 0, 0xe0, 0, 80],
  [3.2, 0, 0x80, 65, 0], [3.2, 1, "legato", 0], [3.3, 1, "stretch", 0.5], [3.3, 1, "attack", 0.6],
  [3.4, 0, 0x90, 48, 127], [4.5, 0, 0x80, 48, 0], [4.5, 0, 0x80, 67, 0],
];

function renderJs(study, useShape) {
  const s = new StudySynth(RATE, { study });
  s.useShape = useShape;
  const n = Math.ceil(SECONDS * RATE), out = new Float32Array(n);
  let k = 0;
  for (let at = 0; at < n; at += 64) {
    const tEnd = (at + 64) / RATE;
    while (k < events.length && events[k][0] < tEnd) {
      const e = events[k++];
      if (e[1] === 0) s.midi([e[2], e[3], e[4]]);
      else if (e[2] === "legato") s.legato = e[3] > 0.5;
      else s.setControl(e[2], e[3]);
    }
    s.render(out, at, Math.min(n, at + 64));
  }
  return out;
}

describe.skipIf(!cxx)("FieldworkVoice.hpp", () => {
  const dir = mkdtempSync(join(tmpdir(), "fieldwork-native-"));
  const bin = join(dir, "render");
  execFileSync(cxx, ["-std=c++17", "-O2", "-I", join(here, "../../../plugins/consort-dpf/core"), join(here, "test/render.cpp"), "-o", bin]);
  writeFileSync(join(dir, "events.txt"), events.map((e) => e.join(" ")).join("\n") + "\n");
  for (const name of ["clair-clearwater", "clair-air-choir"]) {
    for (const useShape of [true, false]) {
      it(`plays ${name} as voice.js does (${useShape ? "shape model" : "zones"})`, () => {
        const file = join(here, `../examples/${name}.study.json`);
        const study = JSON.parse(readFileSync(file, "utf8"));
        const raw = execFileSync(bin, [file, join(dir, "events.txt"), String(RATE), String(SECONDS), ...(useShape ? [] : ["noshape"])], { maxBuffer: 1 << 26 });
        const cpp = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
        const js = renderJs(study, useShape);
        expect(cpp.length).toBe(js.length);
        let peak = 0, diff = 0;
        for (let i = 0; i < js.length; i++) { peak = Math.max(peak, Math.abs(js[i])); diff = Math.max(diff, Math.abs(js[i] - cpp[i])); }
        expect(peak).toBeGreaterThan(0.01);
        expect(diff / peak).toBeLessThan(1e-4);
      });
    }
  }
});
