# Where these files come from

From Vane (https://github.com/Enkerli/Vane, public domain under the Unlicense: `LICENSE` here), commit 4cf231d:

| File | From | Changed |
| --- | --- | --- |
| `Presets.h` | `Cushion/Source/Presets.h` | no |
| `CushionReverb.h` | `Cushion/Source/CushionReverb.h` | yes: how it is computed, and a one-network ROOM change (its header lists each change) |

Why CushionReverb.h changed: on the ESP32-S3, Vane's header with 16 lines and 48 reflections a side cost about
10 ms for a 2.9 ms block. Its float unit takes about 5 cycles to hand on a result, and the compiler does not
reorder around it, so most of the time went to waiting. The changed copy runs the same sums, in other orders and
side by side, the reflections a block at a time. With 16 lines, on the Cardenza, the tail takes half of core 1
(about 1.4 ms a block); everything else, the reflections, the USB and the speaker included, about 38% of core 0.

`tests/cushion_vs_vane.cpp` runs both on a computer:

- sample by sample, with the knobs moving (ROOM, SIZE, PRE-DELAY, MIX, DECAY, WARMTH, MOTION, WIDTH, TONE), in
  blocks of 128 and of 37;
- the quick ROOM change against Vane's;
- what the network's size does to the room, with Cushion's own measures.
