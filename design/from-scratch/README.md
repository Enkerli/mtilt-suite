# Four layouts from scratch (27 December 2026)

Menagerie, Trace, Fieldwork and Practice, laid out again from what each one is for, inside the suite's frame
(`packages/ui/components/plugin-frame.js`) and on the paper & ink tokens. The integration week had put the old
layouts into the frame; these replace the layouts themselves. Working prototypes, not the shipped pages: each one
makes sound with the suite's real code, and each says in its own header comment what is real and what is layout
only.

Open `index.html` here to click through all four at phone and desktop width.

## Third pass: built from the design language

The rules now live in the Claude Doc "MTILT design language" (27 December 2026), with an audit of the second pass
and Alex's answers to its questions. This pass rebuilds the four from those rules only:

- **Components own their look.** The page-wide rule that restyled every button and field (and beat the components'
  own rules) is gone; plain controls get zero-specificity defaults (`:where()`), and every button carries a
  component class (`.btn`, `.tab`, `.pnav-btn`, `.list-row`, `.vs-step`, …).
- **Slider with steppers** (`shared/slider.js`, Vane's): relative drag with no jump on touch-down, Shift, Alt or a
  vertical drag for fine; steppers of 24 px (32 px with 44 px of hit area on touch); the value field is sized in
  characters for its longest value, so "as heard" fits; right-click or a long press opens Reset to default and
  Type a value; the wheel moves only the focused slider. Track edges in border-strong, thumbs ringed in ink, fills
  in darker inks of the dimension colours where the light theme needs 3:1.
- **The suite's transport and range slider.** Trace uses `createTransport` (reverse, ping-pong, forward; Space via
  `bindPlayKey`) and `createRangeSlider` through `shared/range.js`, which adds a value field and a pair of steppers
  at each end. `range-slider.js` imports `@enkerli/theory`, which has no built dist here, so the page maps it to
  `shared/theory-shim.js` in an import map.
- **Ribbons on paper** (`shared/ribbon.js`): an ink edge, a tick for every note with its stability as a band, named
  pills only where there are 28 px (else the tonic and guide tones only), and under 12 px per note a moving window
  of an octave and a half that follows the finger and the keys. No swoops and no Swoop colours: those are Swoop's.
- **Accent in three places:** the title pill's dot, ribbons' held notes and the current row. Everything else is ink.
- **Menagerie opens on its pads**, All settings shows only what Shape doesn't, the scope says what it will show.
  **Fieldwork's** notes are equal buttons in pitch order under a pitch line of ticks. **Practice** has two columns
  that don't share row heights. **Trace's** readout and zoom sit above the line, and Apply is its one main action.
- The "Across the suite" sketch page is gone; it showed other pieces through prototype parts.
- **Accent options:** `accent-options.html` shows Trace with the frame's stripe, the focus ring and the range band in ink
  or the piece's accent (options A to D), and Menagerie's tonic pad filled or in ink, each in light and dark, for Alex
  to choose from. The options come from `shared/audit.js` (`?stripe=`, `?ring=`, `?band=`, `?tonic=`, `?click=`,
  `?focus=`, `?scroll=`).
- **Phone widths:** `audit.html` shows each page in frames exactly 390 and 320 px wide, as tall as the page, each
  saying whether its page fits (a headless browser won't make its window narrower than 500 px). `?page=trace` shows
  one page, `?theme=dark` passes the theme on.
- **Width check:** add `?audit=1` to any page's address for a line at the top showing its scroll width against the window's;
  `?theme=dark` (or `light`) forces a theme for headless screenshots (`shared/audit.js`).

## Second pass: one suite, not a sub-suite

Alex's words on the first pass: it looked like "lofi wireframes, without the stylings from the rest of the suite",
knobs "too small, too hard to read", and "all the pieces should belong to the suite, from Vane and Menagerie to
Consort and Swoop". So the layouts stay, and what they are built from changes to the parts the polished pieces
already use:

- **Type and paper:** Inter Tight and JetBrains Mono from `packages/ui/fonts.css` (the first pass fell back to
  system fonts), Vane's panels (radius 20, soft shadow), sunken wells and eyebrow labels (`shared/proto.css`).
- **Title pill:** ‹ name ● › for the sound, study or chart, as Vane's preset, with a dot once it's changed.
- **Labelled sliders** (`shared/slider.js`), as Vane's: label and value in view, − and + always there, the value
  a field to type in, the track 8 px (14 px on touch) in the colour of what it shapes, the setting's own words at
  each end, a centre mark when it's bipolar. Sideways drag, Shift fine, a tap jumps, double-click or a long press
  resets; arrows, Page, Home, End and Backspace on the keys. They replace every small knob.
- **Ribbons** (`shared/ribbon.js`), as Swoop's (docs/SWOOP.md on swoop/first-slice): vertical, low to high, the
  set's notes as pill targets, a stability per ribbon (0 %: every pitch; 100 %: set notes only), sideways bends
  (± 1, ± 2 or tone only) and brightens, a pen presses. Keys: Tab to a ribbon, ↑ ↓ choose, hold Space or Enter,
  ← → bend, Escape lets go. They replace the horizontal set surface of the first pass (`shared/surface.js`,
  removed).
- **Set pill:** the set named in words with its PCS number, opening the pitch-class ring.
- **Transport, chord pads, segmented strips, pill tabs, ink for the main verb**, as in Consort, Swoop and Vane.

`suite/` shows the same parts in sketches of Swoop, Vane and Consort, with a table of each shared part and
gesture and where it appears. They are sketches built from these files, not those pieces' pages.

Sound (`shared/audio.js`) is Menagerie's own AudioWorklet (`apps/menagerie/worklet.js`), played as MPE so every
touch keeps its own unquantized pitch, slide (CC74) and pressure; where it can't load, a plain oscillator voice
answers the same messages, and the status row says which one is playing.

## Menagerie: an instrument, not a document

| Before (integration week) | Now |
|---|---|
| Display, knobs, morph and wander, then two octaves of piano keys, then a phrase | The voice and its four strongest settings on top; the set surface where the keys were; the sound library beside it |
| Morph A to B as a play control | Gone from Menagerie: morph moves to the sound lab (your choice C on "Where morph and breed live") |
| Sound browser below on narrow screens | Library is a column on wide screens, under the surface on narrow ones; Clair first among the built-in families, Fieldwork studies playable as sounds |
| Keys only | Three ribbons by default (Low, Middle, High; steadier low, freer high); pads, keys and "my controller" are choices |
| Small knobs | Vane's labelled sliders, full width for the four main settings, compact for all settings |

The first touch on a ribbon starts the sound, so the first audible action is the surface itself. Wander stays,
because it is played. Meters show pressure, slide, bend and breath in the suite's dimension colours.

## Trace: an editor

| Before | Now |
|---|---|
| A long page of boxes: summary, playback strip, line, phrases, correction form, what it heard, settings | The suite's transport; the line as the stage; phrases as a strip of pills under it; an inspector beside it |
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
doesn't bend), so its two ribbons hold every note still. Its six controls are bipolar sliders: the middle is as
it was heard. The sound lab is laid out here as a tab; how it works stays to be wired.

## Practice: the turn first

| Before | Now |
|---|---|
| A panel of settings with the turn beside Start | A ring that reads across the room is the clock: one arc per bar, coloured by whose turn it is, the phase in words in the middle, Start under it |
| A grid of notes | The line as a lane beside the ring, pitch up and time across, nothing drawn like a keyboard |
| Playing from MIDI or the computer keys | Swoop's four lanes too, following the chords: guides, chord, scale and the next chord |

What you play is listed by bar and beat as you played it, to keep or add to the line. Settings stay in closed
sections (your P5 default). Line, chords and replies come from Practice's own code (`docs/excerpts/practice.mjs`).

## Not checked

No real browser, host, app or screen reader was available: each page was run in a simulated page (linkedom) to
check that it loads, that ribbon keys, sliders and the main buttons work and that every button has a name, at
desktop and phone width. Nothing was heard, and no layout was seen rendered: sizes are reasoned from the CSS.

## Trying it on the Mac

```sh
cd /Users/alex/Documents/Coding/mtilt-suite
git fetch origin
git switch design/from-scratch-layouts
python3 -m http.server 8000
```

Then open `http://localhost:8000/design/from-scratch/` in Brave. Press Control-C in Terminal to stop the server.
