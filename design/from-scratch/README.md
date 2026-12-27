# Four layouts from scratch (27 December 2026)

Menagerie, Trace, Fieldwork and Practice, laid out again from what each one is for, inside the suite's frame
(`packages/ui/components/plugin-frame.js`) and on the paper & ink tokens. The integration week had put the old
layouts into the frame; these replace the layouts themselves. Working prototypes, not the shipped pages: each one
makes sound with the suite's real code, and each says in its own header comment what is real and what is layout
only.

Open `index.html` here to click through all four at phone and desktop width.

## One idea shared by all four: the set surface

No piano keyboard by default. `shared/surface.js` is the playing surface the four use instead: lanes of
continuous pitch, marked with the members of a pitch-class set, played as MPE so every touch keeps its own
unquantized pitch, slide (CC74) and pressure.

- **Where a touch lands:** *free* (exactly where the finger is), *lands on the set* (the nearest member, then
  slides freely: the default) or *set notes only* (steps, no slides).
- **Keys:** the home row plays the set upward from the lowest lane, the row above from the next lane; while a key
  is held, ← → slide to the neighbouring member and ↑ ↓ move the slide; with no key held, ← → move a cursor that
  is announced, and Space plays it. Nothing needs dragging.
- **The set** is one button that names it ("D major pentatonic") with its members, opening the suite's
  pitch-class ring (`shared/set-picker.js`), so a musicker's own set is a tap away from a named one.

Sound (`shared/audio.js`) is Menagerie's own AudioWorklet (`apps/menagerie/worklet.js`); where it can't load,
a plain oscillator voice answers the same messages, and the status row says which one is playing.

## Menagerie: an instrument, not a document

| Before (integration week) | Now |
|---|---|
| Display, knobs, morph and wander, then two octaves of piano keys, then a phrase | The voice and its four strongest settings on top; the set surface where the keys were; the sound library beside it |
| Morph A to B as a play control | Gone from Menagerie: morph moves to the sound lab (your choice C on "Where morph and breed live") |
| Sound browser below on narrow screens | Library is a column on wide screens, under the surface on narrow ones; Clair first among the built-in families, Fieldwork studies playable as sounds |
| Keys only | Lanes by default; pads (the suite's hex grid with the set marked), keys and "my controller" are choices |

The first touch on a lane starts the sound, so the first audible action is the surface itself. Wander stays,
because it is played. Meters show pressure, slide, bend and breath in the suite's dimension colours.

## Trace: an editor

| Before | Now |
|---|---|
| A long page of boxes: summary, playback strip, line, phrases, correction form, what it heard, settings | One transport; the line as the stage; phrases as a strip under it; an inspector beside it |
| A semitone grid by default | Reference lines from the set (the pitch classes behind the line), every semitone, or none |
| Phrase list separate from the line | The phrase strip shows where the view is and marks a phrase as the passage in one tap |

The stage keeps unquantized pitch: the readout gives the cursor's pitch, its distance in cents from the nearest
set member, and its phrase. Every gesture on the stage has a key and a field: ← → move the cursor, `[` `]` mark the
passage, Enter hears it, R reads the cursor. Real tracking (`packages/trace`) of the bench's test lines; the
corrections act on the curve directly here, where the shipped page traces again with hints.

## Fieldwork: a field notebook

| Before | Now |
|---|---|
| Tabs (Play, What it heard, Bring a sound, Sound lab, Keep) under a deck of buttons | The study is the page: hear it, see where it was heard, play it, shape it |
| Provenance inside the Bring tab | Where it comes from (route, licence, recordings, credits) always in view beside the study |
| Bringing a sound as one form | Making a study as five steps: bring, say where it comes from, listen, check, keep |

"Where it was heard" draws each note the study learned from at the pitch it heard, not rounded, with the
harmonics and noise of the chosen one, and the study's own words about it in "What it heard". Real studies
(`packages/fieldwork/examples`) played on Menagerie's study engine. A study plays whole notes for now (its engine
doesn't bend), so its surface steps. The sound lab is laid out here as a tab; how it works stays to be wired.

## Practice: the turn first

| Before | Now |
|---|---|
| A panel of settings with the turn beside Start | A ring that reads across the room is the clock: one arc per bar, coloured by whose turn it is, the phase in words in the middle, Start under it |
| A grid of notes | The line as a lane beside the ring, pitch up and time across, nothing drawn like a keyboard |
| Playing from MIDI or the computer keys | The set surface too, whose marks can follow the chord's scale |

What you play is listed by bar and beat as you played it, to keep or add to the line. Settings stay in closed
sections (your P5 default). Line, chords and replies come from Practice's own code (`docs/excerpts/practice.mjs`).

## Not checked

No real browser, host, app or screen reader was available: each page was run in a simulated page (linkedom) to
check that it loads, that the keys and the main buttons work and that every button has a name. Nothing was heard.
Sizes at 1024 × 768 and 390 px are reasoned from the CSS.

## Trying it on the Mac

```sh
cd /Users/alex/Documents/Coding/mtilt-suite
git fetch origin
git switch design/from-scratch-layouts
python3 -m http.server 8000
```

Then open `http://localhost:8000/design/from-scratch/` in Brave. Press Control-C in Terminal to stop the server.
