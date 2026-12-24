# GloriArp for the Cardenza

GloriArp, the suite's groove learner, as a firmware for the 203 Systems Cardenza (鸣片), built on
[CardenzaHAL](https://github.com/203-Systems/CardenzaHAL) as Clair's firmware is (`../cardenza-clair`). Play a part
over a progression and it learns how you play it: where the hits fall, how they lean, what each note is to its
chord. Then it plays that part back over any chords, in your feel, a little different every round.

Three parts, taught one at a time and played back together as a small band: comping, bass and melody. The sound is
Clair's electric piano (`packages/clair/cpp`); everything GloriArp plays also goes out over USB MIDI.

The learner is `packages/learner/cpp/Learner.hpp` of this repository: the plugin's TypeScript learner in C++,
checked note for note against it by the suite's tests (`packages/learner/cpp/native.test.js`). Same bars learned,
same seed: the same take as the plugin. Everything is CC0 (`LICENSE`).

## How it goes

1. Type a progression (tab), or keep the one there: `Dm7 | G7 | Cmaj7 | A7`.
2. Pick a part (1 comping, 2 bass, 3 melody) and press space: the clock runs the progression with a soft backing.
3. Play along. Every bar you play is learned over the chord it was played against.
4. Press ok: PLAY. Each part you taught plays a take, `rounds` times round the progression, drifting each round.
   4 makes a new take; 5 and 6 set how far it strays from what you played and how often it leaves your bar order.

The keys are chord-aware, so a part can be taught without knowing the keyboard: the a row plays the chord's own
scale from its root (1 9 3 11 5 13 7, each as the learner hears it over that chord), the q row the same an octave
up, and the z row the chord itself, as voicings rising (comping) or its tones (bass, melody). shift moves every
note a semitone up: the learner keeps those as approach notes and leans into the next chord the same way.

## The keys

| Keys | |
| --- | --- |
| space | run, stop the clock (from bar 1) |
| ok | LISTEN (learn what you play) or PLAY (the parts you taught) |
| 1 2 3 | the part you teach: comping, bass, melody |
| 4 | a new take (the next seed) |
| 5 6 | variation, wander: up 10% (shift: down) |
| 7 | rounds round the progression in one loop: 1, 2, 4, 8 |
| 8 | backing: off, pads, beats |
| 9 0 | tempo down, up by 5 (shift: by 1) |
| - = | octave down, up (±2) |
| del, twice | forget the part being taught |
| tab | type the progression: `\|` between bars, `%` repeats one, ok keeps it, esc the old one |
| fn + 1…6 | Clair's six sounds |
| a row (a…') | the chord's scale from its root |
| q row (q…\\) | the same, an octave up |
| z row (z…/) | the chord: voicings (comping), its tones (bass, melody) |
| shift | notes a semitone up |
| opt, alt (held) | soft, accent (velocity 50, 120; 92 otherwise) |
| esc | stop, all notes off |
| HOME | the system menu (the HAL's) |

USB MIDI in sounds and is learned like the keys. What GloriArp plays goes out on channel 1 (comping), 2 (bass) and
3 (melody); the backing stays inside. With an SD card, the progression, tempo, part, settings and sound are kept in
`/sdcard/Apps/gloriarp/Settings/app.cfg`. What was learned is not kept yet: it lasts until the Cardenza restarts.

## How it is made

- `main/audio.cpp`: Clair on both cores (as the Clair firmware), and the clock. The clock plays the loop and cuts
  what is played into bars while listening, block by block (2.9 ms), so the feel of a take and of a musicker's
  playing is kept to the block, not to the keys' 10 ms poll. A note played within a 32nd before a barline belongs
  to the next bar; a note held over a barline is cut there, as the plugin captures. It runs from IRAM, compiled
  with Clair's float flags (`-ffast-math`, `-fsingle-precision-constant`).
- `main/main.cpp`: the keys, the screen, learning and takes, in flash, compiled to standard maths: the learner
  computes in double and compares against infinity, as the TypeScript does. Each bar is learned in 1–4 ms; a take
  of two parts, four bars, two rounds is made in about 40 ms when PLAY starts or a setting changes.
- The loop is two buffers in PSRAM: the clock plays one while a new take fills the other, taken at the next barline.

Measured with two parts playing and the backing: DSP 49% on average, worst block 69%.

Not in this version (the plugin has them): drums, a chord channel, chords detected from what is played (here a bar
is always learned over the progression's chords), MIDI files, and keeping models.

## USB audio

The Cardenza is an audio device on the computer (CardenzaHAL's USB Audio 2.0, stereo 16-bit at 44.1 kHz). The
computer records what the firmware plays, and only that; what the computer plays comes out of the speaker with it, at
the computer's volume (`firmware/shared/UsbAudio.hpp`, called on every block).

## Build

On CI: `.github/workflows/cardenza-gloriarp.yml` builds `build/gloriarp.bin` on every push that touches it (in
ESP-IDF 5.3.5's container) and keeps it as the run's `cardenza-gloriarp` download.

On a Mac, with ESP-IDF 5.3.5 and Clair's CardenzaHAL submodule:

```sh
cd /Users/alex/Documents/Coding/mtilt-suite
git switch cardenza/gloriarp
git submodule update --init firmware/cardenza-clair/components/CardenzaHAL
cd firmware/cardenza-gloriarp
. ~/esp/esp-idf-v5.3.5/export.sh
idf.py set-target esp32s3 && idf.py build
203cli flash --bin build/gloriarp.bin
```
