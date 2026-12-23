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
(the page's order, 0 subtractive to 14 Clair), program change the engine's preset. Six voices, one core. With an SD
card, the engine, preset, octave, velocity and drift are kept in `/sdcard/Apps/menagerie/Settings/app.cfg`.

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
Nobody has played it on a Cardenza yet: the heavier engines (additive, granular, waveguide) may need fewer voices.
