# Changelog

`203cli publish` takes a version's release notes from its `## <version>` entry here.

## 0.1.2

- Fixed: the screen and keys could stop answering, with the sound playing on, when a setting changed more than about ten seconds after the one before (with an SD card in, and in the web simulator). The cause is in CardenzaHAL; this version keeps clear of it.

## 0.1.1

- USB audio: the Cardenza shows up on the computer as an audio device. Record what it plays straight into a DAW, and play the computer's sound through its speaker.

## 0.1.0

The first version.

- Chord progressions walked from the suite's corpus statistics, the same walk as Progression Studio: the same seed
  and settings give the same chords.
- The walk's settings: Markov, Markov with a cadence, or the circle of fifths; variety (faithful, fresh, bold);
  temperature; the "smart" trigram context.
- Harmonic rhythm (quarter, half, whole, two bars, varied) over 4, 8, 12 or 16 bars, in any key, major or minor.
- Voice leading (strict, loose, none) and seven voicings, played in a loop by Clair's electric piano, with the bass.
- The corpus's six most common next chords for any slot, one key each to put in; undo.
- Chord names or Roman numerals; tap tempo; everything played goes out over USB MIDI (channel 1).
