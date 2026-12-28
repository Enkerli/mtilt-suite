# Learn once, play locally

`packages/learn-once` (CC0, 2026-12-27). A model is fitted **once**, on whatever computer is at hand, and what
travels is a few tables of numbers a musicker can open, hear and edit: in Pd vanilla or plugdata (on an iPad too),
in one offline browser page, or as a MIDI file. No network, no account, no samples, no dependencies.

Ported from the CC0 kit *MTILT · Learn once, play locally* (Python), and held to it: the tests check that the port
writes the kit's own example groove, voice, validation numbers, probe and drum MIDI files, and both Pd patches,
byte for byte where the kit wrote bytes.

## The two models

- **A groove** (`groove.json`), from a short, tightly cropped 4/4 drum loop (8 to 64 bars, one channel for the kit).
  Each hit is read to its nearest sixteenth with its signed offset kept (480 PPQ). Whole bars are compared by hits,
  velocities and offsets at each slot and instrument; a few **real bars** are chosen to stand for the rest, and the
  model counts which one followed which, the loop's seam included. The kit is fitted; nothing is invented.
- **A voice** (`voice.json`), from one render of the WindCore probe (`WindCore-probe.mid`: notes 48, 55 and 62 at
  CC2 30, 50, 70, 90 and 110, one a second at 60 BPM). Six harmonic amplitudes are measured in two windows of each
  note (25–90 ms, the onset; 360–560 ms, the settled tone) after a ±40-cent search for the sustained pitch. Breath
  30, 70 and 110 are kept; 50 and 90 are held out, and `validation.json` says how well halfway guesses match them
  (total absolute error over total reference amplitude, lower is better; it does not measure how alike they sound).

## What it writes

| File | What it is |
|---|---|
| `Pocket.pd` | The groove as a generative kit on MIDI channel 10, its bars and transitions inside, with timing and accent amounts |
| `Breath.pd` | The voice as six sine waves, MIDI channel 1 with CC2, its nine rows of amplitudes inside |
| `Together.html` | Both models in one offline page, with the kit's arrangement rules (bass, guide tones, lead) and MIDI export |
| `ranking.json` | From `rank`: which of several renders of saved Vane presets is nearest a target, by fitted dynamics only |

## On the Mac

```
cd /Users/alex/Documents/Coding/mtilt-suite
node packages/learn-once/src/cli.js demo --out build/learn-once/practice
node packages/learn-once/src/cli.js band my-loop.mid --channel 10 --cells 5 --out build/learn-once/my-study
node packages/learn-once/src/cli.js wind dry.wav --out build/learn-once/my-study
node packages/learn-once/src/cli.js build --out build/learn-once/my-study
```

`wind` wants a mono or in-phase stereo integer PCM WAV (16, 24 or 32 bit) rendered from beat one of the probe, with
the opening silence kept; `--offset-ms 12` if the whole render is 12 ms late. The kit's README has the full recording
steps for Vane's WindCore. A study folder missing one of the two models takes the kit's example for it.

## Where it goes next

- An **export menu** in the suite: a groove from a GloriArp or Take Player take, a voice from a Vane or Menagerie
  render, written to Pd, the offline page and the suite library.
- The models are small enough for the boards: the groove is a few hundred numbers, the voice 108.

Use material you may analyse and share: representative bars keep real events.
