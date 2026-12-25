# A Guide to the Suite

This is a set of small music tools that work together. They run in your
web browser, free, with nothing to install and no account to make. Some
also exist as plugins — versions that live inside music-making programs —
and as command-line tools, but the browser is the easiest way in, and
nothing here assumes you know music theory. If a musical word shows up,
it's explained right where it appears (and collected in the
[glossary](https://github.com/Enkerli/mtilt-suite/blob/main/docs/GLOSSARY.md)).

Two things worth knowing before you start:

- **Your stuff stays yours, on your device.** These tools don't have
  accounts, don't upload anything, and save your work in your own
  browser. Anything you export is a file on your computer, in an open
  format.
- **There is no right order.** The doors below are starting points, not
  steps. Start wherever your curiosity points; every tool links to the
  others.

*One technical note, once: a few features send or receive **MIDI** — the
common language musical devices use to say "play this note now" (it
carries instructions, not sound). Browsers based on Chrome (Chrome, Edge,
Brave) can talk MIDI to your hardware; Safari and Firefox can't — in
those, everything still works except talking to external gear, and the
tools say so with a "No Web MIDI" label rather than failing silently.*

---

## Door 1 · "I want to hear something now"

If you've never played anything, start with
[**First sounds**](apps/first-sounds/). It takes a minute, works with a finger,
a mouse or a keyboard, in English or French, and every sound you make fits
with the others. You touch, you draw a line that keeps going round, you
hear how the way you move picks the sound, and you keep what you made as a
sound file. Then it opens the doors below.

Then, to make the sound with your hands, open [**Twirl**](apps/twirl/).

Draw anything on the sheet. You hear it as you draw it, and when you
let go it keeps going round as a **loop**. Higher on
the sheet is higher in pitch; the direction you move picks the sound
(right plucks, up rings a bell, down drums); a fast scribble is a shaker.
It works with a finger or a pencil on an iPad, too.

![Twirl: lines drawn on a lined sheet, a rose from the Toybox, each loop with its playhead and coloured note shapes](assets/guide/twirl.png)

Things to try: drag a loop somewhere else and hear it change; hold one to
see its settings (speed, rhythm, chords, how it moves); open the
**Toybox** for ready-made shapes (wind chimes, roses, a drum beat); at the
**More** level, **Mutate** gives a loop a child, a close variation that
answers it, and **Life** lets a loop bloom, swell, fade, or come and go. With a keyboard, **H** lists every key. The [Twirl guide](doc.html?p=twirl-guide) has the rest.

Or, to listen first, open [**ProgGenie**](apps/proggenie/).

Press **Play**. That's it — you're hearing a **chord progression**: a
sequence of chords (groups of notes played together), the harmonic
skeleton that most songs hang on. ProgGenie makes new ones by walking
through statistics gathered from thousands of jazz lead sheets — not by
copying any tune, but by learning which chord tends to follow which.

![ProgGenie playing: the generator's controls on top, and the now-playing card with the chord you hear, its notes lit on a grid, and the one coming next](assets/guide/proggenie.png)

Things to try, in any order:

- **New take** — a different progression from the same settings. The
  **Surprise** slider decides how adventurous the walk is.
- **Tap any chord** to open it: what's in it, which scale fits over it,
  and a pad-grid picture of it. The 👍/👎 tools teach the generator your
  taste — future takes lean toward what you liked.
- **Key** and **Bars** do what they say. "Harmonic rhythm" is how often
  the chord changes — every beat, every bar, and so on.
- **Save to library** keeps a progression in your browser;
  **Export MIDI file** writes it as a `.mid` file — a small standard
  file of playing instructions that any music program can open.

If you'd rather hear a **groove** — a bassline or a comping pattern with
rhythm to it — walk through Door 6 to the Workspace and add its
**GloriArp** module, or see MIDIcurator's groove panel (Door 4).

---

## Door 2 · "I like rhythm"

Open **Serpe**: <https://enkerli.github.io/mtilt-suite/apps/serpe/>

Serpe is a rhythm laboratory. A rhythm here is a **pattern**: a circle of
steps, some of which sound (onsets) and some of which are silent. You can
type patterns in a compact notation — `E(3,8)` means "spread 3 hits as
evenly as possible across 8 steps," which happens to be a rhythm heard in
music all over the world.

![Serpe: a pattern typed in notation, shown as a step lane and a circle, with transforms and analysis alongside](assets/guide/serpe.png)

Things to try:

- Type `E(3,8)`, then `E(5,8)`, then `E(5,13)` into the input and press
  play. Tap steps on the lane or the circle to edit them directly.
- The **generators** (Euclidean, polygon, random, and friends) invent
  patterns; the **transforms** (rotate, reverse, mutate…) reshape the
  one you have.
- **Analysis** tells you *about* your pattern — how even it is, how
  syncopated (how much it plays against the expected beat).
- With a MIDI-capable browser, Serpe can drive real hardware or other
  apps from the MIDI section.

### Counting in longs and shorts (additive / aksak meters)

Plenty of music counts a bar as a mix of **long and short beats** rather than
equal ones. The Balkan 9/8 is *short–short–short–long*: 2+2+2+3.

Two ways to write that:

```
A(2,2,2,3)        the beat groups, outright
D:2,3 ...-        dots and dashes, saying a short is 2 and a long is 3
```

`A(...)` is usually the clearer one, and it handles meters that aren't just
two lengths — `A(2,2,3)` is a 7/8, `A(2,3,2,2,2)` an 11/8. Rotations are
different rhythms and you write them as such: `A(2,2,3,2)`, `A(3,2,2,2)`.

*(Without the `D:` part, a dot is one step and a dash is two — so plain
`...-` is a short five-step figure, not a 9/8. `D:` is what sets the sizes.)*

### Playing ahead of or behind the beat (push/pull)

Human players don't land exactly on the grid — they lean ahead of the beat or
sit back behind it, and the leaning comes and goes in phrases. Charles Keil
called these *participatory discrepancies*, and they're a lot of what makes a
groove feel alive rather than typed in.

```
A(2,2,2,3) PD(20%)      a light lean
A(2,2,2,3) PD(60%)      a strong one
```

Or use the **Push / pull** slider under *Feel*. Either way it changes **when
the notes actually play** — you'll hear it.

Three things it deliberately isn't:

- **not swing**, which is a fixed long-short subdivision, identical every bar;
  push/pull wanders and differs each time round;
- **not random jitter**, which just sounds like sloppy playing — this
  accumulates and resolves, so the rhythm leans and then settles;
- **not a tempo change** — the downbeat stays put and each cycle lasts exactly
  as long as it should, so you can play along with it. It leans; it never
  drifts.

### Making notes longer or shorter

**Durations (long/short)** reads the *gaps* between your onsets. A tresillo
(`E(3,8)`) has gaps of 3, 3, 2 — two long, one short — so Serpe shows it as
`--.` (dash = long, dot = short) and names the shape *antibacchic*. Even
rhythms like `E(4,8)` have no contrast to read, and the panel says so.

This is about **how long each note lasts** — its length, not its placement.
(For placement, see push/pull above.) Write it with `LS(...)`:

```
E(3,8) LS(3)                the classic: a long lasts 3× a short, steady
E(3,8) LS(1.4..1.8)         a RANGE — the contrast breathes within it
E(3,8) LS(1.4..1.8, 70%)    …and how strongly it moves
```

Type that in Serpe's pattern field and the Durations controls follow it. It
works the same at the command line — `msuite pattern "E(3,8) LS(1.4..1.8,
70%)"` — and alongside everything else the notation does, so
`{101}E(5,8) LS(1.5..2)` accents *and* breathes.

Or set the same thing with the two controls:

- **Ratio** — how much longer a long is than a short. One number holds it
  steady. Set the **second number higher than the first** and you have a
  *range* — the room the rhythm is allowed to move in.
- **Push / pull** — how much it actually moves inside that range. At 0 the
  rhythm is metronomic. Raise it and the long notes lean and relax as they
  go, hardest away from the strong beats and pulled back into line on them.

**A range with no push/pull, or push/pull with no range, does nothing** —
one is the room, the other is the reason to move. Writing `LS(1.4..1.8)`
without a depth assumes you meant it and uses the whole range; the panel
tells you when a setting is inert.

The movement is not random jitter. It accumulates and resolves, the way a
player leans into a phrase and settles at the downbeat — the same "pocket"
idea GloriArp uses for its timing, applied here to duration. And it is
repeatable: the same settings give the same performance.

### Naming rhythms

Rhythms travel under names. Under **Patterns**, *import named…* takes one
line or a whole pasted list:

```
Fume-Fume: [0,2,4,7,9]/12     positions that sound, out of 12 steps
Bembé: 0x5BA:12               hex, if that's how you have them written
Tresillo: 10010010            1 = a hit, 0 = a rest
Gahu: E(7,12)                 or any Serpe notation
```

They join your library under their names, tagged with what Serpe worked out
about them — so the bembé bell arrives labelled `E(7,12,7)`: a *rotation* of
the same even 7-in-12 that gives Gahu. A bad line tells you which line it
was, and the rest still import.

No rhythms ship built in. Which timeline counts as "the" bembé depends on
who you learned it from, and putting one spelling in the app would quietly
turn a choice into a fact. The vocabulary is yours to bring.

The same pattern language runs everywhere in the suite — the Workspace's
Pattern module, the command line (`msuite upi "E(3,8)"`), and the Serpe
plugin are all the same engine.

---

## Door 3 · "I have a MIDI keyboard (or pads)"

Plug it in and open one of these in Chrome/Edge/Brave:

- **ProgGenie** (Door 1) hears the chord you're holding, names it, and
  offers to add it to your progression — a nice way to build harmony by
  ear.
- **PitchFold**: <https://enkerli.github.io/mtilt-suite/apps/pitchfold/>
  — choose a scale (a set of notes that sound good together), and
  PitchFold *folds* everything you play into it. Wrong notes stop being
  possible; mash the keyboard and it still comes out musical. Pick your
  keyboard under the MIDI chip (top right), pick a scale, play.

  ![PitchFold: a scale chosen on the note ring, snap direction and output range beside it](assets/guide/pitchfold.png)

- **Exquisite Fingerings**:
  <https://enkerli.github.io/mtilt-suite/apps/exquisite/> — for grid
  controllers (Exquis, Launchpad and similar), where notes are laid out
  in a honeycomb or square. It shows where chords and scales fall under
  your fingers, with the same colors the hardware uses.

  ![Exquisite Fingerings: a hex grid with a scale lit up, key and scale selectors above](assets/guide/exquisite.png)

No controller? Everything above also works with the mouse — you just
lose the "play it in" part.

---

## Door 4 · "I have MIDI files / I want to collect material"

Open **MIDIcurator**: <https://enkerli.github.io/mtilt-suite/apps/midicurator/>

MIDIcurator is a library for short musical ideas — **clips**. Drop MIDI
files onto it (or generate clips right there) and it analyzes each one:
what chords it implies, how it moves, what's inside. You can tag, filter,
search, audition, and export.

![MIDIcurator: the clip library on the left, a selected clip's piano-roll and analysis on the right](assets/guide/midicurator.png)

Things to try:

- **+ Generate progression** or **+ GloriArp groove** if you have no
  files handy — the library fills itself.
- **GloriArp** is the suite's accompaniment maker: it learns a *style*
  from a clip you like ("☆ learn clip as style") and can then play that
  style over any chord progression — a walking bass, a comping pattern —
  with knobs for how busy, how loose, how surprising. Styles travel as
  small `.json` files you can share between the webapp, the plugin, and
  the command line.
- **Variants** makes controlled variations of a clip — same idea,
  different density or feel.
- Deleting is safe: things delete immediately with an **Undo** offer,
  and only "Clear All" asks first.

ProgGenie's **Send to MIDIcurator** button writes a MIDI file that
carries the whole progression inside it — MIDIcurator reads it back with
the chords intact, not just the notes.

---

## Door 5 · "I want to understand what I'm hearing"

Three reference tools, best kept open in a tab while you work:

- **Chord Dictionary**:
  <https://enkerli.github.io/mtilt-suite/apps/chord-dictionary/> —
  167 chord types, each shown as notes, as a ring, and on a pad grid.
  The spelling is careful on purpose: the suite always names notes by
  their role (from G♯, the third is B♯ — not C), because the *function*
  of a note matters, not just its sound.

  ![Chord Dictionary: a chord spelled out with its ring and pad-grid pictures](assets/guide/chord-dictionary.png)

- **PickPCS**: <https://enkerli.github.io/mtilt-suite/apps/pickpcs/> —
  a playground for **note sets**: pick any combination of the twelve
  notes and see what shape it makes, what it's called, and what it's
  close to. PickPCS can *push* a set you like straight into PitchFold
  as a scale — the two are designed as a pair.

  ![PickPCS: the twelve-note ring with a set selected and named collections suggested](assets/guide/pickpcs.png)

- **DrawnQurve**: <https://enkerli.github.io/mtilt-suite/apps/drawnqurve/>
  — less about notes than about *motion*: draw a curve with your finger
  or mouse and it becomes a control movement — a filter opening, a
  vibrato deepening — sent as MIDI. Runs on macOS, iPad, and Linux as a
  plugin too.

  ![DrawnQurve: hand-drawn curves in colored lanes over a timeline](assets/guide/drawnqurve.png)

---

## Door 6 · "I want several tools at once"

Open the **Workspace**: <https://enkerli.github.io/mtilt-suite/apps/workspace/>

The Workspace is a bulletin board of small modules — a pattern box, a
chord namer, a groove maker, a recorder, a synthesizer — that all listen
to one shared **bus** (a message channel: when one module makes a chord
or a pattern, the others hear it and can react).

![Workspace: several modules arranged in a grid — control surface, pattern, bindings, bus monitor](assets/guide/workspace.png)

Things to try:

- **+ add module** → **GloriArp**, generate a groove, and **+ add
  module** → **Vane Synth** — the groove plays out loud through a real
  synthesizer voice, right in the browser.
- **Recorder** captures what crossed the bus; **Library** keeps things
  you save; **Bindings** maps your computer keyboard (or MIDI knobs) to
  module controls; **Bus Monitor** shows the messages flying by, which
  is the honest way to learn how the suite talks to itself.
- The **Bridge (CLI)** module connects the page to command-line tools
  running on your computer (Door 7) — a terminal pipeline can play into
  your browser tab.

---

## Door 7 · "I prefer the command line"

Everything above also runs headless — no window, no browser — via the
`msuite` command. From a copy of the
[mtilt-suite repository](https://github.com/Enkerli/mtilt-suite):

```bash
npm install                      # one-time setup; builds everything
npm run msuite -- chord 60 64 67 # "what chord is C·E·G?"
```

(`npm run msuite --` is the no-setup launcher; `npm link -w @enkerli/cli`
gives you a bare `msuite` if you prefer.) The fourteen commands, one
line each:

| Command | What it does |
|---|---|
| `chord 60 64 67` | names the chord those MIDI notes make |
| `pattern "E(3,8)"` | rhythm codecs — binary, hex, onsets, all views of one pattern |
| `upi "P(3,0)+P(5,0)"` | the full Serpe pattern language, with analysis |
| `describe vane` | list a tool's controllable parameters |
| `generate --mode major --length 8 --seed 42` | a progression from the corpus statistics (same seed = same result) |
| `smf "Dm7 G7 \| Cmaj7" -o out.mid` | chord names → a MIDI file other suite tools can read back |
| `accompany --progression "Dm7 \| G7" --seed 42 -o bass.mid` | GloriArp: a bassline over your chords, with a trace explaining every note |
| `style learn in.mid --chord Dm7 --id mine -o model.json` | learn an accompaniment style from MIDI files |
| `render 60 64 67 -o out.wav --breath 0.9` | actual audio through Vane's real synthesizer voice |
| `… --play \| play --midi-out <port>` | sends a pipeline's notes to a real MIDI port (Linux-first; `play --list` shows ports) |
| `send --to serpe --param density=0.7` | a control message, printed as one line of JSON |
| `recv` | read/validate those messages from a pipe |
| `bind stage.json --cc 74=40` | resolve a hardware knob through a control map |
| `bridge` | serve a pipeline to the browser (the Workspace's Bridge module) |

The commands pipe into each other Unix-style — `msuite accompany
--progression "Dm7 | G7" --play --loop | msuite bridge` runs a groove in
your terminal and hands it to a browser tab. The full matrix of what
runs where: [HEADLESS.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/HEADLESS.md).

---

## Door 8 · "I make music in a DAW"

A **DAW** (digital audio workstation — GarageBand, Logic, Ableton Live,
Bitwig, Reaper, AUM on iPad…) can host suite tools as **plugins**: the same
interfaces you've seen above, docked inside your project, synced to its
tempo and transport. Most pieces have one:

| Plugin | What it does in a DAW |
|---|---|
| ProgGenie | progressions follow the DAW's tempo; hears your MIDI keyboard |
| Consort | the version you picked plays with the DAW, a MIDI channel per part |
| GloriArp | learns a groove from what you play, plays it over the chords you send |
| MIDIcurator | clip auditioning rides the DAW's play button |
| Serpe | the pattern engine drives your instruments |
| PitchFold | folds any track's notes into a scale |
| DrawnQurve | curves become notes or automation for anything |
| Twirl | gestures loop as MIDI |
| Take Player | plays a take into your project, following its tempo |
| Suite Workspace | grooves leave as real MIDI; your hardware plays in |
| Vane, Cushion | the suite's own instrument and its room |
| Flue, RND Companion | a breath controller cleaned up; a Cymaforma RND synth driven and kept |

They're free, like everything here. On a Mac they come as AU, VST3 and
CLAP, with a standalone app, from an installer per piece; on iPad as AUv3;
on Linux as LV2, VST3 and CLAP; on Windows, most as VST3 and CLAP.
[Where each tool runs](doc.html?p=platforms) has the table, piece by piece,
and building them from source is spelled out in
[BUILD.md](https://github.com/Enkerli/mtilt-suite/blob/main/BUILD.md). On
iPad, run a plugin's standalone app once so the DAW notices it.

## Door 9 · "I have a tune and want to hear it as a section"

Open **Consort**: <https://enkerli.github.io/mtilt-suite/apps/arranger/>

Bring a tune (a lead sheet in MusicXML or abc, or a line you type), or type
some chords and let Consort find a melody. Then pick a section: five saxes,
a barbershop quartet, a choir, or lines against the melody. Consort offers
several **versions** at each step and says in words how they differ; the one
you pick teaches it your taste. Every version saves as a MIDI file as soon as
it is made. If you'd rather start from what you hear than from what you
read, try *Listen and choose*.

## Door 10 · "I play a wind controller"

Open **Vane**: <https://enkerli.github.io/mtilt-suite/apps/vane/> (Chrome or
Edge for MIDI). Vane is played by **breath**: how hard you blow is how loud
and how bright it sounds, and pressure and slide shape each note. If your
controller's breath is jumpy or stepped, put the **Breath Router** (or Flue,
its plugin) in between. In a DAW, put **Cushion** after Vane for a warm room.
The [mvane yard](https://enkerli.github.io/mvane-yard/) firmware does much the
same on the FM-1, a small synth you hold.

## Door 11 · "I want to keep what I just played"

You don't need to have pressed record. In Vane, Twirl, Serpe, GloriArp and
RND Companion, press **Keep** and the last stretch you played becomes a
**take**: the notes, the breath or gesture, the sound. Takes go to the
**shared library**, where every piece can find them. Open the **Take Player**
(<https://enkerli.github.io/mtilt-suite/excerpts/lab.html>, or its plugin) to
see a take as lanes side by side, play it, rate and tag it, add a sound of your
own, or share it as a `.zip`. [The shared library](doc.html?p=library-guide)
explains where takes live and what stays private.

---

## How the pieces talk to each other

No magic, five mechanisms, all inspectable:

1. **MIDI files** (`.mid`) — the paper mail. ProgGenie exports one,
   MIDIcurator imports it; the suite tucks the full chord information
   inside the file, so meaning survives the trip.
2. **The bus** — the Workspace's shared message channel. Modules (and
   suite web apps in other tabs) publish chords, patterns, and scales as
   small readable messages; the Bus Monitor module shows them raw.
3. **MIDI itself** — live note and control messages, to and from
   hardware (Chromium browsers) and inside a DAW (plugins).
4. **The bridge** — a tiny local server (`msuite bridge`) that lets a
   command-line pipeline feed a browser tab on the same machine.
   Chrome is the reliable browser for this one; the details and rough
   edges are honestly listed in [BUILD.md](https://github.com/Enkerli/mtilt-suite/blob/main/BUILD.md#3-connecting-the-deployed-workspace-to-your-local-machine-the-bridge).
5. **The shared library** — one folder every plugin and app reads and
   writes: takes, progressions, styles. Keep something in one piece and
   find it in another ([the shared library](doc.html?p=library-guide)).

## Where your things live

**In a browser**, saved progressions, styles, patterns, and settings stay
in your browser's own storage, on your machine — clearing the browser's
site data clears them, and exporting (MIDI or JSON files) is the durable
copy. The **Library** button in each app browses what you've saved.

**In plugins and apps**, what you keep goes to the suite's **shared
library**, one folder every piece reads, and takes to a Takes folder beside
it. On an iPad the suite's apps share it; with iCloud Drive it is mirrored
between your devices. Nothing is ever written over, and nothing is sent
anywhere else. [The shared library](doc.html?p=library-guide) says where it
is and how to tidy it.

The chord statistics ProgGenie draws on are *derived numbers* (which chord
follows which, how often) — the underlying songbooks are not included,
browsable, or reproducible from them.

## Comfort

The suite's apps have a **Display and play** panel: light or dark, text size,
spacing, and motion, and your choice carries across the suite's apps. You
can also turn off single-key shortcuts everywhere, if you use a screen
reader or type into fields a lot. Controls are keyboard-reachable, the
keyboard focus always shows, color never carries a meaning by itself, and
touch targets are sized for fingers. If something here falls short for
you, that's a bug worth reporting, not a fact of life.

---

*Words this guide introduced — chord, chord progression, MIDI, MIDI
file, DAW, plugin, standalone, bus, groove, pattern/onset, scale — live
in the [glossary](https://github.com/Enkerli/mtilt-suite/blob/main/docs/GLOSSARY.md) with the suite's more technical
vocabulary. The suite's own code is Public Domain: use it, change it,
share it, no permission needed. Flue and a few firmwares are GPL-3.0, and
[Licences](doc.html?p=licences) has the rest.*
