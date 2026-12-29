# Where these files come from

From Vane (https://github.com/Enkerli/Vane, public domain under the Unlicense: `LICENSE` here), main at commit
77fc0f1 (29 December 2026). They are Vane's as they are: Vane stays the place where the model is made and calibrated,
and this folder is the suite's copy that Menagerie (its page, plugin and app) plays.

| File | From | Changed |
| --- | --- | --- |
| `cpp/WindCore.h` | `WindCore/WindCore.h` | no |
| `cpp/WindCharacter.h` | `WindCore/WindCharacter.h` | no |
| `cpp/WindCoreData.h` | `WindCore/WindCoreData.h` (generated in Vane by `WindCore/tools/embed.py`) | no |
| `cpp/BreathEnvelope.h` | `Source/Synth/BreathEnvelope.h` | no |

Written here:

- `windcore.mjs`: the same three in JS, line for line (double precision where the C++ keeps single).
- `windcore-data.mjs`: written by `tools/build-data.mjs` from `cpp/WindCoreData.h` and the defaults in
  `cpp/WindCore.h`; `--check` fails when it is out of date.
- `windcore.test.js`: renders one performance through both, with WindCore's defaults and with Vane's "WindCore -
  Chiffy", and holds them to the same level (0.2 dB), pitch (2 cents) and harmonics (0.5 dB). On 29 December they
  agreed to the hundredth of a dB and the thousandth of a semitone.

To take a newer WindCore from Vane: copy the four headers over these, run `node packages/windcore/tools/build-data.mjs`,
then `npx vitest run packages/windcore packages/menagerie`. If `WindCore.h` itself changed, port the change to
`windcore.mjs` too; the test says whether the two still agree.

The Cardenza's copy (`firmware/cardenza-vane/components/windcore`) is a different one: `WindCore.h` there is changed
to run on the ESP32-S3 (float throughout, a slower control rate).
