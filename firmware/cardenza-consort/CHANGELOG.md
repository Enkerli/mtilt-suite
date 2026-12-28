# Changelog

`203cli publish` takes a version's release notes from its `## <version>` entry here.

## 0.1.2

- Fixed: the screen and keys could stop answering, with the sound playing on, when a setting changed more than about ten seconds after the one before (with an SD card in, and in the web simulator). The cause is in CardenzaHAL; this version keeps clear of it.

## 0.1.1

- USB audio: the Cardenza shows up on the computer as an audio device. Record what it plays straight into a DAW, and play the computer's sound through its speaker.

## 0.1.0

The first version.

- Play a line over chords on the keys: a chord on each degree of the mode (z to m), the melody on the two rows above.
- ok takes the last phrase from an always-on history; it loops at once.
- 1 2 3 arrange it for a sax soli, a barbershop quartet or an SATB choir, in three versions (5 6 7); 4 plays it as played.
- 8 keeps the version heard, and the arranger learns your taste from the pick.
- Each chord the section strikes tuned as one harmonic series (alt: equal temperament).
- Twelve keys, six modes, tap tempo; Clair's six sounds; USB MIDI in, kept in the history too.
