// SPDX-License-Identifier: CC0-1.0
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readWav, mixDown } from "./wav.js";
import { track } from "./track.js";
import { hzToMidi, median } from "./dsp.js";

// Real recordings, CC0: the first 0.9 s of four Karoryfer bass notes (packages/fieldwork/sources/test-corpus.json,
// item "bass-excerpts"), named by the note that sounds (middle C = C4).
const dir = fileURLToPath(new URL("../../fieldwork/sources/test-corpus/notes/", import.meta.url));
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

describe("real electric bass notes", () => {
  for (const name of readdirSync(dir).filter((f) => f.endsWith(".wav"))) {
    it(`${name}: on the note that sounds, attack included`, () => {
      const m = name.match(/-([A-G])(b|#)?(\d)-/);
      const named = 12 * (Number(m[3]) + 1) + NOTE[m[1]] + (m[2] === "b" ? -1 : m[2] === "#" ? 1 : 0);
      const { sampleRate, channels } = readWav(new Uint8Array(readFileSync(dir + name)));
      const c = track(mixDown(channels), sampleRate, { preset: "bass" });
      const ms = [...c.hz].filter((f) => f > 0).map(hzToMidi);
      expect(ms.length).toBeGreaterThan(100);
      expect(Math.abs(median(ms) - named) * 100).toBeLessThan(30);
      expect(ms.filter((v) => Math.abs(v - named) < 0.5).length / ms.length).toBeGreaterThan(0.9);
    });
  }
});
