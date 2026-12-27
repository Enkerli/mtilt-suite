# ProgGenie for the Cardenza

ProgGenie, the suite's chord-progression generator (Progression Studio's engine, `packages/proggen`), as a firmware
for the 203 Systems Cardenza (鸣片), built on [CardenzaHAL](https://github.com/203-Systems/CardenzaHAL). It walks
the corpus's transition statistics to write a progression, voice-leads it, and loops it in Clair's electric piano
with the bass; at any chord it offers the six chords the corpus most often plays after the one before. On the 203
community as **ProgGenie**.

- The generator is `packages/proggen/cpp/ProgGenie.hpp` of this repository (CC0), a C++ port of the JS checked
  against it: the same seed and settings give the same labels, chord symbols and voicings
  (`packages/proggen/cpp/test`). Its tables (`ProgGenieTables.hpp`, about 250 KB) are generated from the package's
  `transitions.json` and `trigrams.json`. Curation, sections, reharm and modulation are not ported.
- `components/proggen` builds it in double (as the JS walks) and stays in flash; `genie.h` is all `main.cpp` sees:
  settings in, a progression out (chords, voicings, the bars they sound in), suggestions for a slot.
- The sound is `packages/clair/cpp/Clair.hpp` (CC0), as in the Clair firmware, in IRAM.
- `tests/host_test.cpp` runs `genie.cpp` over every setting (the loop fills its bars, every slot sounds, voicings
  stay in range, suggestions and replacing work, seed 1 is the JS's progression). The 5 × 7 font
  (`main/font5x7.h`, printable ASCII, ♭ and ♯) is CC0. The whole firmware is CC0 (`LICENSE`).

## The walk

As in Progression Studio: a weighted Markov walk from the tonic (Imaj7 in major, Im7 in minor) over the corpus's
chord-to-chord counts. **Variety** cuts repeats, quick returns and rote V–I moves (faithful: none; fresh: some;
bold: more). **Temperature** flattens (above 1) or sharpens (below 1) the odds. **Smart** blends in the
second-order context (what followed these two chords), trusted by how often the corpus saw it. **Cadence** ends on
the most common approach to the tonic; **circle** walks the diatonic circle of fifths with the corpus's usual
quality for each degree. The **harmonic rhythm** lays the chords into bars (varied mixes them, by seed); held bars
show `%` and sound the chord again.

Voice leading: **strict** moves each voice the least from the chord before (Tymoczko's minimal voice leading);
**loose** keeps each chord in its voicing and only follows the register; **none** voices every chord at home.

## The keys

| Keys | |
| --- | --- |
| ok · del | a new progression (the next seed) · the seed before |
| space · esc | play or stop the loop · stop, all notes off |
| 1 2 3 4 | method (Markov, cadence, circle) · variety · temperature (0.5–2) · smart context (off, on, deep) |
| 5 6 | harmonic rhythm (quarter, half, whole, two bars, varied) · bars (4, 8, 12, 16) |
| 7 8 | voice leading (strict, loose, none) · voicing (close, open, drop 2, drop 3, spread, rootless, shell) |
| shift + 1 … 8 | the same, backwards |
| 9 0 · tab | tempo down, up · tap the tempo |
| - = · opt | the key down, up (the same chords, respelled) · major or minor |
| , / (left, right) | the slot before, after (stopped: it sounds while held) |
| z x c v b n | put the corpus's 1st … 6th next chord into the slot (stopped: it sounds while held) |
| ctrl · alt | undo the last chord put in · chord names or Roman numerals |
| ; . (up, down) | the sound (Clair's six) |
| HOME | the system menu (the HAL's) |

USB MIDI: every chord and bass note goes out on channel 1; notes in play Clair. With an SD card, the settings, seed,
tempo and sound are kept in `/sdcard/Apps/proggenie/Settings/app.cfg`.

## USB audio

The Cardenza is an audio device on the computer (CardenzaHAL's USB Audio 2.0, stereo 16-bit at 44.1 kHz). The
computer records what the firmware plays, and only that; what the computer plays comes out of the speaker with it, at
the computer's volume (`firmware/shared/UsbAudio.hpp`, called on every block).

## Build

From this folder (`firmware/cardenza-proggenie` in mtilt-suite; the HAL is the submodule `components/CardenzaHAL`):

```sh
git submodule update --init firmware/cardenza-proggenie/components/CardenzaHAL   # once, from the repository's root
python3 components/CardenzaHAL/tools/cardenza.py doctor        # what this computer still needs
python3 components/CardenzaHAL/tools/cardenza.py build --web   # build/proggenie.bin and build-web/site
```

The host test:

```sh
cd tests && c++ -std=c++17 -O2 -I ../components/proggen -I ../../../packages/proggen/cpp \
  host_test.cpp ../components/proggen/genie.cpp -o /tmp/proggenie-test && /tmp/proggenie-test
```

## Try it on a Cardenza

```sh
203cli flash --bin build/proggenie.bin       # over the USB cable, through the 203 Launcher (which stays)
203cli log --until "ready:" --seconds 30     # "proggenie 0.1.0 ready: C major, seed 1, 96 BPM, Clearwater"
203cli board press space ok right x          # play; a new progression; the 2nd slot; its 2nd suggestion
```

Each new progression logs how long it took (about 8 ms on the board); once a minute the log says what the sound
costs (`dsp …%` of a 2.9 ms block).

## Publish

```sh
203cli publish --dry-run   # what the community will check
203cli publish             # the first version writes the firmware's code into 203.json: commit it
```
