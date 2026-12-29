// windcore.mjs against cpp/WindCore.h (Vane's own): the same performances through both, held to the same pitch,
// level and harmonics, as the Cardenza firmware's check holds its float copy. Needs a C++ compiler (c++, as on the
// CI's Ubuntu and a Mac with Xcode's tools); the comparison is skipped without one.
import { describe, it, expect } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Character, CONTROLS, NUM_CONTROLS, BreathEnvelope, defaultPosition, findControl } from "./windcore.mjs";
import { scriptText, renderScript, measure } from "./tools/render.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const hasCompiler = spawnSync("c++", ["--version"]).status === 0;

const PERFORMANCE = [
  { t: 0, note: 60, gate: 1, breath: 0.7 }, { t: 0.7, note: 64, gate: 1, breath: 0.7 },        // a slur up a third
  { t: 1.2, note: 64, gate: 0, breath: 0.7 }, { t: 1.35, note: 52, gate: 1, breath: 0.5 },     // stopped, then tongued low
  { t: 2.0, note: 52, gate: 1, breath: 0.9 },                                                   // a crescendo
  { t: 2.4, note: 76, gate: 1, breath: 0.9, bend: 0.5 }, { t: 3, note: 76, gate: 1, breath: 0.9, bend: 0.5 },   // a leap, bent
];
const STRETCHES = [[0.3, 0.65, 60], [0.9, 1.15, 64], [1.6, 1.95, 52], [2.1, 2.35, 52], [2.6, 2.95, 76.5]];

/** Vane's "WindCore - Chiffy" (the Cardenza's copy of its WindCore part): every control moved. */
function chiffy() {
  const v = Array.from({ length: NUM_CONTROLS }, (_, i) => defaultPosition(i));
  const set = { air: 0.1273, baffle: 0.2997, bell: 0.5305, bite: 0.8821, body: 0.4123, bodySize: 0.7054, chamber: 0.1857, chiff: 0.1057, cone: 0.8524, drift: 0.1553, fingers: 0.8354, holes: 0.0904, keyNoise: 0.2105, mouth: 0.1809, mouthDepth: 0.9629, reed: 0.39, shimmer: 0.1806, slur: 0.0438, tongue: 0.8436, vibRate: 0, vibrato: 0.1285, wobble: 0.235 };
  for (const [id, x] of Object.entries(set)) v[findControl(id)] = x;
  return v;
}

describe("the character layer", () => {
  it("reads the 27 controls of Vane's header, each with its two ends", () => {
    expect(CONTROLS.length).toBe(27);
    for (const c of CONTROLS) { expect(c.low && c.high && c.label).toBeTruthy(); expect(c.hi).not.toBe(c.lo); }
  });
  it("puts every control at its default and back", () => {
    const c = new Character();
    for (let i = 0; i < NUM_CONTROLS; i++) expect(c.params[CONTROLS[i].param]).toBeCloseTo(CONTROLS[i].def, 4);
  });
});

describe("the synthetic breath", () => {
  it("rises, settles, and lets go", () => {
    const b = new BreathEnvelope(); b.prepare(48000); b.noteOn(0.8, false);
    let peak = 0; for (let i = 0; i < 100; i++) peak = Math.max(peak, b.advance(64));
    expect(peak).toBeCloseTo(0.8, 2);
    expect(b.advance(64)).toBeCloseTo(0.64, 1);   // sustain: 0.8 of the peak, approached gently
    b.noteOff(); for (let i = 0; i < 200; i++) b.advance(64);
    expect(b.active).toBe(false);
  });
  it("keeps one breath across a slur", () => {
    const b = new BreathEnvelope(); b.prepare(48000); b.noteOn(0.8, false);
    for (let i = 0; i < 200; i++) b.advance(64);
    const before = b.advance(64); b.noteOn(0.6, true);
    expect(b.advance(64)).toBeGreaterThan(before - 0.05);
  });
});

describe.skipIf(!hasCompiler)("windcore.mjs and WindCore.h", () => {
  it.each([["its defaults", null], ["Chiffy", chiffy()]])("play the same notes with %s", (_, controls) => {
    const dir = mkdtempSync(join(tmpdir(), "windcore-"));
    try {
      const bin = join(dir, "render"), rate = 48000, seconds = 3;
      execFileSync("c++", ["-std=c++17", "-O2", "-ffp-contract=off", join(here, "cpp/test/render.cpp"), "-o", bin]);
      const s = { controls, ats: PERFORMANCE };
      const buf = execFileSync(bin, [String(rate), String(seconds)], { input: scriptText(s), maxBuffer: 1 << 26 });
      const cpp = new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4), js = renderScript(s, rate, seconds);
      expect(js.length).toBe(cpp.length);
      expect(js.every(Number.isFinite)).toBe(true);
      for (const [from, to, note] of STRETCHES) {
        const a = measure(js, rate, from, to, note), b = measure(cpp, rate, from, to, note);
        expect(b.level).toBeGreaterThan(-30);                       // the C++ plays the note
        expect(Math.abs(a.level - b.level)).toBeLessThan(0.2);      // dB
        expect(Math.abs(a.pitch - b.pitch)).toBeLessThan(0.02);     // 2 cents
        for (let h = 1; h < 6; h++) expect(Math.abs(a.harmonics[h] - b.harmonics[h])).toBeLessThan(0.5);
      }
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 60000);
});

describe("windcore-data.mjs", () => {
  it("is current with cpp/WindCoreData.h", () => {
    const r = spawnSync(process.execPath, [join(here, "tools/build-data.mjs"), "--check"], { encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
  });
});
