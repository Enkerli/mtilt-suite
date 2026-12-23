# Cushion for the Cardenza

The MTILT Suite's reverb, Cushion, as a firmware for the 203 Systems Cardenza (鸣片), built on
[CardenzaHAL](https://github.com/203-Systems/CardenzaHAL). The Cardenza becomes a USB sound card with a room in it:
what a computer or an iPad plays comes back through the reverb, over USB audio (to record) and out of the speaker.
The keys pick the rooms, move the knobs and play a few sounds to hear a room by. On the 203 community as **Cushion**.

- `components/cushion` is Vane's Cushion (https://github.com/Enkerli/Vane, the Unlicense), its files as `SOURCE.md`
  lists them. `Presets.h` is Vane's as it is; `CushionReverb.h` is changed to run on the ESP32-S3 (its header comment
  lists each change): the same sums in other orders and side by side, the reflections a block at a time, the tail
  in runs of 16 samples, cheaper loss filters while DECAY or SIZE move, a ROOM change in one network.
  `tests/cushion_vs_vane.cpp` runs both on a computer and compares them sample by sample.
- `main/Cushion.hpp` is the part without hardware: the fourteen knobs (ranges, steps, the screen's words), where they
  sit on the keys, the presets, the audition sounds, the limiter. `tests/host_test.cpp` checks it.
- `main/audio.cpp` is the sound, from IRAM (`main/linker.lf`); `main/main.cpp` is the keys, the lights and the
  screen. The 5 × 7 font (`main/font5x7.h`) is CC0, from the suite's other Cardenza firmwares. The firmware is under
  the Unlicense, as Vane is (`LICENSE`).

## What is cut down

The plug-in's network has 64 lines; this one has 16, with 48 early reflections a side (the plug-in: 96). On the
plug-in's own measures (`tests/cushion_vs_vane.cpp`, the default room), the decay time is the same (T30 1.09 s
against 1.08 s); the tail takes longer to grow dense (113 ms against 49 ms to reach 70% of a noise's echo
density) and rings a little more (Cushion's ringing measure: 5–6 against about 1). At 16 lines, the firmware's
sums match the plug-in's within 2e-6.

Two of Cushion's changes are made cheaper:

- **ROOM** (and a preset, which may change it): the plug-in builds the new room beside the old and lets the old ring
  out, up to 1.5 s of two networks. Here the old room fades in 30 ms and the new one starts in its lines.
- **DECAY and SIZE**, while they move: the lines' loss filters are recomputed every 32 samples instead of every 16,
  each run at its ramp's mean (76 dB under the sound, against the plug-in's).

The sound comes out one block (2.9 ms) after it goes in.

## The rooms

| Key | Room |
| --- | --- |
| 1 | Rehearsal room: the default, a small woody room with carpet and fabric panels |
| 2 | Practice booth |
| 3 | Small studio |
| 4 | Large rehearsal room |
| 5 | Softened chapel |
| 6 | Felt-lined |
| 7 | Bright wood |
| 8 | Section glue |
| 9 | Soloist's halo |
| 0 | Rehearsal room (send): all wet |

Program change 0–9 picks them too.

## The keys

| Keys | |
| --- | --- |
| 1 … 0 | the rooms |
| q w e r t y u | pick MIX, SIZE, DECAY, LOW DECAY, WARMTH, AIR DECAY, EARLY |
| a s d f g h j | pick DIFFUSION, PRE-DELAY, MOTION, WIDTH, TONE, ROOM, OUTPUT |
| - = | move the picked knob (shift: in big steps) |
| a knob's key held, then 1 … 0 | set it from its least to its most |
| del | the picked knob back to the room's own value |
| z x c v b n m , . / | plucked notes, a pentatonic scale from C3 |
| space | a burst of noise (shift: a click) |
| ok | bypass: the dry sound only |
| esc | silence: the notes stop, the room empties |
| HOME | the system menu (the HAL's) |

The screen shows the room, the picked knob in large type, the decay time, meters for what goes in and comes out,
the four decay times (lows, mids, highs, air) as the room's shape, and the fourteen knobs with a bar for each. The
lights show the room's key, the picked knob and how far each knob is turned, the notes that ring and bypass; while
a knob's key is held, the digits show where it stands.

USB MIDI in: CC 20–33 the knobs in the order above (0–127 across each one's range), program change the rooms, notes
the plucks, CC 120 and 123 silence. The computer's volume and mute apply to what it plays. With an SD card the room
and its knobs are kept in the app's settings file.

## Build

From this folder (`firmware/cardenza-cushion` in mtilt-suite; the HAL is the submodule `components/CardenzaHAL`):

```sh
git submodule update --init firmware/cardenza-cushion/components/CardenzaHAL   # once, from the repository's root
python3 components/CardenzaHAL/tools/cardenza.py doctor        # what this computer still needs
python3 components/CardenzaHAL/tools/cardenza.py build --web   # build/cushion.bin and build-web/site
```

The tests, on a computer:

```sh
c++ -std=c++17 -O2 -I components/cushion -I main tests/host_test.cpp -o /tmp/cushion-test && /tmp/cushion-test
V=~/Documents/Coding/Vane/Cushion/Source     # a clone of Vane
c++ -std=c++17 -O2 -I components/cushion -I $V -DVANE_REVERB="\"$V/CushionReverb.h\"" \
    tests/cushion_vs_vane.cpp -o /tmp/cushion-vs-vane && /tmp/cushion-vs-vane
```

## Try it on a Cardenza

```sh
203cli flash --bin build/cushion.bin         # over the USB cable, through the 203 Launcher (which stays)
203cli log --until "sound" --seconds 30      # "sound: room 29852 bytes, pre-delays in internal RAM, lines in PSRAM, ..."
203cli board keys z:down 80 z:up             # a C3 in the room
```

Then choose "Cardenza Audio" as a computer's output (and input, to record the room).

Once a minute the log says what the sound costs and whether the speaker ever ran dry:

```
cushion: speaker: 0 buffers ran dry; usb: 8070 packets in, 8107 out, 1 restarts
cushion: dsp: block (core 0) 38.0%, tail (core 1) 49.6%, worst 119.1%, over: 3 block, 0 tail, worst begin 1624 us
```

The tail takes half of core 1's 2.9 ms blocks. Core 0 takes the reflections, the input, the output, USB and the
speaker: about 38%. A room change rebuilds the room's plan in one block, which can run over (about 1.6 ms of work
on top of the rest); the HAL's DMA buffering absorbs it, and the speaker does not run dry.

## Why 16 lines

The ESP32-S3's float unit takes about 5 cycles to hand on a result, and the compiler does not reorder around it:
Vane's header, as it is, took about 10 ms for a 2.9 ms block at 16 lines. Written as independent sums side by side
(scalars, not arrays, which the compiler spills to the stack), the same work takes about 1.4 ms. At 32 lines the tail
takes about 2.6 ms, too close to a core's whole block once a knob moves; the network can grow to 32 when the tail
is split across both cores.
