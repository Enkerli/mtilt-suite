# GloriArp: what it does, and its part in the suite

*GloriArp was called Learner until 2026-12-12, when Alex decided it takes the
GloriArp name: a glorified arpeggiator that learns and plays in style
([SUITE_MAP.md](SUITE_MAP.md) §2). The learning engine underneath keeps its
package name, `@enkerli/learner`, and saved files keep their formats
(`enkerli.learner` models, `learner-take` takes), so earlier saves still open.*

*Written 2026-12-12, before the suite looks again at how its pieces work
together. It says what GloriArp is now and what it hands to the rest of the
suite; the open questions at the end are for that review, not decided here.
That review is [SUITE_MAP.md](SUITE_MAP.md), which answers most of them.*

## In one paragraph

GloriArp listens to a musicker play, and learns **how** they play: the rhythm,
the push and pull against the beat, the velocities, the lengths. It keeps each
note not as a pitch but as **what the note was in its chord** (a root, a 3rd, a
♭9, an approach into the 5th). Because of that, what it learned over one chord
can be played over any other, and over any progression. It never decides the
chords: it plays over the chords it is given.

## How it works

1. **Listen.** GloriArp sits on a MIDI track in a DAW (a DPF plugin: CLAP, VST3,
   AU, LV2). Each bar played into it is learned in the current mode: comping,
   bass, melody or drums, one model per mode. The chords it learns over come
   from a typed line, from notes on the chord channel, or from the notes
   themselves.
2. **Learn.** Each bar becomes a *cell* (its hits on a grid, with timing,
   velocity, length and each tone as a chord function). The model also keeps
   which cell followed which.
3. **Play.** A *take* is a walk through those cells, each tone placed over the
   new chord. **Variation** changes hits inside a bar; **Wander** decides how
   often the walk leaves the order the bars were heard in; **Changes over**
   makes the loop several rounds long, each round a new pass, so it doesn't
   repeat every time round. Or GloriArp plays back *the bars just heard* over
   new chords, or *a GloriArp style* from the library, through the GloriArp
   engine (`@enkerli/accompaniment`). The two sliders mean the same in all three sources
   (`docs/SUITE_MAP.md` §7).
4. **Keep.** New takes go to the suite library as they come (while *Keep
   every new take* is on), and Save and Export put models and styles there:

| GloriArp's word | Library kind (format) | What it is |
|---|---|---|
| model | `style-model` (`enkerli.learner`) | the cells and how they follow each other |
| GloriArp style | `style-model` (`gloriarp-style-model`) | the model folded into one bar of per-slot statistics, for GloriArp |
| take | `clip` (`learner-take`) | notes it played, with the chords, seed and settings (a mutating loop's rhythm, Change and held steps too) |

Models stay on the musicker's computer (`localOnly`), since they hold the
gestures of whatever was played into them.

## Tap to play

Added 2026-12-12, as the first playflow for the small local model
([SMALL_LOCAL_MODEL.md](SMALL_LOCAL_MODEL.md)): instead of picking from a list,
the musicker plays chords by tapping, and the taps become what the model learns
from.

- **Chords to tap.** Up to eight chords, typed or taken from the chords played
  over (*From the chords*: each chord once, in order).
- **One groove, eight chords.** With *Tap to play* on, the page makes the take
  once per chord, over that chord alone, with the same seed and settings, so
  every chord shares one rhythm. The plugin gets them as one clip, each note
  marked with its chord (Consort's ClipScheduler groups).
- **Tapping.** Notes on the tap channel (15 by default) choose a chord: the
  first pad note (36, a pad controller's first pad) and the seven above it are
  the eight chords, and the next note (44) is a rest. The page's pads do the
  same. The plugin switches at once, in the audio thread: notes of the old chord
  end and the new chord's notes already under way sound, so a tap lands in the
  groove without waiting for the next hit. Nothing plays until the first tap.
  Tap notes are never learned and never pass through.
- **Taps as choices.** Each tap comes back to the page with when it came, and
  becomes a choice record (`@enkerli/learner`'s `fromTap`): a chord held for a
  beat or more is a *hold* (stronger the longer it was held, up to two bars),
  one left in under a beat is a *skip*, and one tapped again after another is a
  *return*. Each carries the idea typed on the page, which take of it this is,
  and where in the loop the tap came.
- **Save these choices** saves them to the suite library as a `choice-log`
  item, local only, and starts the next take of the same idea.
- **Follow at once** (added 2026-12-13, for the playflow where ProgGenie
  chooses the chords and GloriArp plays them). With Tap to play on, a chord
  struck on the chord channel chooses as a tap does, in the audio thread. The
  page sends the plugin a chord map (`gloriarpChordMap`): each memorized
  chord's pitch classes with its pad, plus sets heard before that play as one
  of them. Letting go keeps the groove on that chord. A chord the map doesn't
  know comes back once (`gloriarpChordHeard`, its pitch classes and lowest
  note); the page names it, adds it to the chords to tap (in place of the one
  chosen longest ago, never the one playing, when all eight are full), makes
  the loops again and sends the map, and the plugin switches if the chord is
  still held. With all eight full, a richer chord on a memorized root (Dm9
  over Dm7) plays as that chord instead. Chords that steer are not taps, so
  they make no choice records: ProgGenie keeps those.

Drums have no chords: with Tap to play on, the first pad plays the take and the
rest note stops it.

## The mutating loop

Added 2026-12-20, after the line model fell short (it wrote less interesting
lines than Consort, and stood apart from the suite): a tested sequencer
technique first, built from the suite's own pieces, with choices to learn from
on top. Choose **A mutating loop** under *Take from*. It needs nothing learned.

The technique is the Turing Machine's (Music Thing Modular) and the "déjà vu"
of Mutable Instruments' Marbles: a short loop of steps that repeats, and one
knob for how likely each step is to change on each pass.

- **Where notes fall:** the *Rhythm* box, in Serpe's UPI, spread over one bar
  (blank: `E(5,8)`, the cinquillo). Accents in `{…}` and the downbeat play
  louder.
- **What plays:** each step is a chord tone kept as GloriArp keeps tones, a
  function (1, 3, 5, 7) and an octave, so a step that plays the 3rd of Dm7
  plays the 3rd of G7 next. Bass, comping and melody each have their register.
  No step repeats the note before it.
- **Over what:** the chords in *Play over*, or the chord channel with *Follow
  the chord channel*, which is how ProgGenie's chords reach it.
- **Change:** at *repeat* the loop plays the same every pass; at *new* every
  step is redrawn every pass; in between it drifts. New steps stay near their
  neighbours on the ladder of chord tones, so a drift reads as a variation.
- **Bars** is one pass; **Changes over** is how many passes the clip holds
  before it repeats. **Gate** sets how long the notes sound.
- **Hold this pass** keeps the pass playing now as the loop's start (a Turing
  Machine's lock, over chords). With Change at *repeat* it stays exactly;
  above that it drifts from there. **Let go** returns to a fresh loop.

Every draw is seeded (`@enkerli/upi`'s mulberry32), so a seed, a rhythm and a
Change setting give the same loop each time, and moving Change keeps the steps
it would have kept.

What it records for learning (`packages/learner/src/loop.ts`): where Change
settles is a steering choice (dimension `line`), each **Hold** is a `hold`
choice naming the pass kept, how far it had drifted and at what Change, and a
kept take carries its rhythm, Change and held steps in the library. *Save
these choices* keeps them with the taps.

## Lines from public-domain scores

Added 2026-12-20, after Alex asked how a model could learn from the mutating
loop (it can't: a typed rhythm and one knob hold nothing to learn). Choose
**Lines from public-domain scores** under *Take from*, then a model from the
library.

The model is trained on the musicker's own computer from PDMX's public-domain
scores, kept to composers who died in 1950 or earlier and traditional tunes
([tools/scores](../tools/scores/README.md)), and saved to the suite library.
It plays melody lines (melody and comping) or bass lines (bass), note by note,
over the chords GloriArp plays over; harmony is learned relative to the chord,
so it plays over ProgGenie's chords as well as anything typed.

- **Busy** and **Range**: three steps each, the corpus's own thirds.
- **Key**: major or minor lines; *From the chords* reads the first chord.
- **Scores ↔ Folk** (a model that also learned the folk tunes): how much the
  lines lean to the folk tunes; in between is a blend.
- **Variation**: how adventurous each note choice is.
- **Bars** and **Changes over**: one line per pass, a new line each pass.
- **Not this one**: a new line, recorded as one moved on from.
- **Keep take** keeps the line, recorded as kept.

**What each line does.** Under the controls, the line playing shows as a
small piano roll with its analysis (`packages/learner/src/lineanalysis.ts`):
notes a beat and span, its shape (arch, rising, falling, dip), steps and
leaps and how often a large leap turns back, syncopation, chord tones (and on
the beats), motifs reused, repeated notes, and whether it ends on a stable note.

**Lean toward** (melodic theory as concepts, each a nudge, never a rule):
*Leaps turn back* (post-skip reversal, von Hippel and Huron), *Phrase arch*
(a rise and fall over each pass), *Chord tones on beats*, and *Motifs return*
(the figure of the bar before, as is or moved). Each is a steering choice too.

**Side by side and morphing.** *Offer three* shows three lines next to each
other, each with its piano roll and analysis; *Play this one* plays it, and
the pick is recorded with all three and their numbers, the clearest choice
for tuning the model later. *Set as A* and *Set as B* set two lines aside;
with both set, *Offer three* shows morphs from A toward B (a quarter, half and
three quarters of the way): the model writes each line itself, pulled toward
A early and B later.

Repeated notes are held back as it plays, and each beat keeps to one
subdivision (sixteenths or triplets), so lines stay on the beat. Both kinds of record name the line by
model, part, seed, length and chords, so it can be played again for tuning the
model to the musicker's choices; *Save these choices* keeps them.

**A word for the lines** (2026-12-21, [WORDS_FROM_MODELS.md](WORDS_FROM_MODELS.md)). Say how cheesy (or
any word) the line playing is, whether that much works, or pick the most and least cheesy of three; the word
is fitted on what the model learned, and *Steer* plays lines from less of it to all in.

## Beats from the Groove dataset

Added 2026-12-21, after Alex asked for drumbeats using several parts of a kit.
In drums mode, choose **Beats from the Groove dataset** under *Take from*, then
a model from the library.

The model learned from the Groove MIDI Dataset (Google, CC BY 4.0): about 13
hours of professional drummers on an electronic kit, 1,138 grooves in 4/4 with
their own timing and loudness ([tools/drums](../tools/drums/README.md)). It
plays nine kit pieces (kick, snare, closed and open hat, three toms, crash,
ride) a sixteenth at a time, each hit with its loudness and how early or late
it falls. The model comes with the suite, so no training is needed.

- **Style**: the 18 styles the drummers labelled (rock, funk, jazz, latin,
  hiphop, afrocuban and others), each with how many bars it learned from.
- **Busy**: three steps, the corpus's own thirds; **Fewer ↔ More** fine-tunes it.
- **Fill every**: a fill on the last bar of every 2, 4 or 8 bars, or never.
- **Grid ↔ Feel**: how much of the drummers' timing and loudness to keep.
- **Variation**, **Not this one**, **Keep take** as for the other sources.

Under the controls, the groove playing shows as a drum grid (one row a kit
piece, darker when louder) with what it does: hits a bar and which pieces,
the snare's share on 2 and 4, the kick's on the beats, off-sixteenths, the
hats or ride on eighths, and how far off the grid and how varied in loudness.
*Offer three* shows three grooves side by side; the pick is recorded with all
three and their numbers, as a rhythm choice.

### The pocket

The drum model's own timing is real but small: it learned the drummers' average, so its offsets shrink toward the grid
(about 6 ms on average at 120 BPM), and the beats sound square. Two rows put timing and accents back on purpose, on top
of what the model played (packages/learner/src/pocket.ts). Alex asked for a pocket that varies, "perhaps in some parts
more than others", and for swing that "can apply in different ways which fit findings from the extensive literature".

**Where the hits sit** (the pocket row):

- **Pushing to laid back:** how far the leaning parts sit off the rest, up to about a third of a sixteenth (37 ms at
  120 BPM, under the 50 ms Butterfield gives for participatory discrepancies), without the tempo moving.
- **Who leans:** the backbeat alone (snare and toms behind or ahead of the kick and cymbals); the ride and hats ahead
  with the backbeat behind (Prögler measured the ride usually ahead of the bass, by roughly 30 to 70 ms); or the whole
  kit, which leans against GloriArp's line and anything else on the grid.
- **Over the phrase:** all through, growing toward the end of each phrase, or easing toward it. A phrase is as many bars
  as the fills come every. This one is our design, not a finding.
- **Drift:** each part of the kit (kick; snare and toms; hats and cymbals) wanders in and out of its place bar by bar,
  on its own slow walk. Keil writes that the beat's "matrix is not stable"; Prögler's players moved in and out of phase
  with the bass, and one took about a bar to settle.
- **Loose:** each hit a little off by chance, the same way for the same take. The 2022 swing study found random timing
  didn't add swing, so this is for looseness, not swing.

**How it swings** (the swing row):

- **Swing:** the long-short ratio, from straight to 3 to 1, with 2 to 1 (the triplet shuffle) halfway. The page names
  the ratio: septuplet (4 to 3) and quintuplet (3 to 2) swing, after Ethan Hein's primer, triplet, dotted.
- **On the eighths or sixteenths:** jazz and older styles swing eighths, funk and hip-hop sixteenths (Hein). Swinging
  eighths spreads the sixteenths inside each eighth in proportion.
- **Across the kit:** the whole kit at one ratio, as a sequencer's swing does; or the ride swinging hardest, with the
  kick, snare and toms late on downbeats and meeting the ride on its off-beats. Friberg and Sundström found drummers'
  ratios above 2 to 1 at medium tempos and soloists' below, the soloists late on downbeats and together with the drummer
  on off-beats; Nelias and colleagues (2022) found that delaying only the downbeats made solos swing more. Moving that
  between-players finding inside one kit is our adaptation.
- **Follows the tempo:** lighter swing as the tempo rises and a little wider below 120 BPM (the direction from Friberg
  and Sundström, Hein and Soundbrenner; the curve is ours).
- **Accents:** swing is loudness too. Swung off-beats louder, the downbeats between them softer, and the snare on 2 and 4
  firmer (Hein; jazzadvice on accenting upbeats; Soundbrenner on the hi-hat's lift on 2 and 4).

Under the rows, the page says the ratio set and what the beats measure. The measures for laid back, pushing, swung,
straight, tight and loose read where the hits are played. Swung and straight now read the ratio itself, at the level it
swings. Laid back and pushing read the snare against the kick and hats on the steps that don't swing, so swing no longer
reads as a lean, plus the kick and cymbals against the beat, so late downbeats and a whole kit behind the line count.

Sources: Keil, "Participatory Discrepancies and the Power of Music", Cultural Anthropology 2:3 (1987); Prögler,
"Searching for Swing: Participatory Discrepancies in the Jazz Rhythm Section", Ethnomusicology 39:1 (1995), with his own
summary at progler.blogspot.com; Butterfield, "The Power of Anacrusis", Music Theory Online 12:4 (2006); Friberg and
Sundström, "Swing Ratios and Ensemble Timing in Jazz Performance", Music Perception 19:3 (2002), and KTH's summary page;
Nelias and colleagues, "Downbeat delays are a key component of swing in jazz", Communications
Physics (2022), as the Max Planck Institute's swing page summarizes it; Ethan Hein, "Swing primer" (2021); jazzadvice.com
on swing; Soundbrenner on jazz swing.

### When nothing comes out of the Mac app

In GloriArp.app no host keeps time, so its own clock does, and that clock runs on the app's audio stream: with no
stream, nothing is processed and nothing reaches GloriArp Virtual Out or any port, even with the clock on. The page now
says so after two seconds. Choose an audio output device in the app's settings (any one; it plays silent). Play must
be on as well for the take to go out.

When the clock runs and Play is on, the page now says where notes stop, from the engine's own counts: no take in the
engine, Tap to play on with no slot chosen (so it plays rests), events the app couldn't pass on, or nothing going out
lately. Otherwise it says how many notes have gone to the app's MIDI out; if GloriArp Virtual Out still shows none, the
notes are lost in the app's MIDI port. Run from Terminal, the app also writes a line to its log when this changes:

```
/Applications/GloriArp.app/Contents/MacOS/GloriArp 2>&1 | grep --line-buffered "GloriArp:"
```

### Drum maps and octave copies

Drum kits disagree on which note is which drum. The beats come out in General MIDI unless you pick another **Drum
map** (packages/learner/src/drummap.ts):

- **General MIDI:** kick 36, snare 38, closed hat 42, open hat 46, toms 45, 47 and 50, crash 49, ride 51. Most drum
  plug-ins and GM kits follow it.
- **Pads in order from 36:** one drum per note, 36 to 44, for pad racks and samplers with no fixed roles.
- **Suite kit, one drum per pitch class:** the suite's drum synth layout; every drum on its own pitch class.
- **Your own notes:** nine note numbers, kick to ride.

**Copies** send every hit again an octave or two down or up, for samplers mapped from another C than expected. In a
General MIDI kit a copy can land on another drum (an octave above the kick is a tom), so copies suit pad racks and
the suite kit best. Note names differ by maker (36 is C1 where middle C is C3, C2 where it is C4); the maps use
numbers. What you hear is what a kept take or saved MIDI file holds.

## Its part in the harmony side of the suite

The harmony side, roughly: **ProgGenie** writes and edits progressions;
**Consort** builds a melody and voices over chords; **GloriArp** (in
MIDIcurator) plays grooves over chords, a little differently each pass;
**MIDIcurator** keeps and analyses clips.

GloriArp adds one thing none of them has: **a way of playing, learned from a
person**, that can be laid over anyone's chords.

- **What it takes in:** progressions (typed, or from the chord channel, so
  any chord track sent to that channel can steer it, a progression exported
  from ProgGenie for one), and playing to learn from.
- **What it gives out:**
  - takes, as MIDI and as library items, to play or to keep;
  - GloriArp styles, so the GloriArp engine (here, in MIDIcurator, Workspace
    or `msuite accompany`) can play "in the manner of" what it heard,
    semi-generatively (smidgen);
  - models, for GloriArp itself or for anything that later reads them.
- **What it doesn't do:** choose or analyse chords (ProgGenie, MIDIcurator),
  voice several parts together (Consort), or judge what sounds good (Consort's
  taste, the musicker's ears).

In short: ProgGenie says *what* the harmony is, GloriArp says *how* a part
moves through it, and plays it, from its own model or through the GloriArp
engine.

## Open questions for the suite review

- **Who reads the library folder.** GloriArp writes models, styles and takes to
  the shared folder. MIDIcurator reads it too since 2026-12-12 (its Suite
  library panel); nothing else does yet.
- **Two learners of style.** The cell model (cells chained over chord
  functions) and the GloriArp style (per-slot statistics over one bar) both
  learn from playing. One plugin now holds both, so the question is which a
  musicker reaches for first, not which piece owns it.
- **Takes and phrases.** A GloriArp take is saved as a `clip`. The library also
  has `phrase` (the GloriArp engine's chord-relative fragments). Whether a take
  should be a phrase, so the engine can use it directly, is open.
- **Consort.** Consort's roles say when a part sounds, how long, and which
  pitches. A GloriArp model holds the same three things learned from playing.
  Whether a model could become a role, or feed Consort's taste, is open.
- **One way of naming chord tones.** GloriArp has its own scheme for tones over
  chords (docs/OVER_CHORD.md); moving it onto the suite's shared one changes
  what a saved model holds, so it waits for a model version change.
