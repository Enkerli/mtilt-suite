# The suite as one musicking ecosystem: a map, a shared vocabulary, four directions

*Started 2026-12-21, on the `ecosystem/map` branch; the building goes on on `ecosystem/lines`. Alex asked for the MTILT
Suite to work as one ecosystem for musicking exploration and experimentation:
motifs, patterns, grooves and lines moving between pieces, the local model
feeding them, and the roles of MIDIcurator and the Take Player settled. This is
the plan that comes first: what each piece makes, takes and learns today
(checked against `main` at 748e65a, and the `local-model/first-gain` branch for
the model), where material stops, a vocabulary built on what the library
already holds, and four directions to pick from. Nothing here is built yet.*

It extends [SUITE_MAP.md](SUITE_MAP.md) (12-12), which covered the chord and
part pieces on a track. This one covers every piece that makes or plays
musical material, and what travels through the library rather than on a
MIDI cable.

---

## 1. The short version

- **The library already has the right boxes.** Its envelope knows
  `progression`, `phrase`, `pattern`, `qurve`, `clip` and `style-model`
  ([LIBRARY_SPEC.md](LIBRARY_SPEC.md) §4). What is missing is not a format but
  **writers and readers**: most pieces make material and keep it to
  themselves, or write it to the library where nothing reads it.
- **Three gaps matter most.** The local model's lines and grooves live only
  inside GloriArp. Consort uses ProgGenie's *engine* but not ProgGenie's
  *progressions* or curation. Twirl, DrawnQurve and Serpe write or read the
  library in one direction only.
- **Pitch is placed five different ways** across the suite (§4). One of them,
  GloriArp's chord relations, can carry the others.
- **Curation:** the Take Player becomes the one place to listen, rate, tag,
  shelve and mark material for learning, for every kind of item. MIDIcurator
  becomes the clip workbench (analyse, detect chords, realize, vary, turn a
  clip into a phrase or a style), and its unique parts keep moving into
  packages (§5).
- **Four directions** (§8): lines everywhere (recommended), full beats,
  one progression for every piece, and shaping lines with qurves.

## 2. What each piece makes, takes and learns today

| Piece | Makes | Takes in | Learns | Formats it writes to the library | Reads from the library |
|---|---|---|---|---|---|
| **ProgGenie** | Chord progressions, voiced clips | Key, mode, bars, style; played chords | Likes and cuts as a curation profile (a weight on each chord move) | `progression` (plugin, *Save to library*) | edits and trash only |
| **Consort** | Arrangements (a part per channel); melodies; chords for a melody; progressions | A tune (leadsheet, ABC, MusicXML, SVP, a recorded line) | Tastes for melody, chords, arranging and counterlines, from picks between versions | `choice-log` per pick; takes of what it played | nothing yet |
| **GloriArp** (plugin, `@enkerli/learner`, `@enkerli/accompaniment`) | Parts over chords: comping, bass, melody, drums | MIDI in (the part, chords on 16), typed chords, styles | A model of bar cells and transitions from what is played | `style-model` (`enkerli.learner`, `gloriarp-style-model`), `clip` (`learner-take`) | its own models and styles |
| **The local model** (branch `local-model/first-gain`) | Score lines (melody, bass), drum grooves, the mutating loop | A progression; settings (part, mode, busyness, span, folk blend); for the loop, a UPI rhythm | Trained offline on PDMX, folk ABC and the Groove MIDI Dataset | `style-model` (`score-line-model`, `drum-groove-model`) | the models, in GloriArp's *Take from* |
| **Serpe** | Rhythm patterns, polymetric lanes | UPI text, taps, host transport | nothing | `pattern` (`upi`) for each pattern played; `mtilt-take` | nothing |
| **Twirl** | Looping gestures, with notes; the Music box plays ABC tunes | Strokes; chords from the suite; ABC tune books | nothing (loops evolve, breed, trade) | `mtilt-take` (notes and gesture lanes) | ABC tune books in the library folder, picked by hand |
| **DrawnQurve** | Qurves that drive notes, pitch or CC | Drawing, MIDI, keys | nothing | `qurve` (`drawnqurve-qurve`, 256 values and the lane's settings) | nothing |
| **PitchFold** | Folded pitch | MIDI in; a pitch-class set (with transpose, relative and parallel modes, Riemann moves, cued changes) | nothing | nothing | nothing |
| **Take Player** | Curation: ratings, tags, names, trash; excerpts and zips | Takes of every format; loose MIDI and sound files | nothing | `curation.json`; imported takes | takes, `learner-take`, add-ons |
| **MIDIcurator** | Clips, variants, phrases, styles | MIDI files, Apple Loops, the Logic loop database, library items | Styles from clips | `clip`, `style-model` (`gloriarp-style-model`) | styles, models and takes from GloriArp |
| **Workspace** | Combinations of modules on one bus | Modules' messages | nothing | nothing of its own | phrases and models (by import) |
| **Vane, Frankensax, Cushion, RND Companion** | Sound; takes | MIDI, breath, the RND | nothing | `mtilt-take` | nothing |

Where each finding comes from: the library item kinds and formats are in
`packages/library/src/index.ts` and LIBRARY_SPEC §5; Consort's imports are at the
top of `apps/arranger/src/App.jsx` (`@enkerli/proggen`'s `generateLabels` with
its transitions table, `@enkerli/melody`, `@enkerli/harmonize`); Serpe's items
are written in `apps/serpe/engine/keep.js`; the model's outputs are
`packages/learner/src/scoremodel.ts`, `drummodel.ts` and `loop.ts` on the model
branch; Twirl's Tunes tab is in `apps/twirl/index.html`.

## 3. Where material stops today

| Material | Made by | Where it could go | What stops it |
|---|---|---|---|
| Score lines | the model, in GloriArp | Consort (as a melody among its versions), Twirl's Music box, MIDIcurator, the Take Player | Kept only as a `learner-take` clip: notes and chords, no chord relations, no link to the model's settings; nothing writes ABC |
| Drum grooves | the model, in GloriArp's drums mode | Serpe, Consort's kit-as-a-section idea (PLAN_2027 §3.3), takes | Same: a take of notes, not a groove anyone can open as lanes |
| Progressions | ProgGenie | Consort's chord step, GloriArp's *Play over*, Twirl's *Walk: a progression* | Consort runs ProgGenie's engine itself, without ProgGenie's saved progressions or its curation profile; picking a progression by name is not built anywhere |
| Consort's melodies | `@enkerli/melody` | GloriArp, the Take Player, Twirl | Leave Consort only inside takes and exports |
| Rhythm patterns | Serpe | Consort's roles (`rhythm.kind: pattern` already takes UPI), GloriArp's mutating loop (already takes UPI), the drum model | Written to the library; nothing reads the items back |
| Qurves | DrawnQurve | A contour for lines (the score model has an `arch` and `turnBack` shape already), dynamics for Consort, a gesture for Twirl | Written to the library; nothing reads them; DrawnQurve has no headless path |
| Pitch-class sets | PitchFold | Consort's `pcs` roles, the mutating loop, Twirl's scale | Live only; never saved as an item |
| Tunes | Twirl ships public-domain ABC; Consort reads ABC; the folk corpus is ABC | the model's lines, as tunes | ABC is read in three places and written nowhere |

## 4. Five ways of placing pitch, and one that can carry them

The suite moves, folds and transposes pitch in five places, each with its own
idea of what a note *is* relative to the harmony:

| Where | Unit | What it does |
|---|---|---|
| `@enkerli/theory` `modulation.ts` | Degree labels (`ii7`, `V7`) in one home key | Moves sections of a progression to related keys |
| `@enkerli/theory` `pcsSelect.ts` (PitchFold) | A 12-bit pitch-class set | Folds notes into the set; transposes, rotates modes, Riemann moves, cued changes at a beat or bar |
| `@enkerli/accompaniment` `ChordRelation` (GloriArp) | Degree in the chord, alteration, category (chord tone, approach, passing, neighbour…) | Replays one phrase over any chords |
| `@enkerli/arrange` roles (Consort) | `degrees`, `walk`, `parallel`, `pcs` | Derives a part's pitch from the chord and the lead |
| The score model | Interval to the next note, seen from the chord where it lands | Writes new lines over chords |
| (MIDIcurator `chord-substitute.ts`) | Nearest chord tone | Moves a clip's notes onto a new chord |

**Proposal:** a line or motif stored in the library carries **both** its
sounding notes and a `ChordRelation` on each note, against the progression it
was made over. Then every piece can move it the way it already knows: GloriArp
replays it over new chords, PitchFold folds it, Consort's roles harmonize it,
modulation moves its chords and the relations follow. Nothing has to be
rewritten; MIDIcurator's nearest-tone snap and GloriArp's extraction already
compute relations from notes (`@enkerli/accompaniment` `extract.ts`).

## 5. Curation: the Take Player and MIDIcurator

What each does well today:

- **Take Player** opens everything that was kept, plays it with its lanes,
  rates, tags, renames and trashes, manages the library in bulk, and imports
  loose files. TAKES_NEXT Phase 4 already plans the curation flows a growing
  library needs: an inbox of what is new, cutting a stretch, marks inside a
  take, shelves (`collection` items), links between takes, facets worked out
  for you, comparing, and *keep for learning*.
- **MIDIcurator** is a workbench for one clip at a time: chord detection per
  bar and per segment, leadsheets, realizing a clip on another chord or
  progression, intensity variants (fewer or more notes), gesture extraction
  and transforms, Apple Loops and the Logic loop database, and learning a
  style from clips.

Already spun off from MIDIcurator: SMF writing (`@enkerli/midi`), chord
detection (`@enkerli/theory`, with cross-language vectors), the library's
never-lose index rules (`packages/library/src/store.ts`), and the harmonic
facets on clips (provisional, LIBRARY_SPEC §4). Still found only in
MIDIcurator: the Apple Loops parser and loop database, intensity synthesis,
gesture extraction and transform, chord substitution and segments.

**Proposed split:**

| Job | Where |
|---|---|
| Listen, rate, tag, shelve, compare, cut, mark for learning, for **every** kind of item (takes, lines, motifs, patterns, grooves, progressions, qurves) | **Take Player**: the curation front door, as Alex already planned for takes |
| Work on one clip: analyse, detect chords, set a leadsheet, realize on new chords, make variants, turn it into a phrase or a style | **MIDIcurator**, opened from the Take Player on any clip or line |
| Algorithms that only MIDIcurator has today | Move into packages as each one is needed elsewhere: intensity variants to `@enkerli/accompaniment` (GloriArp's Variation would use it), gesture extraction beside `@enkerli/learner`'s cells, Apple Loops reading to `@enkerli/midi` |

Each curation act is a choice record (TAKES_NEXT Phase 4), so the Take Player
becomes the model's main feed, under the consent rules already decided: only
what Alex marks counts as training material.

## 6. A shared vocabulary for material

Built on the library's existing kinds. The words are the suite's; each maps
to a kind and a format so pieces can pass material without a new container.

| Word | Means | Library kind / format | Carries |
|---|---|---|---|
| **progression** | Chords over bars | `progression` / ProgGenie's canonical `Progression` | unchanged |
| **line** | A single part over a progression: a melody, a bass line, a counterline | `phrase` / `AccompanimentPhrase`, role `melody` or `bass` | notes, a `ChordRelation` on each, the progression's frames, `derivedFrom` the progression and the model or piece that made it, the model's settings as facets |
| **motif** | A short line (one or two bars, often less) meant to be developed, answered or repeated | `phrase`, tag `motif` | as a line; `@enkerli/melody`'s motive and the score model's `motifs` shape both produce them |
| **pattern** | A rhythm, with no pitch | `pattern` / `upi` | UPI text, as Serpe writes it today |
| **groove** | Several patterns locked together: a drum kit's lanes, a comping rhythm with its accents | `pattern` / new format `mtilt-groove` | one lane per voice (kick, snare, hats… after the drum model's nine), each with onsets, velocities and offsets from the grid; a UPI per lane where one fits |
| **shape** | A contour over time: pitch height, loudness, busyness | `qurve` / `drawnqurve-qurve` | the 256 values, plus what the shape is for (`contour`, `dynamics`, `density`) as a facet |
| **set** | The pitches allowed | new `pattern`-like item, or a facet on lines | a pitch-class mask (leftmost = LSB), its root |
| **tune** | A line with its own form, playable on its own | `phrase` / `abc` (what Twirl already reads) | ABC text, written from a line |
| **style**, **model** | How a part plays; a learner's working memory | `style-model` (unchanged) | unchanged |

Spec changes this needs, each small:

1. `melody` (and maybe `counter`) added to `@enkerli/accompaniment`'s `ROLES`
   (today: bass, comping, groove, arp, melodic-fill, unknown).
2. A `mtilt-groove` format under `pattern`, with its schema in `docs/schemas/`.
3. An ABC **writer** in `@enkerli/abc` (it only reads today), so a line can
   become a tune for Twirl's Music box and for Consort.
4. The facets a line carries from the model (`part`, `mode`, `busy`, `span`,
   `folk`, `seed`) named in LIBRARY_SPEC §4, so the Take Player can filter by
   them.
5. GLOSSARY entries for *line*, *motif*, *pattern*, *groove*, *shape*,
   *set* and *tune*, next to *take*, *keep* and *play*.

## 7. How the local model feeds the pieces

The model already plays inside GloriArp. What changes is that its output
becomes library material that every piece can open.

```
 ProgGenie ── progression ──▶ local model ── lines, motifs ──▶ Take Player (curate, mark)
                                   │                               │
 Serpe ─── patterns ──▶ drum model ── grooves ──────────────────────┤
                                                                   ▼
 DrawnQurve ── shapes ──▶ (contour, dynamics)        Consort (arrange curated lines)
                                                     GloriArp (play them over chords)
                                                     Twirl (Music box plays tunes)
                                                     MIDIcurator (work on one)
```

- **Consort's melodies from the model:** a fourth source beside
  `@enkerli/melody`'s motives; the score model's lines come in as versions, and
  the same taste ranks them, so Consort's picks also tell us whether the model's
  lines are wanted.
- **Consort's progressions tied to ProgGenie:** Consort opens a ProgGenie
  progression by name from the library, and can use ProgGenie's curation
  profile as its weights, instead of running the engine with defaults.
- **Serpe and the groove model, full beats:** a Serpe pattern holds one voice
  (say the kick or a clave), and the drum model fills the other voices around
  it, step by step. The model reads its own previous steps, so a fixed voice
  can be fed in without retraining.
- **Twirl's Music box fed generated tunes:** lines written as ABC tunes, in a
  tune book in the library, which the Tunes tab already opens.
- **DrawnQurve shaping lines:** a qurve read as a contour target for the score
  model's `arch` and `turnBack` shape, and as a loudness or busyness curve
  for Consort's performance.
- **PitchFold:** saves its sets, so a line can be made inside one, and the
  mutating loop and Consort's `pcs` roles can use them.

The model work itself (corpora, OpenScore Lieder, the held-out-composer test)
stays with its own task; this plan only consumes what it produces.

## 8. Four directions to pick from

### A. Lines everywhere (recommended; built 2026-12-21)

**Built on `ecosystem/lines`** (from `local-model/first-gain`, whose model files it leaves alone):
`melody` and `counter` roles; `@enkerli/learner` `line.ts` (lines as `phrase` items, read back, as
tunes); an ABC writer in `@enkerli/abc` (`writeAbcTune`, `abcOfLineItem`); GloriArp's *Keep take*
also keeps a melody or bass take as a line; Twirl's Music box plays lines from the library folder;
the Take Player lists and plays them; Consort opens one as its melody (plugin: *Lines from the
library*; anywhere: *Open…* on the item file). Each with tests.

The pipeline Alex described: a progression in, the model writes several lines
over it, the lines go to the library as `phrase` items with chord relations,
the Take Player lets you hear, rate and shelve them, and Consort, Twirl and
MIDIcurator open the ones you keep.

- Build: `melody` role and line items in `@enkerli/accompaniment`/`@enkerli/learner`;
  GloriArp's *Keep* writes lines (not only clips) for the score model and the
  mutating loop; an ABC writer; the Take Player lists and plays `phrase` items;
  Consort opens a line as its melody; Twirl's Tunes tab finds the generated
  tune book.
- Touches: GloriArp, Take Player, Consort, Twirl, `@enkerli/abc`, the library spec.
- Depends on: the model branch (`local-model/first-gain`) for the score model.
  Built on top of it without changing its model files.

### B. Full beats (built 2026-12-21)

**Built on `ecosystem/lines`:** `@enkerli/learner` `groove.ts` (`playDrumsHolding`: held voices fed to
the drum model as its own previous steps, no retraining; grooves as `mtilt-groove` items); GloriArp's
beats source has *Hold* (a kit piece), *Pattern* (UPI) and *From Serpe* (patterns Serpe kept in the
library), and *Keep take* also keeps the groove; Serpe's *open a groove…* opens one as a poly pattern,
a labelled lane per piece. Serpe's own plugin (rhythm_pattern_explorer) reads the page from here.

Serpe patterns plus the drum groove model: hold one or more voices from Serpe,
let the model fill the kit, keep the result as a `mtilt-groove` item that
GloriArp's drums mode and Serpe can open again (Serpe as lanes).

- Touches: `@enkerli/learner`'s drum player (a new entry point beside it), the
  `mtilt-groove` schema, GloriArp's drums mode, Serpe's page (reading a groove).
- Depends on: the model branch for the drum model.

### Words for curating (added 2026-12-21, built)

Alex asked for word labels in curation and training, neutral and negative ones included (cheesy,
muddy, childish, meandering, sombre, unsettled), with comparisons ("cheesier than") and definitions
that grow from examples, keeping in mind that a setting changes how material reads. Built: the
words and their choice records in `@enkerli/learner` (`words.ts`; `choice.ts` gains signal `word` and
the context's `with` and `setting`); the Take Player's panel says or compares a word in a setting and
keeps each saying in the library. Steering generation from them (less of a quality, or all in) is the
local model's work, through these records. See [WORDS.md](WORDS.md).

### C. One progression for every piece (built 2026-12-21)

**Built on `ecosystem/lines`:** Consort's *From the library* (plugin) and *Open…* (`.json`) take a
ProgGenie `progression` item as the bars, and a ProgGenie curation profile (`curation-profile` /
`progression-studio-curation`, bare or wrapped) as the weights *Make up chords* leans on until
*Drop it*. GloriArp's *From ProgGenie*, under *Play over*, lists the library's progressions with their
chords and plays over the one picked. Twirl's Tunes tab lists progression items beside tunes, and a
tap sets *Walk* to them (the same path as a progression another piece sends).

The smallest, with no model dependency: Consort, GloriArp and Twirl open a
ProgGenie progression from the library by name, and Consort can use a ProgGenie
curation profile as its chord weights.

- Touches: Consort's page and plugin, GloriArp's *Play over*, Twirl's *Walk*.
- Depends on: nothing new; ProgGenie already writes `progression` items.

### D. Shape the line (built 2026-12-21, in part)

**Built on `ecosystem/lines`:** `@enkerli/learner` `contour.ts` reads a qurve's 256 values as a guide
line, one pass of the shape per pass, and hands it to the score model's existing morph steering as
both ends, so the model leans toward the drawn rise and fall with no change to `scoremodel.ts`.
GloriArp's *Follow a drawn shape* lists the library's qurves (DrawnQurve writes one per qurve made,
LIBRARY_SPEC §5.1); the pick stays in the session until *Let go of the shape*. **Not built yet:** the
loudness curve for Consort, and how strongly the shape pulls (it follows at the morph's full weight;
a strength would need the model thread's word in `scoremodel.ts`).

DrawnQurve's qurves as steering: a qurve picked from the library becomes the
contour the score model aims for, and a loudness curve for Consort; DrawnQurve
gains a headless reader for its items.

- Touches: `@enkerli/learner` (the shape option, from a qurve), DrawnQurve
  (headless), Consort's performance.
- Depends on: the model branch for the score model's shape options.

### E. The band (built 2026-12-21, on `band/ensemble`)

Parts that listen to each other: drums, bass and keys plan each bar together, follow a leader as much
as Follow says, and publish a `bar-plan` (chords, next chord, energy, leader, accents) ahead of each
bar, as the contract other pieces can play to. A musicker's rhythm profile blends in with My style.
In `@enkerli/learner` (`band.ts`, `bandprofile.ts`), `@enkerli/protocol` (`bar-plan`), GloriArp's
*The band* and `msuite band`. See [BAND.md](BAND.md).

**Why A first:** it is the spine the others hang on. Once lines are library
items with chord relations, B adds grooves in the same way, C is one more
input to it, and D steers it. It also gives the Take Player its first
non-take material, which settles its role as the curation front door.
