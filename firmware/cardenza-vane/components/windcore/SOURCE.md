# Where these files come from

From Vane (https://github.com/Enkerli/Vane, public domain under the Unlicense: `LICENSE` here), commit 4cf231d:

| File | From | Changed |
| --- | --- | --- |
| `WindCoreData.h` | `WindCore/WindCoreData.h` | no |
| `WindCharacter.h` | `WindCore/WindCharacter.h` | no |
| `Room.h` | `Source/Synth/Room.h` | no |
| `WindCore.h` | `WindCore/WindCore.h` | yes: float, a slower control rate, fewer divisions (its header says what) |

Why WindCore.h changed: on the ESP32-S3 Vane's header costs about 23 ms for a 2.9 ms block (its control values are
computed in double, which this chip does in software, and it divides every sample on a chip without a divider).
The changed copy costs about 2.3 ms on one core. `tests/windcore_vs_vane.py` renders both on a computer and
compares them (pitch, level, harmonics).
