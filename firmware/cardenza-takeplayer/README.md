# Take Player for the Cardenza

The suite's Take Player (`plugins/takeplayer-dpf`, `docs/excerpts/player.js`) on the Cardenza: the takes on the SD card
(and three built in), listed by date with their stars; open one and its MIDI plays on Clair and out over USB MIDI,
its recordings stream from the card, and the screen draws its notes part by part. Rate a take from the device and
the rating goes into the take's own `curation.json`, as the Take Player and the library read it.

Community page: `docs/description.md`; release notes: `CHANGELOG.md`; screens: `docs/screens`.

## How it goes

- **Where takes are found.** Folders under `/MTILT/Takes` and `/Takes` on the card, three levels deep, as the suite
  writes them (`MTILT/Takes/<piece>/<take>`, group takes under `Groups`): MTILT takes (`take.json`), Vane takes and
  plain folders with a MIDI file and recordings. Up to 300, newest first, then the built-in ones.
- **Built in.** Three sample takes from `docs/excerpts/samples/Takes` (a Horns group take, Twirl's two rings and a
  Serpe pattern) live in the firmware, so the player has something to play with no card. They are read-only, and
  their files over 150 KB are left out (Twirl's built-in copy has no recordings).
- **What a take holds.** The main MIDI, plus the MIDI of its add-on lanes (a group take's other tracks) as more
  parts; its recordings: the main one first, then the others (wet before dry before input). `h` cycles what is
  heard: each recording in turn, then Clair playing the MIDI. MIDI always goes out over USB, whatever is heard.
- **Playing.** Seeking chases the controllers and programs, so a part sounds right from wherever it starts. A
  recording is read ahead into a ring in PSRAM (about 3 s) by a task on core 0; the clock waits for a quarter
  second of it before starting, and `...` shows while it waits.
- **Rating** writes `curation.json` beside the take (keeping its tags and title), dated when the clock is set
  (it is when the Cardenza is online). 0 clears the stars.
- **Lending the card.** `d` closes every file and lends the card to the computer over USB as a disk, to copy takes
  on or off; esc or ok takes it back, and the list is read again.

## The keys

| Key | List | Playing |
|---|---|---|
| ; . | previous, next take | previous, next take (and play it) |
| ok, space | open and play | space: play, pause |
| , / | | back, ahead 5 s (shift: 1 s) |
| h | | what is heard: each recording, then Clair |
| l | | loop the take |
| 0..5 | | rate (0 clears) |
| r | look again | |
| d | lend the card to the computer | |
| esc | | back to the list |
| fn + 1..6 | Clair's six sounds | Clair's six sounds |

The lights show the keys in use; while playing, the number keys show the stars and `l` the loop. USB MIDI in plays
Clair. Clair's sound and the loop are remembered.

## How it is made

- `plugins/takeplayer-dpf/core/TakeFile.hpp`: the take's files read in C++ (the MIDI parser, take folders, add-on
  lanes, curation, WAV headers). `plugins/takeplayer-dpf/tests/takefile.test.mjs` checks it against the page's own
  code: 404 MIDI files (400 of them random, 20 broken), the sample take folders and curations.
- `main/main.cpp`: the library, the keys, the screen and the lights.
- `main/audio.cpp`: the clock, Clair (from IRAM, with Clair's float flags) and the recordings' stream. 8, 16, 24 and
  32-bit PCM and 32 and 64-bit float WAVs, mono or stereo, resampled to 44.1 kHz.
- `tools/pack_takes.py` packs the built-in takes into `main/builtin_takes.bin`.

Not in this version (the page has them): tags and titles from the device, the mixer (one recording heard at a
time), markers to jump to, zipped takes, the Vane presets in a take's `state`.

## USB audio

The Cardenza is an audio device on the computer (CardenzaHAL's USB Audio 2.0, stereo 16-bit at 44.1 kHz). The
computer records what the firmware plays, and only that; what the computer plays comes out of the speaker with it, at
the computer's volume (`firmware/shared/UsbAudio.hpp`, called on every block).

## Build

On CI: `.github/workflows/cardenza-takeplayer.yml` builds `build/takeplayer.bin` on every push that touches it (in
ESP-IDF 5.3.5's container) and keeps it as the run's `cardenza-takeplayer` download.

On a Mac, with ESP-IDF 5.3.5 and Clair's CardenzaHAL submodule:

```sh
cd /Users/alex/Documents/Coding/mtilt-suite
git switch cardenza/takeplayer
git submodule update --init firmware/cardenza-clair/components/CardenzaHAL
cd firmware/cardenza-takeplayer
python3 tools/pack_takes.py      # only when the sample takes change
. ~/esp/esp-idf-v5.3.5/export.sh
idf.py set-target esp32s3 && idf.py build
203cli flash --bin build/takeplayer.bin
```
