# Swoop for the Cardenza

Swoop (the suite's ribbon instrument, `packages/swoop`, `apps/swoop`, `plugins/swoop-dpf`) as a firmware for the 203
Systems Cardenza (鸣片), on [CardenzaHAL](https://github.com/203-Systems/CardenzaHAL). A prototype: built by CI, **not
yet played on a Cardenza**, and not published on the 203 community (that is for Alex to decide).

Its store listing waits as `203.draft.json`: renamed `203.json` when it is published, it gets a card on the site's
Cardenza page (a `port swoop` block in `docs/site.md`, then `npm run sync-cardenza`), which the site's checks then ask for.

## Playing it on keys

The page's ribbons are continuous; the Cardenza has keys, and reads at most four held at once. So each key row is a
ribbon whose keys are its targets, rising from left to right, and plays like one finger on that ribbon:

| | |
| --- | --- |
| a key | the row sounds that target |
| a second key in the row | the note glides there (60 ms a time constant); letting it go glides back |
| two neighbours held | the note sits between their targets: the page's curve, halfway |
| tab (held) | every sounding row bends up a semitone and back: the page's sideways motion |

| Keys | |
| --- | --- |
| row 2 (q…\\) | guides (thirds and sevenths), or every chord tone: ctrl switches |
| row 3 (shift a…ok) | a pentatonic set |
| row 4 (opt alt z…space) | tensions, the colour tones |
| 1 … 8 | the chart's pads: a pad sounds (its bass and guide tones) until the next one; the same pad again lets it go |
| 9 0 | sound: previous, next (eight of Menagerie's, one for the rows and the pad: Hollow lead, Silk reed, Choir, Reedy pad, Flute, Brass, Soft brass, Bowed glass) |
| - = | octave down, up (±2) |
| del | the next chart: Turnaround, Side slip, Minor, Blues in F, Rhythm bridge, Modal |
| esc | everything off |
| fn (held) | the layout: see below |

### One line, and a row alongside it

Swoop is mainly a monophonic instrument: the rows make **one line**, one voice, so a line can cross from row to row.
The row whose latest key came down last leads; the line glides to it, and when that row lets go the line glides back
to the row still held, with no new attack. That is how it is built.

| Hold fn, then | |
| --- | --- |
| ctrl | a voice per row instead (each row its own MPE channel, so rows bend apart), or one line again |
| tab | the bottom row plays **alongside** the line: its own voice on its own channel, for a note now and then with the line; again, it joins the line |

The screen says LINE, LINE+1 (the bottom row alongside, marked + beside its name) or ROWS. Both are kept on the SD
card (`line`, `along`). The page's ribbons alongside can also follow the line by steps in their set; that has no key
gesture here yet.

### Which ribbon each row plays

As built, the rows are guides, penta and tensions. The order shapes the gestures (which ribbon sits under which
finger, which one a hand crosses into), and sometimes one ribbon is all you want; so the rows are adaptable, with
the page's own layout (packages/swoop's, in C: `packages/swoop/cpp/swoop_layout.h`):

| Hold fn, then | |
| --- | --- |
| a key in one row, and let go of fn | only that row plays; the others go silent and dark, staying where they are, so your hand stays put |
| the same again | every row back |
| a key in one row, then in another | the two rows trade ribbons |
| nothing, and let go | every row back, in the order you chose |
| esc | the rows as built |

The next chord's ribbon (the page's fourth) has no row as built and no gesture here to bring it on; a layout kept
on the card that puts it among the first three gives it one. Rows change only with fn held, and every sounding row
lets go when they do.

A held key keeps its column when the pad changes: its note glides to that column's target in the new chord, as a
held finger lands on its nearest target on the page.

USB MIDI out: Swoop's MPE (lower zone, master channel 1, the line on 2, or the rows on 2 to 4, the pads on 5 to 7,
±48 semitones).
USB MIDI in: notes play the sound. With an SD card, the sound, chart, octave, first row, layout, line and row alongside are kept in
`/sdcard/Apps/swoop/Settings/app.cfg` (`rows`: the lanes' order, 2 bits each, first row lowest; `hidden`: a bit per
hidden lane).

## How it is made

- `main/charts.h`: the charts, every pad's ribbons and each row's targets with their names and degrees, worked out
  by Swoop's own model (packages/swoop, on the suite's chord dictionary) with `node tools/make-charts.mjs`. The
  firmware carries no music theory of its own: it plays the page's ribbons.
- `main/Swoop.hpp`: the key rows, the glide, the pads, the layout, as MPE messages, without hardware. `make -C tests` checks it
  on a computer, its MPE through Menagerie's engines.
- `main/main.cpp`: the keys, the lights, the screen, and the sound, which is Menagerie's firmware's
  (`../cardenza-menagerie`: two hosts of one engine on two cores), with its notes kept apart by MPE channel.
- Everything is CC0 (`LICENSE`).

## Build

On CI: `.github/workflows/cardenza-swoop.yml` checks the charts and the key rows, then builds `build/swoop.bin` in
ESP-IDF 5.3.5's container and keeps it as the run's `cardenza-swoop` download.

By hand, from this folder (the HAL is Clair's submodule, shared):

```sh
git submodule update --init firmware/cardenza-clair/components/CardenzaHAL   # once, from the repository's root
python3 ../cardenza-clair/components/CardenzaHAL/tools/cardenza.py build    # build/swoop.bin
203cli flash --bin build/swoop.bin
203cli log --until "ready:" --seconds 30     # "swoop 0.1.0 ready: Hollow lead, Turnaround, 6 charts"
```
