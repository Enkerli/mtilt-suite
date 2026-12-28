# Changelog

`203cli publish` takes a version's release notes from its `## <version>` entry here.

## 0.1.2

- Fixed: the screen and keys could stop answering, with the sound playing on, when a setting changed more than about ten seconds after the one before (with an SD card in, and in the web simulator). The cause is in CardenzaHAL; this version keeps clear of it.

## 0.1.1

- USB audio: the Cardenza shows up on the computer as an audio device. Record what it plays straight into a DAW, and play the computer's sound through its speaker.

## 0.1.0

The first version.

- Four lanes of rhythm, each written in UPI, Serpe's notation, typed on the Cardenza's own keys with a live preview.
- Euclidean, Barlow and Wolrab, polygons, additive groups, binary, hex, onset lists, Morse, names, combinations,
  accents, and progressive patterns that change each time round.
- Cycle lock (one shared cycle: true cross-rhythms) or step lock (polymeter); 1 to 8 beats a cycle; tap tempo.
- A pattern to try on every letter key; onsets by Barlow's indispensability and rotation on the arrows.
- The suite's synthesised drum kit, ten sounds; every hit out over USB MIDI (channel 10), drum notes in play the kit.
