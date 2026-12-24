# Serpe for the Cardenza

Serpe, the suite's rhythm pattern explorer, as a firmware for the 203 Systems Cardenza (鸣片), built on
[CardenzaHAL](https://github.com/203-Systems/CardenzaHAL). Four lanes, each a rhythm written in UPI (Serpe's
notation) and typed on the Cardenza's own keys, each played by a drum of the suite's synthesised kit, clocked as
Serpe clocks them. On the 203 community as **Serpe**.

- UPI is mvane yard's C port of the suite's parser (`packages/upi`), checked against it by its own vectors:
  `components/mvane-upi`, copied unchanged (`SOURCE.md` names the commit and what this subset leaves out: R(),
  LS(), PD(), ;N, lengthening). It is GPL-3.0-only, so this firmware is too (`LICENSE`).
- The drums are `packages/drumsynth/cpp/DrumSynth.hpp` of this repository (CC0), a C++ port of the suite's JS
  voices checked against them (`packages/drumsynth/cpp/tests`), here in float with a table sine.
- `main/Serpe.hpp` is the lanes and their clock, apart from the hardware; `tests/host_test.cpp` parses every preset
  and checks where the hits land (cycle lock, step lock, progressions, accents, mutes). `main/main.cpp` is the keys,
  lights, screen and sound. The 5 × 7 font (`main/font5x7.h`, all of printable ASCII) is CC0.

## The clock

- **Cycle lock** (Serpe's default, polyrhythm): every lane spans the same cycle (1 to 8 beats), a lane's step is the
  cycle over its own steps, so E(3,8) against E(4,16) or E(5,12) is a true cross-rhythm.
- **Step lock** (polymeter): every step is a sixteenth; lanes of different lengths drift and realign.

A progressive lane (`E(1,8)>8`, `tresillo%1`) changes each time it comes round. The arrows' transforms (onsets toward
a number by Barlow's indispensability, rotation) apply after that, as Serpe's panel does.

## The keys

| Keys | |
| --- | --- |
| 1 2 3 4 · 5 6 7 8 | the lane to work on · mute or unmute lanes 1–4 |
| ok | write the lane's pattern: the keys type (shift for `( ) { } > % : +` and capitals), del erases, ok plays it, esc leaves it |
| q … p, a … l, z … m | a rhythm to try on the lane (names, Euclid, Barlow, Wolrab, Morse, cross-rhythms, progressions) |
| space · esc | play or stop · stop |
| 9 0 · tab | tempo down, up · tap the tempo |
| - = · ctrl | the cycle shorter, longer (1–8 beats) · cycle lock or step lock |
| ; . (up, down) | more, fewer onsets, by Barlow's indispensability |
| , / (left, right) | rotate the lane |
| opt alt | the lane's drum: next, previous (kick, crash, snare, clap, low tom, closed hat, pedal hat, mid tom, open hat, ride) |
| del | the lane silent |
| HOME | the system menu (the HAL's) |

USB MIDI: every hit goes out on channel 10 as its GM drum note; notes in play the kit (any channel). With an SD
card, the lanes, drums, mutes, tempo and clock are kept in `/sdcard/Apps/serpe/Settings/app.cfg`.

## USB audio

The Cardenza is an audio device on the computer (CardenzaHAL's USB Audio 2.0, stereo 16-bit at 44.1 kHz). The
computer records what the firmware plays, and only that; what the computer plays comes out of the speaker with it, at
the computer's volume (`firmware/shared/UsbAudio.hpp`, called on every block).

## Build

From this folder (`firmware/cardenza-serpe` in mtilt-suite; the HAL is the submodule `components/CardenzaHAL`):

```sh
git submodule update --init firmware/cardenza-serpe/components/CardenzaHAL   # once, from the repository's root
python3 components/CardenzaHAL/tools/cardenza.py doctor        # what this computer still needs
python3 components/CardenzaHAL/tools/cardenza.py build --web   # build/serpe.bin and build-web/site
```

The host test:

```sh
cd tests && cc -std=c99 -O2 -c ../components/mvane-upi/upi.c -o /tmp/upi.o
c++ -std=c++17 -O2 -I ../main -I ../components/mvane-upi host_test.cpp /tmp/upi.o -o /tmp/serpe-test && /tmp/serpe-test
```

## Try it on a Cardenza

```sh
203cli flash --bin build/serpe.bin           # over the USB cable, through the 203 Launcher (which stays)
203cli log --until "ready:" --seconds 30     # "serpe 0.1.0 ready: 110 BPM, cycle lock, lanes E(4,16) | ..."
203cli board press space 4 r                 # play; lane 4; E(7,12)
```

Once a minute the log says what the drums cost (`dsp …%` of a 2.9 ms block) and how many hits so far.

## Publish

```sh
203cli publish --dry-run   # what the community will check
203cli publish             # the first version writes the firmware's code into 203.json: commit it
```
