// SPDX-License-Identifier: CC0-1.0
// Guards the polyphonic scores: the quick items of tools/poly-eval.mjs (material in the repository only) must
// stay within 5 points of what eval/poly-scores.json last recorded for them.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { items } from "./poly-eval.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const recorded = join(here, "../eval/poly-scores.json");

describe("polyphonic scores", () => {
  const rec = existsSync(recorded) ? JSON.parse(readFileSync(recorded, "utf8")) : null;
  for (const item of items({ quick: true })) {
    it(`${item.id} holds its recorded score`, () => {
      const want = rec?.results.find((r) => r.id === item.id);
      const got = item.run();
      const mean = (r) => r.voices.reduce((s, v) => s + v.in50, 0) / r.voices.length;
      expect(got.voices.length).toBeGreaterThan(1);
      if (want) {
        expect(mean(got)).toBeGreaterThanOrEqual(mean(want) - 0.05);
        expect(got.names).toBeGreaterThanOrEqual(want.names - 0.1);
      }
    }, 120000);
  }
});
