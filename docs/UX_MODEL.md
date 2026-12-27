# The suite's UX model

*Draft 1, 27 December 2026, for the integration week. It builds on the paper & ink design system
([packages/ui/DESIGN.md](../packages/ui/DESIGN.md)), the shared frame of July, the Universal Design plan, and the
playflow and accessibility audit of 26 December. Choices still open are in the decisions list for the week; each
default below is built, so it can be tried before it is decided.*

## What it is for

A musicker should be able to open any piece of the suite and, within the first screen, make or hear something;
then change it, keep it, find it again and take it elsewhere, without learning a new language for each piece. The
model says what every piece has in common so that the pieces can stay different where it matters: what they play,
what they listen to, and how they look in detail.

Four tests, from the audit, decide whether a piece follows the model:

1. **First sound in view.** At 1024 × 768 and at 390 px wide, the first audible action is on the first screen,
   enabled, with no scrolling and no setup it doesn't need.
2. **Every task without dragging.** Anything a pointer does on a canvas (mark, select, correct, adopt a note) can
   be done with keys and single taps, and is read out on demand, not streamed.
3. **Say what happened and where it went.** Every save, keep or handoff answers with the thing, its kind, where
   it now is, and the next useful action.
4. **Show who controls sound and time.** The piece names its input, output and clock with what it can actually
   observe, the same way on the site, in a plugin and in a standalone app.

## Two sides of the suite

The suite has instruments you **play** and workbenches you **study** with. Both are first-class; they ask for
different things on screen.

| | Play | Study |
|---|---|---|
| Pieces | Vane, Menagerie, Clair, Flue, Twirl, Take Player, Serpe, GloriArp, Consort… | Fieldwork, Trace, Practice, and the Lab (morph pairs, breed, modelling) |
| First screen | The sound: its name, a few big controls, keys, a phrase to hear it with | The material: a recording, a line, a study or a session, with Hear it at the top |
| Depth | Tabs: all settings, how it plays, tuning | Tabs or steps: analyse, correct, compare, learn |
| Output | Sound, presets | Material other pieces play: MIDI lines, studies, presets, takes |

Morph and breed make new sounds out of old ones, which is study work, so they move from Menagerie's tabs to
the **Lab** (Fieldwork's sound lab at first, a piece of its own since 2026-12-27, Alex's choice: LAB.md). Menagerie keeps the
playing side of a morph (a slider from sound A to sound B, which the host can automate) and drift (letting a
sound wander while it plays), because those are performance controls. The backend is shared, not copied:
the Lab imports `packages/menagerie` (matcher, morph, breed), and what it makes goes back to Menagerie,
Vane or the library as an ordinary preset.

## One frame

Every piece sits in the same rack (`packages/ui/components/plugin-frame.js`), on the site, in a plugin and in a
standalone app. From top to bottom:

1. **Head** (sticky): the piece's icon, name and kind ("Synthesizer · Play", "Pitch tracker · Study"); the thing
   that is open (a sound, a line, a study, a session) with a dot while it has changed since it was chosen; one slot
   for the piece's own chooser; **Continue with…**; and the global cluster (Display and play, MIDI, Library), in
   the same order everywhere.
2. **Status row**: *Input · Output · Clock* in plain values, for example
   `Input · Host MIDI, CC2 seen   Output · Host 1–2   Clock · Host, 84 BPM`. Only what the piece can observe;
   each item opens its settings where it has some.
3. **Body**: the piece's own page. The first sound is at the top; the rest is one step away in tabs.
4. **Foot** (sticky): one message, announced once, that confirms what happened, with its next actions, for example
   `Kept 4.3 s as a take · in this browser · MIDI with bends   [Open in Take Player] [Undo]`.

Each piece has its own accent (Trace gold, Fieldwork green, Practice violet, Menagerie indigo) on the same paper
and ink, checked for contrast on both themes. Surfaces, type, spacing, focus rings and controls come from the
tokens; the per-piece voice is the accent, the icon and the content.

## Words that mean one thing

The audit found the same verb saving a take, preserving a sound and changing a practice line. From now on (with
Alex's answer of 27 December: *Keep* is the verb for anything kept):

| Verb | Means | Example |
|---|---|---|
| **Keep** | Put anything worth keeping in the library: a *performance* as a take, a *sound*, a *study*, *settings* | Keep the last 4 bars, Keep sound, Keep the study |
| **Apply** | Change the *current line or sound* in place (undoable) | Apply octave fix, Add to line |
| **Export** | Write a file for elsewhere | Export MPE MIDI |
| **Continue with…** | Hand a *copy* to another piece; the original stays | Play this line in Menagerie |
| **Undo** | Put back the last change, everywhere, with Ctrl/Cmd-Z where keys are free | |

Buttons name the object when it isn't obvious ("Keep sound", not "Keep"); confirmations always do. A file is
always *Export*, even where a save dialog writes it.

## Carrying a thing to another piece

`packages/ui/handoff.js` holds the one table of what each piece reads. *Continue with…* lists only the pieces that
can read the thing, says why an entry is greyed out, and carries the source's name, the passage and the kind:

- On the site, a copy waits in this browser and the other piece opens in a new tab; the receiving piece shows
  "From Trace: sax line, 0.58–1.15 s, MPE MIDI" with Undo and Close.
- In a plugin or a standalone app there is no page to open, so the copy goes into the suite library (Alex's answer
  to decision 16, 2026-12-27): *Keep for Menagerie*, and so on. It is an item of format `mtilt-handoff` addressed to
  the receiving piece, private to this computer. The next time that piece opens (once its session is in), it says
  "Trace left sax line for Menagerie in the library" with *Open it* and *Not now*; opening marks the copy taken, so
  it isn't offered again, and the copy stays in the library like anything kept. *Not now* leaves it waiting. A
  shell that can't reach the library (an older build) still saves a file named for the receiving piece.
- A piece that receives something it can't read says what it is and offers the piece that can (a Fieldwork study
  opened in Menagerie becomes a study sound, or, if that fails, an offer to open it in Fieldwork). It never changes
  the current sound silently.
- Recordings stay where they are: what travels is small (MIDI, presets, studies).

## Accessibility baseline

The audit's WCAG 2.2 A/AA reference, built into the shared parts:

- Text at least 4.5:1, control boundaries and graphics 3:1, on both themes (tools/contrast-audit.mjs for tokens;
  the frame's accents checked the same way).
- Targets at least 24 × 24 CSS px; 44 × 44 for transport and anything played live.
- Visible focus everywhere; no state by colour alone; reduced motion honoured; letter shortcuts can be turned off.
- Every canvas has a named, focusable equivalent: lists of phrases, notes or additions with keyboard actions, and
  number fields for start, end and pitch.
- Phase changes and confirmations are announced once, never streamed.
- Layouts reflow at 320 CSS px and 400 % zoom: labels and selects wrap onto their own rows before type shrinks.

## Site, plugin, standalone

The same page runs in all three, so the frame says which one it is in (`data-context`) and the page adapts its
words, not its layout: "This browser's audio" on the site, "Host 1–2" in a plugin, "Audio device" in the app. Links
to other pages appear only on the site. The host owns the clock in a plugin: a piece that waits for it says
"Waiting for host Play" and offers a local preview where it can.

## Applying it, piece by piece

The four recent pieces were the "poor relatives": document pages with numbered sections. Each now opens as a
plugin, with the audit's first change built:

| Piece | Side | First screen | The audit's P1, done |
|---|---|---|---|
| Menagerie | Play | Sound browser (by what each sound is for, Clair's among the keys; folds away), display, macro knobs (the host's Macro 1–4 after Morph), keys, phrase | A wrong file says what it is and offers the way forward; a Fieldwork study becomes a study sound |
| Trace | Study | Playback strip (Recording, Trace, Both; Whole line or Selection; Loop), the curve, the phrase list | Start, end and target pitch by keys, with preview, Apply and Undo |
| Fieldwork | Study | The study's name (a solo violin, slurred, the first time), Hear a phrase (always enabled), compare when a source exists | The playable study first; "This study has no source recording" said plainly; Continue with the Lab to make sounds from it |
| Lab | Study | The sound on the bench, Hear a phrase, the keys; then From a recording, Breed a family, Morph pair | What it makes is an ordinary Menagerie sound; the route on every card |
| Practice | Study | Play along or Trade phrases, Start/Stop with "Listen · 2 bars left" / "Your turn · bar 1 of 2" beside it | The turn is always in view; additions listed by bar, beat and pitch, kept one by one |

The other pieces adopt the frame as they are next touched; its parts are the shared frame of July with a status
row, a foot and *Continue with…* added, so nothing in them conflicts.
