// cpp/Clair.hpp against the browser's Clair: the same performance (cpp/test/reference.mjs) through both, compared
// sample by sample. Needs a C++ compiler (c++, as on the CI's Ubuntu and a Mac with Xcode's tools); skipped without.
import { describe, it, expect } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { score, renderWorklet, scoreText } from "./test/reference.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const hasCompiler = spawnSync("c++", ["--version"]).status === 0;

describe.skipIf(!hasCompiler)("Clair.hpp", () => {
  it.each([48000, 44100])("renders what the browser renders, at %i Hz", (rate) => {
    const dir = mkdtempSync(join(tmpdir(), "clair-native-"));
    try {
      const bin = join(dir, "clair_test");
      execFileSync("c++", ["-O2", "-std=c++17", "-Wall", "-Wextra", "-Werror", "-o", bin, join(here, "test/clair_test.cpp")]);
      const frames = Math.round(4.5 * rate), sc = score(rate), { left, right } = renderWorklet(sc, rate, frames);
      const inter = new Float32Array(frames * 2);
      for (let i = 0; i < frames; i++) { inter[2 * i] = left[i]; inter[2 * i + 1] = right[i]; }
      writeFileSync(join(dir, "score.txt"), scoreText(sc));
      writeFileSync(join(dir, "expected.f32"), Buffer.from(inter.buffer));
      const run = spawnSync(bin, [join(dir, "score.txt"), join(dir, "expected.f32"), String(rate), "1e-5"], { encoding: "utf8" });
      expect(run.stdout).toMatch(/worst/);
      expect(run.status, run.stdout + run.stderr).toBe(0);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 60000);
});
