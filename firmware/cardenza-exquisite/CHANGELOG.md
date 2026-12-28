# Changelog

`203cli publish` takes a version's release notes from its `## <version>` entry here.

## 0.1.2

- Fixed: the screen and keys could stop answering, with the sound playing on, when a setting changed more than about ten seconds after the one before (with an SD card in, and in the web simulator). The cause is in CardenzaHAL; this version keeps clear of it.

## 0.1.1

- USB audio: the Cardenza shows up on the computer as an audio device. Record what it plays straight into a DAW, and play the computer's sound through its speaker.

## 0.1.0

- The Exquis grid in intervals mode on the screen (61 pads, turned on its side), a chord's pads lit and a suggested fingering numbered on them: ten suggestions, best first, for the right or left hand.
- The suggestions are Exquisite Fingerings' own (with no handprints), checked against the app on 3,192 cases.
- Type a chord (`F#m7b5`, `Bbmaj9`, `G7/B`), or play one: with follow on, the chord you hold becomes the one shown.
- The keys play the Exquis layout on three rows: a semitone along a row, a major third up and right, a minor third up and left.
- Pad labels: fingers, note names or degrees; the grid's lowest note and the keys' octave can move.
- Space sounds the fingering; Clair's six electric piano sounds; USB MIDI in (sounds and lights the grid) and out.
