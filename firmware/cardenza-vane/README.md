# Vane for the Cardenza

Vane's wind instrument model, WindCore, as a firmware for the 203 Systems Cardenza (鸣片), built on
[CardenzaHAL](https://github.com/203-Systems/CardenzaHAL). A reed on a conical bore, with a mouthpiece, tone holes, a
mouth that shapes vowels and a body, played one note at a time with breath: from the keys' isomorphic grid, or from
USB MIDI with a breath controller. Vane's room around it, out of the speaker. On the 203 community as **Vane**.

- `components/windcore` is Vane's own model (https://github.com/Enkerli/Vane, the Unlicense), its files as
  `SOURCE.md` lists them. Three of them are Vane's as they are; `WindCore.h` is changed to run on the ESP32-S3:
  float throughout, the slow terms every 128 internal steps instead of every 16, the embouchure term at that rate,
  fewer divisions in the step (its header comment says what changed). `tests/windcore_vs_vane.py` renders both on a
  computer and compares them: pitch within 4.1 cents, level within 1.4 dB, harmonics 0.8 dB apart on average.
- `main/Vane.hpp` is the part without hardware: the sounds (Vane's WindCore presets), the player (a note stack for
  slurs and tongued starts), where the breath comes from, the control grid, the output limiter.
  `tests/host_test.cpp` checks it and renders every sound through WindCore and the room.
- `main/audio.cpp` is the sound: WindCore on core 1, from IRAM (`main/linker.lf`), its engine in internal RAM
  (taken first thing, before the HAL: no 42 KB block is left after); Vane's room on core 0, its lines (about
  114 KB) in PSRAM, one block behind, then the limiter. `main/main.cpp` is the keys, the lights and the screen.
- The 5 × 7 font (`main/font5x7.h`) is CC0, from the suite's other Cardenza firmwares. The firmware is under the
  Unlicense, as Vane is (`LICENSE`).

## The sounds

| Key | Sound | From Vane |
| --- | --- | --- |
| 1 | WindCore | the model's own defaults |
| 2 | Attack | "WindCore - Attack", without its sampled transient (a layer of Vane's, not of WindCore's) |
| 3 | Chiffy | "WindCore - Chiffy" |
| 4 | Talking Horn | breath opens the mouth, from oo towards ee |
| 5 | Sine to Brass | a soft note is nearly a sine; breath brightens the bell |
| 6 | Dry | WindCore's defaults without the room |

Program change 0–5 picks them too.

## The keys

| Keys | |
| --- | --- |
| rows 2–4 from the second column | the grid: a semitone to the right, a fourth up a row; z is C3 |
| 1 … 6 | the sounds |
| 7 8 9 0 | breath: soft, medium, firm, full |
| - = | octave down, up |
| tab (held) | swell to full breath |
| esc | all notes off (and out of editing) |
| ctrl | edit the model: a grid key picks a control, - = move it (shift: further), 1 … 9 0 set it from 0 to 1, del gives it back the sound's value; ctrl again to play |
| HOME | the system menu (the HAL's) |

One note sounds at a time, as on a wind instrument. A note pressed after silence is tongued. A second key pressed
while one is held slurs to its note; letting it go slurs back to the one still held. The matrix reads four held keys
at most.

While editing, the grid shows WindCore's 27 controls by group: the player and the mouthpiece on the top row (q …),
the horn and the hands on the middle one, life (wobble, shimmer, drift, vibrato, slur) on the bottom one. The line
under them names the control, its value and what its two ends do.

USB MIDI in: notes; CC 2, CC 11, channel pressure or poly pressure as breath (a breath controller takes the breath
from the keys at its first message and gives it back after two silent seconds); pitch bend (two semitones on channel
1, 48 on the others, as MPE's member channels); CC 120 and 123, all off. With an SD card the sound, its controls, the
octave and the breath level are kept in `/sdcard/Apps/vane/Settings/app.cfg`.

## USB audio

The Cardenza is an audio device on the computer (CardenzaHAL's USB Audio 2.0, stereo 16-bit at 44.1 kHz). The
computer records what the firmware plays, and only that; what the computer plays comes out of the speaker with it, at
the computer's volume (`firmware/shared/UsbAudio.hpp`, called on every block).

## Build

From this folder (`firmware/cardenza-vane` in mtilt-suite; the HAL is the submodule `components/CardenzaHAL`):

```sh
git submodule update --init firmware/cardenza-vane/components/CardenzaHAL   # once, from the repository's root
python3 components/CardenzaHAL/tools/cardenza.py doctor        # what this computer still needs
python3 components/CardenzaHAL/tools/cardenza.py build --web   # build/vane.bin and build-web/site
```

The tests, on a computer:

```sh
c++ -std=c++17 -O2 -I main -I components/windcore tests/host_test.cpp -o /tmp/vane-test && /tmp/vane-test
python3 tests/windcore_vs_vane.py ~/Documents/Coding/Vane/WindCore     # needs numpy and a clone of Vane
```

## Try it on a Cardenza

```sh
203cli flash --bin build/vane.bin            # over the USB cable, through the 203 Launcher (which stays)
203cli log --until "sound" --seconds 30      # "sound: WindCore 42416 + 8068 bytes, room ready, ..."
203cli board keys z:down 1500 z:up           # C3 for a second and a half
```

Once a minute the log says what the sound costs and whether the speaker ever ran dry:

```
vane: speaker: 0 buffers ran dry
vane: dsp: wind 81.6% (worst block 125.1%, all counted 125.3%, 516 over), room 26.5%, peak 0.454
```

WindCore takes about 82% of core 1's 2.9 ms blocks. Its slow terms make some blocks longer than that (about
2% of them, up to about 125%); the HAL's 35 ms of DMA buffering absorbs them, and the speaker does not run dry.
The room takes about a quarter of core 0.
