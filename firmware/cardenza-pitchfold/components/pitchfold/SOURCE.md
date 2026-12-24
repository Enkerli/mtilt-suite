# Where these files come from

From PitchFold (https://github.com/Enkerli/PitchFold, CC0: `LICENSE` at the firmware's root), commit 911abc7:

| File | From | Changed |
| --- | --- | --- |
| `PCSEngine.h` | `Source/PCS/PCSEngine.h` | no |
| `ScaleData.h` | `Source/PCS/ScaleData.h` | no |
| `VoiceProcessor.h` | `Source/Quantizer/VoiceProcessor.h` | two JUCE helpers (`jmax`, `jlimit`) as `std::max`, `std::clamp`; `PCSEngine.h` included from beside it |

Left out: the time quantizer and the look-ahead (they need a host's clock), and the chord pads.

`tests/host_test.cpp` checks the engine against PitchFold's JS twin (`apps/pitchfold/engine/pcs.js` in mtilt-suite,
a port of `PCSEngine.h` that the standalone page uses): `tests/js_reference.mjs` computes checksums of the JS
quantizer over every set (4096), root, note and snap direction, in two output ranges, and of its chord builders; the
C++ gives the same checksums.

One comment in `ScaleData.h` is stale, kept as it is: Ionian's mask is 0xAB5, not 0xAD5 (0xAD5 is Lydian); the
table below it has it right.
