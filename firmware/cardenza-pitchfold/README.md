# PitchFold for the Cardenza

The MTILT Suite's pitch-class-set quantizer, [PitchFold](https://github.com/Enkerli/PitchFold), as a firmware for
the 203 Systems Cardenza (鸣片), built on [CardenzaHAL](https://github.com/203-Systems/CardenzaHAL). Every note, from
the keys or from USB MIDI, is folded onto a set of pitch classes (a scale, a mode, a chord, any of the 4096), played
in Clair's electric piano on the speaker, and sent out over USB MIDI. On the 203 community as **PitchFold**.

- `components/pitchfold` is PitchFold's own engine (CC0), its files as `SOURCE.md` lists them: `PCSEngine.h` and
  `ScaleData.h` as they are, `VoiceProcessor.h` without JUCE. `tests/host_test.cpp` checks it against PitchFold's
  JavaScript twin (`apps/pitchfold/engine/pcs.js`): over every set, root, note and snap direction, in two output
  ranges, and for the chord builders, the C++ gives the checksums `tests/js_reference.mjs` computes from the JS.
- `main/PitchFold.hpp` is the part without hardware: the plugin's `processBlock` note by note (snap, fold, voice,
  and a note map, so that a note-off lets go of what its note-on made whatever changed in between), the bank's
  browsing, modes, the names on the screen, the keys' octave. `tests/host_test.cpp` checks it too.
- `main/main.cpp` is the keys, the lights, the screen, and the audio: Clair (`packages/clair/cpp`, CC0, the suite's
  own header, shared with the Clair firmware) on both cores, as in the Clair and ProgGenie firmwares. Notes are
  folded in the audio task, beside the synth: a key or a MIDI note is folded and sounds in the same block.
- The 5 × 7 font (`main/font5x7.h`) is CC0, from the suite's other Cardenza firmwares. The firmware is CC0, as
  PitchFold is (`LICENSE`).

From the plugin, left out: the time quantizer and the look-ahead (they need a host's clock), the chord pads, and the
voice modes about channels (Mono Merge, Voice Split).

## The keys

| Keys | |
| --- | --- |
| z x c v b n m | the white keys of one octave from C |
| s d g h j | the black keys, above them (a tracker's keyboard) |
| - = | the keys' octave down, up (C1 to C7) |
| q w e r t y u i o p [ ] | C to B: put a pitch class in the set, or take it out |
| shift + q … ] | that pitch class as the set's root (the set moves with it) |
| , / | the root a semitone down, up |
| 1 … 8 | the bank's families: Diatonic, Pentatonic, Jazz Minor, Harmonic Minor, Symmetric, Bebop, Blues, Chordal; again: the next mode (shift: the one before) |
| ok | the same notes from the set's next note up: Ionian, Dorian, Phrygian … (shift: down) |
| 9 | invert: the other notes |
| 0 | bypass: every note passes (the set is kept) |
| tab | the snap: auto (up when the melody rises, down when it falls), nearest, up, down |
| \ | the voices: through, spread (the set's notes stacked above the note), chordize (the set as intervals above it) |
| space | play the set up and down |
| ; . | the sound (Clair's six) |
| del | sharps or flats |
| esc | stop, all notes off |
| HOME | the system menu (the HAL's) |

The screen shows the set's root and name (the bank's, whatever it was made from: Ionian without F and B is
"Pentatonic: Major"), the last note in and where it went, the snap, the voices, a pitch-class clock (the set's
notes joined, its root ringed, the notes sounding lit), and under everything where each of the twelve keys lands.
The lights follow: the family, the set's pitch classes and its root, the keys whose notes are in the set.

USB MIDI in is folded the same way; all notes off (CC 120, 123) is a panic; anything else passes, to the synth and
out. With an SD card the set, its root, the snap, the voices, the octave and the sound are kept in the app's
settings file.

## USB audio

The Cardenza is an audio device on the computer (CardenzaHAL's USB Audio 2.0, stereo 16-bit at 44.1 kHz). The
computer records what the firmware plays, and only that; what the computer plays comes out of the speaker with it, at
the computer's volume (`firmware/shared/UsbAudio.hpp`, called on every block).

## Build

From this folder (`firmware/cardenza-pitchfold` in mtilt-suite; the HAL is the submodule `components/CardenzaHAL`):

```sh
git submodule update --init firmware/cardenza-pitchfold/components/CardenzaHAL   # once, from the repository's root
python3 components/CardenzaHAL/tools/cardenza.py doctor        # what this computer still needs
python3 components/CardenzaHAL/tools/cardenza.py build --web   # build/pitchfold.bin and build-web/site
```

The tests, on a computer:

```sh
c++ -std=c++17 -O2 -I components/pitchfold -I main tests/host_test.cpp -o /tmp/pitchfold-test && /tmp/pitchfold-test
node tests/js_reference.mjs     # the JS twin's checksums, as host_test.cpp has them
```

## Try it on a Cardenza

```sh
203cli flash --bin build/pitchfold.bin       # over the USB cable, through the 203 Launcher (which stays)
203cli board keys z:down 300 z:up s:down 300 s:up   # C4, then C#4: folded to D4 (rising: up)
```

Once a minute the log says what the sound costs:

```
pitchfold: dsp 15.8% (worst block 76.3%), 71 notes folded; reset reason 3, internal RAM free 78311 (largest 31744)
```
