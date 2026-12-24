# Menagerie for the Cardenza

Menagerie (a working name), the suite's many-engine synth, as a firmware for the 203 Systems Cardenza (鸣片), built on
[CardenzaHAL](https://github.com/203-Systems/CardenzaHAL) as Clair's firmware is (`../cardenza-clair`): fifteen
engines and their presets out of the speaker, played on the keys as an isomorphic grid or from USB MIDI, with drift
to let a held sound wander. Not published on the 203 community: that is for you to decide.

The sound is `packages/menagerie/cpp` of this repository (the same engines as the page, the plugin and Vane), built
here in float (`MENAGERIE_REAL`), with wavetables of 1024 samples a cycle instead of the page's 2048 and a 1 s
made-here sample for PCM and granular (`main/CMakeLists.txt`). Clair is its own header, `packages/clair/cpp`.
Fieldwork studies are left out: they need a study from a file, which this first version has no way to bring.
Everything is CC0 (`LICENSE`).

## The keys

| Keys | |
| --- | --- |
| rows 2–4 from the second column (q…\\, shift a…ok, opt alt z…space) | the grid: a semitone to the right, a fourth up a row; z is C3 |
| 1 2 | engine: previous, next |
| 3 4 | preset: previous, next |
| 5 | drift on or off |
| 7 8 9 0 | velocity 48, 76, 100, 127 |
| - = | octave down, up (±3) |
| tab (held) | sustain |
| esc | all notes off |
| HOME | the system menu (the HAL's) |

USB MIDI: notes, CC1 mod, CC2 or CC11 and channel pressure as pressure, bend; CC0 picks the engine by its number
(the page's order, 0 subtractive to 14 Clair), program change the engine's preset. With an SD
card, the engine, preset, octave, velocity and drift are kept in `/sdcard/Apps/menagerie/Settings/app.cfg`.

USB audio: the Cardenza is an audio device on the computer, stereo 16-bit at 44.1 kHz. The computer records what
it plays (only that), and what the computer plays comes out of the speaker with it, at the computer's volume. The
title line says USB AUDIO while either stream runs.

## Voices, and what it takes to fit

Each sound runs on both cores: two hosts of the same engine, one rendered by the audio task on core 1 and one by a
partner task on core 0 at the same time, each new note going to the one holding fewer. How many voices depends on
what one costs (`VoicesFor` in `main/main.cpp`), chosen for a worst block under about 90% of its 2.9 ms with six-note
chords and drift on:

| Voices | Engines |
| --- | --- |
| 6 | subtractive, FM, phase distortion, formant, Karplus-Strong, modal, waveguide, PCM |
| 5 | wavetable, wavesequence, wavefolding |
| 4 | Clair |
| 3 | vector |
| 2 | additive (16 partials at most, not 48), granular (8 grains overlapping at most) |

What made it fit, all in this folder (the engines' headers are untouched):

- `main/fastmath.c` takes over `sinf`, `cosf`, `expf`, `powf`, `fmodf`, `floorf` and the like through the linker's
  `--wrap`: newlib's are exact and cost hundreds of cycles, called for every sample. These are good to about 1e-6.
- `-fno-threadsafe-statics`: the wavetables are a function static read for every sample, and its guard took a lock
  each time. `mg::prepare()` builds them in `app_main`, before the audio starts.
- Drift walks on the keys' task, not the audio task: the settings' ranges are doubles, which this FPU lacks.
- All of `main` runs from IRAM (`main/linker.lf`), the screen's frame lives in PSRAM.

## Build

On CI: `.github/workflows/cardenza-menagerie.yml` builds `build/menagerie.bin` on every push that touches it (in
ESP-IDF 5.3.5's container) and keeps it as the run's `cardenza-menagerie` download.

By hand, from this folder (the HAL is Clair's submodule, `firmware/cardenza-clair/components/CardenzaHAL`, shared):

```sh
git submodule update --init firmware/cardenza-clair/components/CardenzaHAL   # once, from the repository's root
python3 ../cardenza-clair/components/CardenzaHAL/tools/cardenza.py doctor   # what this computer still needs
python3 ../cardenza-clair/components/CardenzaHAL/tools/cardenza.py build    # build/menagerie.bin
```

## Try it on a Cardenza

```sh
203cli flash --bin build/menagerie.bin       # over the USB cable, through the 203 Launcher (which stays)
203cli log --until "ready:" --seconds 30     # "menagerie 0.1.0 ready: <engine>, <preset>, 6 voices"
```

Once a minute the log says what the engine costs (`dsp …%`, the share of a 2.9 ms block); the screen shows it too.
When a sound is replaced, a `cost:` line gives what it took while it sounded: the mean and worst block, and each
core's own share.
