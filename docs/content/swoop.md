# Swoop: a ribbon instrument over a chord chart

Swoop is a piece of the MTILT Suite for playing *between* pitches while following chord changes. You choose a chord
on a pad; each ribbon then offers the notes that fit it (guide tones, chord tones, pentatonic, tensions, or the next
chord's tones), and your finger glides through every pitch in between. It started as Alex's Swoop 0.2 (a single page)
and joined the suite on 2026-12-27, using the suite's chord dictionary, its PCS ring and Menagerie's sounds.

It runs as a page in a browser ([apps/swoop](https://github.com/Enkerli/mtilt-suite/blob/main/apps/swoop)), a plugin (CLAP, VST3, AU, LV2), an app on the Mac,
Windows and Linux, an iPad app with its AUv3, and two firmware prototypes: the 203 Systems Cardenza and the M-VAVE
FM-1. Dedicated to the public domain (CC0 1.0).

## Playing it

- **Pads** are the chart's chords. Tap one (or press its number, 1 to 9) to change what the ribbons offer. *Latch*
  keeps a pad sounding until the next one; turn it off for chords that last while you hold.
- **Ribbons** run low to high. Each printed target holds still, and between two targets your finger draws a
  continuous curve. A ribbon's *stability* sets how much it holds: at 0 % there is no plateau, at 100 % only the
  targets sound.
- **Follow the changes.** A held finger glides to its nearest target in the new chord, then moves on from there: F
  over Dm7 stays put on G7, then falls to E on Cmaj7.
- **Sideways motion** bends from where you touched (one or two semitones) and brightens; *tone only* brightens
  without bending. A pen's pressure presses.
- **The keyboard** plays it too: Tab to a ribbon, hold Space or Enter to sound its middle target, Up and Down glide
  to the next target, Left and Right bend, Escape lets go.
- **A ribbon's set** can be changed from its heading, with the suite's PCS ring or the set's number (C = 1 … B = 2048):
  the same numbers as everywhere else in the suite.

The chart is typed (*Dm7 | G7 | Cmaj7 | A7*), taken from three starters, or read from a MIDI file's markers.

## In the suite

- **Its sound** is Menagerie's: three sounds for the ribbons (Silk reed, Glass, Orbit) and Clair's Air Choir for the
  pads, each with its own level.
- **MPE out.** Each finger is its own MPE note with its pitch in bends, so a DAW or a hardware synth hears exactly
  what you played. In a plugin the notes go to the host's MIDI out.
- **Follow the host's chords** (plugin only): chords held on the track's MIDI in become the pad, so Swoop can follow
  a part another piece is playing.
- **Record a take**, then keep it in the library or export it as MIDI. *Continue with…* hands it to Practice or
  Menagerie.
- **Its frame** is the suite's plugin frame: the same top bar, status and handoffs as every other piece.

## On devices (prototypes)

Both are built by CI and checked in simulators; neither has been played on the device yet.

- **Cardenza** (`firmware/cardenza-swoop`): the three key rows are three ribbons (guide tones, chord tones,
  pentatonic, with the next chord a key away), the number keys are pads, and two keys held side by side sound the
  pitch between them. Six built-in charts. Not published on the 203 community.
- **FM-1** (mvane-yard, `swoop/`): white keys play the lead and land on the lane's nearest note, so the keyboard keeps
  its register; leaning on a key slides toward the lane's next note; black keys are the chart's chords. ALGO picks
  the lane, PRESET the chart. MPE out over USB.

Both firmwares get their charts from the same model as the page (`packages/swoop`), so the lanes match exactly.

## What isn't done yet

- Tuning beyond 12 equal steps (MTS-ESP), which Swoop 0.2 didn't have either.
- Nobody has played it with sound in a browser, a host, a Cardenza or an FM-1: the checks so far are automated.
- In Logic Pro, Swoop is an instrument (AU `aumu`), so its MPE out stays inside it; a MIDI-effect version would let
  Logic route it to another instrument.
