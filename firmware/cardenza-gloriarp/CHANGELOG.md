# Changelog

`203cli publish` takes a version's release notes from its `## <version>` entry here.

## 0.1.2

- Fixed: the screen and keys could stop answering, with the sound playing on, when a setting changed more than about ten seconds after the one before (with an SD card in, and in the web simulator). The cause is in CardenzaHAL; this version keeps clear of it.

## 0.1.1

- USB audio: the Cardenza shows up on the computer as an audio device. Record what it plays straight into a DAW, and play the computer's sound through its speaker.

## 0.1.0

- Teach three parts (comping, bass, melody) by playing along to a progression; GloriArp plays them back together over any chords, in your feel, drifting each round.
- The suite's groove learner, note for note the plugin's.
- Type the progression on the keys (bar notation: `Dm7 G7 | Cmaj7 | %`).
- Chord-aware keys: the chord's scale on two rows, its voicings or tones on the third; shift for approach notes, opt and alt for soft and accent.
- Variation, wander, rounds (1, 2, 4, 8), a new take on one key; tempo, octave, a soft backing (pads or beats).
- Clair's six electric piano sounds; USB MIDI in (learned too) and out (channels 1-3).
