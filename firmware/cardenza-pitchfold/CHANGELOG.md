# Changelog

`203cli publish` takes a version's release notes from its `## <version>` entry here.

## 0.1.2

- Fixed: the screen and keys could stop answering, with the sound playing on, when a setting changed more than about ten seconds after the one before (with an SD card in, and in the web simulator). The cause is in CardenzaHAL; this version keeps clear of it.

## 0.1.1

- USB audio: the Cardenza shows up on the computer as an audio device. Record what it plays straight into a DAW, and play the computer's sound through its speaker.

## 0.1.0

The first version.

- PitchFold, the MTILT Suite's pitch-class-set quantizer, on the Cardenza: its own engine, which gives the same
  notes as its JavaScript twin for every set, root, note and snap direction.
- Every note from the keys or from USB MIDI folded onto the set and played in Clair's electric piano, and sent out
  over USB MIDI: the Cardenza as a MIDI effect between a controller and a computer.
- The scale bank's 47 sets in eight families, the next mode from ok, any of the 4096 sets from the twelve
  pitch-class keys, the root on shift or the arrows; invert and bypass.
- Snap auto, nearest, up or down; voices through, spread or chordize, as in the plug-in.
- A pitch-class clock, the last note in and out, and where each of the twelve keys lands.
