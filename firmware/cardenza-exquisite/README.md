# Exquisite Fingerings for the Cardenza

A chord on the Exquis' hex grid and a way to finger it, from the suite's Exquisite Fingerings
(`apps/exquisite-fingerings`). Type a chord, or play one; the screen draws the Exquis' 61 pads in intervals mode,
turned on their side, with the chord's pads lit and a suggested fingering numbered on them, best first. The
Cardenza's keys play the same layout. Clair sounds it; USB MIDI goes in and out.

Community page: `docs/description.md`; release notes: `CHANGELOG.md`; screens: `docs/screens`.

## How it goes

- **The grid.** The Exquis' rows run left to right, its lowest (row 0) at the left, each row's pads top to bottom,
  odd rows half a pad lower. Along a row each pad is a semitone up; to the next row a major third (the pad at the
  same height or just below) or a minor third (just above). The lowest pad is C3 unless you move it (6, 7).
- **The chord.** Its pads are lit, its root brighter. The suggestion's pads carry their finger, 1 the thumb to
  5 the little finger, in the finger's colour. The panel shows the chord, its tones, the hand, which suggestion
  of ten, its score and span (in pad widths) and the fingers it uses.
- **The suggestions** are the app's own with no handprints (`apps/exquisite-fingerings/cpp/Fingerings.hpp`): one pad
  per tone from the first six rows, at most three choices of pad per tone, fingered from the lowest row and from
  the thumb's side, scored for a compact span and low rows, best first. Five tones at most get a finger.
- **Follow.** With follow on (4), a chord you hold for a fifth of a second, on the keys or over USB MIDI, becomes
  the chord shown. What you hold is named under FOLLOWING (or PLAYING), and its pads are ringed.

## The keys

| Key | Does |
|---|---|
| tab | type a chord: `Cmaj7`, `F#m7b5`, `Bbmaj9`, `G7/B`, Roman numerals in C (`ii7`); ok keeps it, esc the old one |
| 1, 2 | previous, next fingering |
| 3 | hand: right, left |
| 4 | follow what you play: on, off |
| 5 | pad labels: fingers, note names, degrees |
| 6, 7 | the grid's lowest note down, up (shift: by an octave) |
| -, = | the keys' octave down, up |
| space | sound the fingering (held) |
| esc | all notes off |
| fn + 1..6 | Clair's six sounds |
| q, a, z rows | the Exquis layout: z on the octave's C, a semitone a key along a row, a major third up and right (z to s), a minor third up and left (z to a) |
| shift | the keys a semitone up |
| opt, alt | soft, accent |

The q, a and z rows' lights show the chord: its root brighter, its tones dimmer.

## How it is made

- `main/main.cpp`: the keys, the screen, the suggestions and the chord reading, in flash, in standard maths (the
  scores are compared with the app's limits in double). A chord's ten suggestions take well under a millisecond.
  Typed chords go through the suite's chord reader (`packages/learner/cpp/Learner.hpp`); a chord held is named
  over its quality table, from the lowest note when it can be (C6, not Am7/C), the common qualities first.
- `main/audio.cpp`: Clair on both cores (as the Clair firmware), from IRAM, with Clair's float flags.
- `apps/exquisite-fingerings/cpp/native.test.js` checks `Fingerings.hpp` against the app: 3,192 cases and
  43,029 suggestions, pad for pad and score for score.

Not in this version (the app has them): handprints (learning from your own fingerings), the chromatic layout,
MIDI capture to and from an Exquis' own lights.

## USB audio

The Cardenza is an audio device on the computer (CardenzaHAL's USB Audio 2.0, stereo 16-bit at 44.1 kHz). The
computer records what the firmware plays, and only that; what the computer plays comes out of the speaker with it, at
the computer's volume (`firmware/shared/UsbAudio.hpp`, called on every block).

## Build

On CI: `.github/workflows/cardenza-exquisite.yml` builds `build/exquisite.bin` on every push that touches it (in
ESP-IDF 5.3.5's container) and keeps it as the run's `cardenza-exquisite` download.

On a Mac, with ESP-IDF 5.3.5 and Clair's CardenzaHAL submodule:

```sh
cd /Users/alex/Documents/Coding/mtilt-suite
git switch cardenza/exquisite
git submodule update --init firmware/cardenza-clair/components/CardenzaHAL
cd firmware/cardenza-exquisite
. ~/esp/esp-idf-v5.3.5/export.sh
idf.py set-target esp32s3 && idf.py build
203cli flash --bin build/exquisite.bin
```
