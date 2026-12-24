// cpp/Learner.hpp against the TypeScript learner: chords, progressions, live bars learned and takes generated
// (cpp/test/check.mjs) through both, every note compared. Needs a C++ compiler (c++); skipped without.
import { describe, it, expect } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import * as L from "../src/index.ts";
import * as T from "@enkerli/theory";
import { runCheck } from "./test/check.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const hasCompiler = spawnSync("c++", ["--version"]).status === 0;

describe.skipIf(!hasCompiler)("Learner.hpp", () => {
  it("learns and generates what the TypeScript learner does", () => {
    const dir = mkdtempSync(join(tmpdir(), "learner-native-"));
    try {
      const bin = join(dir, "learner_check");
      execFileSync("c++", ["-O2", "-std=c++17", "-Wall", "-Wextra", "-Werror", "-o", bin, join(here, "test/learner_check.cpp")]);
      const r = runCheck(bin, L, T);
      expect(r.bad, [...r.report, r.summary].join("\n")).toBe(0);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 120000);
});
