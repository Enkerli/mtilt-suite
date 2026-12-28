# Changelog

`203cli publish` takes a version's release notes from its `## <version>` entry here.

## 0.1.2

- Fixed: the screen and keys could stop answering, with the sound playing on, when a setting changed more than about ten seconds after the one before (with an SD card in, and in the web simulator). The cause is in CardenzaHAL; this version keeps clear of it.

## 0.1.1

- USB audio: the Cardenza shows up on the computer as an audio device. Record what it plays straight into a DAW, and play the computer's sound through its speaker.

## 0.1.0

- The takes on the SD card (`MTILT/Takes`, `Takes`), newest first, with their stars, and three sample takes built in for when there is no card.
- A take's MIDI plays on Clair and goes out over USB MIDI; its recordings stream from the card. `h` picks what is heard: each recording, or Clair.
- The screen draws the take's notes part by part, its breath and markers, and where it is.
- Seek 5 s (or 1 s), loop, next and previous take.
- Rate a take 1 to 5 stars: it is written to the take's own `curation.json`.
- Lend the card to a computer as a USB disk, to copy takes on and off.
