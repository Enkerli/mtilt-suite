// @vitest-environment node
// cpp/Fingerings.hpp against the app's fingering suggestions (cpp/test/check.mjs). Needs a C++ compiler (c++);
// skipped without.
import { describe, it, expect } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { synthesizeFingerings } from "../src/analysis/fingering-synthesizer.js";
import { CHORD_QUALITIES, getChordPitchClasses } from "../src/core/chord-dictionary.js";
import { runCheck } from "./test/check.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const hasCompiler = spawnSync("c++", ["--version"]).status === 0;

describe.skipIf(!hasCompiler)("Fingerings.hpp", () => {
  it("suggests what the app suggests", () => {
    const dir = mkdtempSync(join(tmpdir(), "fingerings-native-"));
    try {
      const bin = join(dir, "fingering_check");
      execFileSync("c++", ["-O2", "-std=c++17", "-Wall", "-Wextra", "-Werror", "-o", bin, join(here, "test/fingering_check.cpp")]);
      const chords = [];
      for (let root = 0; root < 12; root++) for (const q of Object.keys(CHORD_QUALITIES)) chords.push(getChordPitchClasses(root, q));
      const r = runCheck(bin, synthesizeFingerings, chords);
      expect(r.bad, [...r.report, r.summary].join("\n")).toBe(0);
      console.log(r.summary);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 120000);
});
