# Changelog

`203cli publish` takes a version's release notes from its `## <version>` entry here.

## 0.1.3

- Fixed: the screen and keys could stop answering, with the sound playing on, when a setting changed more than about ten seconds after the one before (with an SD card in, and in the web simulator). The cause is in CardenzaHAL; this version keeps clear of it.

## 0.1.2

- USB audio: the Cardenza shows up on the computer as an audio device. Record what it plays straight into a DAW, and play the computer's sound through its speaker.

## 0.1.1

The first published version (0.1.0 did not start in the community's emulator).

- Clair's six patches on the Cardenza's speaker: Clearwater, Velvet Current, Ice Lantern, Pocket Wire, Air Choir, Orbit Glass.
- The keys as an isomorphic grid (a semitone to the right, a fourth up a row; z is C3), with octave shift, sustain and four velocities.
- USB MIDI in, MPE included; program change 0–5 picks the patch.
- Ten voices on both cores; the patch, octave and velocity kept on the SD card.
