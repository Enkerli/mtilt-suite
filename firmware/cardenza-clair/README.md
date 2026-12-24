# Clair for the Cardenza

Clair, the suite's CC0 FM electric piano, as a firmware for the 203 Systems Cardenza (鸣片), built on
[CardenzaHAL](https://github.com/203-Systems/CardenzaHAL): six patches out of the speaker, played on the keys as an
isomorphic grid or from USB MIDI (MPE included). On the 203 community as **Clair**.

The sound is `packages/clair/cpp/Clair.hpp` of this repository (the same header GloriArp and Twirl use), built here
in float with its slow terms every 16 frames (`CLAIR_REAL`, `CLAIR_CONTROL_FRAMES`; see `main/CMakeLists.txt`), its
voices rendered on both cores. Everything is CC0 (`LICENSE`), the 5 × 7 font (`main/font5x7.h`) included.

## The keys

| Keys | |
| --- | --- |
| rows 2–4 from the second column (q…\\, shift a…ok, opt alt z…space) | the grid: a semitone to the right, a fourth up a row; z is C3 |
| 1–6 | the six patches (USB MIDI program change 0–5 too) |
| 7 8 9 0 | velocity 48, 76, 100, 127 |
| - = | octave down, up (±3) |
| tab (held) | sustain |
| esc | all notes off |
| HOME | the system menu (the HAL's) |

At most four keys sound at once (the key matrix reads four held keys); USB MIDI plays all ten voices. With an SD
card, the patch, octave and velocity are kept in `/sdcard/Apps/clair/Settings/app.cfg`.

## USB audio

The Cardenza is an audio device on the computer (CardenzaHAL's USB Audio 2.0, stereo 16-bit at 44.1 kHz). The
computer records what the firmware plays, and only that; what the computer plays comes out of the speaker with it, at
the computer's volume (`firmware/shared/UsbAudio.hpp`, called on every block).

## Build

From this folder (`firmware/cardenza-clair` in mtilt-suite; the HAL is the submodule `components/CardenzaHAL`):

```sh
git submodule update --init firmware/cardenza-clair/components/CardenzaHAL   # once, from the repository's root
python3 components/CardenzaHAL/tools/cardenza.py doctor        # what this computer still needs
python3 components/CardenzaHAL/tools/cardenza.py build --web   # build/clair.bin and build-web/site
```

## Try it on a Cardenza

```sh
203cli flash --bin build/clair.bin           # over the USB cable, through the 203 Launcher (which stays)
203cli log --until "ready:" --seconds 30     # it prints "clair 0.1.0 ready: <patch>, 10 voices"
203cli board press 1 z                       # keys from the computer; 203cli board screen --out shot.png
```

Once a minute the log says what the synth costs (`dsp …%`, the share of a 2.9 ms block); the screen shows it too.

## Publish

```sh
203cli publish --dry-run   # what the community will check
203cli publish             # the first version writes the firmware's code into 203.json: commit it
```

The page: `docs/description.md` and the screenshots in `docs/screens/` (203.json's `publish.images`). CI publishing
(`.github/workflows/firmware.yml`, from the HAL's template) runs only from a repository's root: it is kept here for
when this firmware moves to a repository of its own.

The rules every firmware on CardenzaHAL follows: [FIRMWARE-PROJECT.md](https://github.com/203-Systems/CardenzaHAL/blob/main/docs/FIRMWARE-PROJECT.md).
