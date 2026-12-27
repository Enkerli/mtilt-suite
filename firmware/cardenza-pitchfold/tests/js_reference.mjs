// The reference the host test checks the C++ engine against: checksums of PitchFold's JS twin
// (apps/pitchfold/engine/pcs.js, a faithful port of the plugin's PCSEngine.h) over every set, root, note and snap.
//   node tests/js_reference.mjs   (from firmware/cardenza-pitchfold; prints the constants in tests/host_test.cpp)
import { quantize, buildChord, harmonize } from "../../../apps/pitchfold/engine/pcs.js";

const mix = (h, v) => (Math.imul(h, 31) + (v & 0xffff)) >>> 0;
const ranges = [[0, 127], [36, 84]];
for (const [lo, hi] of ranges) {
  for (const dir of ["nearest", "up", "down"]) {
    let h = 0;
    for (let mask = 0; mask < 4096; mask++)
      for (let root = 0; root < 12; root++)
        for (let note = 0; note < 128; note++) h = mix(h, quantize(note, mask, root, dir, lo, hi));
    console.log(`quantize ${dir} ${lo}..${hi} 0x${h.toString(16)}`);
  }
}
let c = 0, z = 0;
for (let mask = 0; mask < 4096; mask++)
  for (let note = 30; note < 100; note += 7) {
    for (const n of buildChord(note, mask, mask % 12, 8, 0, 127)) c = mix(c, n);
    c = mix(c, 999);
    for (const n of harmonize(note, mask, 8, 0, 96)) z = mix(z, n);
    z = mix(z, 999);
  }
console.log(`buildChord 0x${c.toString(16)}  harmonize 0x${z.toString(16)}`);
