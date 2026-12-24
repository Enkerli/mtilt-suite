// SPDX-License-Identifier: CC0-1.0
// Renders every kit sound with the JS voices (src/voices.js) into float64, for tests/reference_test.cpp.
// node tests/reference.mjs OUT.bin   (from packages/drumsynth/cpp)
import { writeFileSync } from "node:fs";
import { VOICES } from "../../src/voices.js";

const sr = 44100, frames = Math.ceil(1.5 * sr);
// kit.js's order, as DrumSynth.hpp's Sound
const order = ["kick", "crash", "snare", "clap", "lowTom", "closedHat", "pedalHat", "midTom", "openHat", "ride"];
const cases = [[0.8, 12345], [1, 1], [0.35, 2654435761]];
const out = new Float64Array(order.length * cases.length * frames);
let k = 0;
for (const name of order)
  for (const [velocity, seed] of cases) {
    const buf = new Float64Array(frames);
    VOICES[name]({ buf, at: 0, sr, velocity, seed }, {});
    out.set(buf, k++ * frames);
  }
writeFileSync(process.argv[2], Buffer.from(out.buffer));
console.log(`${k} renders of ${frames} frames`);
