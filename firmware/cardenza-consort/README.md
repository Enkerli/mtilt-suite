# Consort for the Cardenza

Consort, the suite's arranger, as a firmware for the 203 Systems Cardenza (鸣片), built on
[CardenzaHAL](https://github.com/203-Systems/CardenzaHAL). Play a line over chords on the keys; `ok` takes the
last phrase; `1` `2` `3` arrange it for a sax soli, a barbershop quartet or an SATB choir, in three versions, and it
loops with the section in place of the line and the chords; `8` keeps the version heard, and the arranger learns
your taste from the pick. On the 203 community as **Consort**.

- The arranger is mvane yard's C port of the suite's `@enkerli/arrange` (checked against it by its own test
  vectors), with its recorder, chord splitter, adaptive intonation and chord builder: `components/mvane-core`,
  copied unchanged (`SOURCE.md` names the commit). They are GPL-3.0-only, so this firmware is too (`LICENSE`).
- The sound is Clair, `packages/clair/cpp/Clair.hpp` of this repository (CC0), built as in `firmware/cardenza-clair`:
  float, slow terms every 16 frames, voices on both cores. The section's parts play on MIDI channels 2–6, Clair's
  MPE members, each bent to its tuning in their ±48 semitone range.
- `main/Consort.hpp` drives the core and knows nothing of the hardware; `tests/host_test.cpp` plays a phrase into
  it on a desktop, arranges it for each section and checks the loop. `main/main.cpp` is the keys, lights and
  screen. The 5 × 7 font (`main/font5x7.h`) is CC0.

## The keys

| Keys | |
| --- | --- |
| z x c v b n m (held) | a chord on each degree of the mode, voiced close and led from the last one |
| a s d f g h j k l ; ' | the melody: the mode's degrees from its tonic (C4 in C) |
| q w e r t y u i o p [ ] \\ | the melody an octave up |
| shift (held) | the melody a semitone up |
| ok | take: the last phrase (what followed the last silence of 1.5 s), which loops |
| space | play or stop the take |
| 1 2 3 · 4 | arrange for a sax soli, a barbershop quartet, an SATB choir · as played |
| 5 6 7 · 8 | version 1, 2, 3 · keep the version heard (the taste learns) |
| 9 0 · tab | tempo down, up · tap the tempo (chords are read in spans of two beats) |
| - = · opt | the key down, up · the mode (major, minor, dorian, mixolydian, lydian, phrygian) |
| ctrl | chords of four voices over the bass, or three |
| alt | tuned (each chord one harmonic series) or equal temperament |
| , / | the sound (Clair's six) |
| del · esc | forget the take · stop, all notes off |
| HOME | the system menu (the HAL's) |

At most four keys are read at once (the key matrix): a chord key, two melody keys and shift. USB MIDI in sounds
and goes into the history like the keys. With an SD card, the key, mode, tempo, sound and taste are kept in
`/sdcard/Apps/consort/Settings/app.cfg`.

## USB audio

The Cardenza is an audio device on the computer (CardenzaHAL's USB Audio 2.0, stereo 16-bit at 44.1 kHz). The
computer records what the firmware plays, and only that; what the computer plays comes out of the speaker with it, at
the computer's volume (`firmware/shared/UsbAudio.hpp`, called on every block).

## Build

From this folder (`firmware/cardenza-consort` in mtilt-suite; the HAL is the submodule `components/CardenzaHAL`):

```sh
git submodule update --init firmware/cardenza-consort/components/CardenzaHAL   # once, from the repository's root
python3 components/CardenzaHAL/tools/cardenza.py doctor        # what this computer still needs
python3 components/CardenzaHAL/tools/cardenza.py build --web   # build/consort.bin and build-web/site
```

The host test (a C compiler and a C++17 one):

```sh
cd tests && mkdir -p /tmp/consort && for f in ../components/mvane-core/*.c; do cc -std=c99 -O2 -c $f -o /tmp/consort/$(basename $f .c).o; done
c++ -std=c++17 -O2 -I ../main -I ../components/mvane-core host_test.cpp /tmp/consort/*.o -o /tmp/consort/test && /tmp/consort/test
```

## Try it on a Cardenza

```sh
203cli flash --bin build/consort.bin         # over the USB cable, through the 203 Launcher (which stays)
203cli log --until "ready:" --seconds 30     # "consort 0.1.0 ready: C MAJOR, 100 BPM, Air Choir"
203cli board keys z:down d:down 500 d:up g:down 500 g:up z:up   # then: 203cli board press ok 1
```

Arranging logs `arranged SOLI: 3 versions, 16 line notes, 4 chords, in 50 ms`; once a minute the log says what the
synth costs (`dsp …%`, the share of a 2.9 ms block).

## Publish

```sh
203cli publish --dry-run   # what the community will check
203cli publish             # the first version writes the firmware's code into 203.json: commit it
```

The page: `docs/description.md` and the screenshots in `docs/screens/` (203.json's `publish.images`). CI publishing
(`.github/workflows/firmware.yml`, from the HAL's template) runs only from a repository's root.
