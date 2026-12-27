# Who does what in the suite

*Written 2026-12-27, when Alex asked to tidy the suite: one job per piece, the
decisions sorted by how hard they are to undo, and a plan that ends with
installers for Mac, iPad, Linux and Windows. Read from `main` (ece6b71) and the
`ux/integration-week` and `swoop/first-slice` branches. It follows
[SUITE_MAP.md](SUITE_MAP.md) (12-12, the chord and part pieces on a track) and
[ECOSYSTEM.md](ECOSYSTEM.md) (12-21, what each piece makes and keeps).*

*The decisions themselves, with Alex's answers, live in the Claude Doc
"MTILT suite: who does what, what to decide, and the road to installers". This
file is the map and the plan, for the design channel and for other threads.
Where a row below depends on a decision, the decision's number is given.*

## The short version

- **Sounds flow one way:** Fieldwork (sound studies) → Lab (makes sounds) →
  Menagerie and Vane (play them, as peers or merged into
  one synth: decision 4) → Swoop, the Cardenza and the FM-1 play the same
  sounds. That is one path in, not the only one: Menagerie stands on its own.
- **Notes flow over chords, then into a synth:** ProgGenie writes the
  progressions; GloriArp, Consort, Practice and Swoop make parts over them and
  send their notes to Menagerie or Vane. The simple sounds built into those
  pieces are a fallback, not their main voice. Trace sits on this side: its
  unquantized lines go where notes go (those pieces, the synths, the library).
  Trace and Fieldwork share one pitch-tracking package; neither feeds the
  other (decision 12).
- **Everything kept lands in the shared library**, where every piece saves;
  the Take Player is the way into it, the one place to listen, rate, tag, cut
  and share (decision 13).
- **MIDIcurator retires** once its eleven parts live elsewhere; four already
  do (decision 6).
- **The local model stays a worksite** (un chantier).

## One job per piece

### Instruments you play

| Piece | Its one job | Takes on | Gives away or shares |
|---|---|---|---|
| Menagerie | The suite's synth to play: 16 engines, MPE, breath, MTS-ESP | Clair as a family; Fieldwork studies as sounds | Breed, modelling and morph go to the Lab (Alex's pick); its parameter list changes (decision 2) |
| Vane | The breath-first wind synth for the stage rig | The same sounds as Menagerie, as its peer or merged with it (decision 4: peers, Menagerie absorbs Vane, or Vane absorbs Menagerie) | Keeps its own Clair panel |
| Clair | An FM electric piano engine (`@enkerli/clair`) | Menagerie's flagship family (decision 14) | Its own app only on the Cardenza |
| Swoop (branch) | Ribbons between pitches over a chord chart | The suite's PCS ring and chord dictionary | Sends its notes to Menagerie or Vane; its built-in Menagerie and Clair sounds are a fallback |
| Twirl | Gesture loops; the first-sounds door | — | Frozen until playtests |
| DrawnQurve | Drawn curves that drive notes, pitch or CC | Later: shaping lines | — |
| Flue | Cleans breath-controller MIDI | — | Its panel is the Breath Router page |
| Cushion, Vane FX | Reverb; Vane as an effect | — | Missing from Linux and Windows downloads |

### Pieces that make material on a track

| Piece | Its one job | Takes on | Gives away or shares |
|---|---|---|---|
| ProgGenie | Writes and voices progressions | The one source of progressions, read by name | MIDIcurator's own progression maker goes |
| GloriArp | A part over chords, learned or from a style | From MIDIcurator: realize a clip on new chords, styles from clips, gesture extraction | Its notes go to Menagerie or Vane, its built-in sound a fallback; its engine also plays inside Practice's band |
| Consort | Arranges a tune into parts | Reading progressions, styles and lines from the library | Its parts go to Menagerie or Vane; Clair only as a fallback |
| Serpe | Rhythm patterns in UPI | — | Feeds Consort's roles and GloriArp's loop |
| PitchFold | Folds pitches into a pitch-class set | Owning the PCS logic as a live effect | Its set picker becomes the shared PCS ring |
| Practice | Play along or trade phrases | From MIDIcurator: fewer- and more-notes versions of a part | Its partner's notes go to Menagerie or Vane; its own sound a fallback |
| Workspace | Modules on one bus, to try combinations | — | Overlaps Continue with… (decision 7); the only browser home of GloriArp and RND Companion |

### Pieces that listen, learn and keep

| Piece | Its one job | Takes on | Gives away or shares |
|---|---|---|---|
| Trace | Unquantized lines from audio: notes with every bend, sent on as MPE | — | Its lines go to GloriArp, Consort, Practice, the synths and the library; its pitch code becomes a package shared with Fieldwork (decision 12) |
| Fieldwork | Gathers open and private material; learns sound studies | The pitch-tracking package it shares with Trace | Its sound lab moves to the Lab |
| Lab (new, name open) | Makes sounds: from a recording, breeding, morphing | Fieldwork's lab, Menagerie's breed and morph | What it makes is an ordinary Menagerie sound |
| Take Player | Finds, plays, rates, tags and shares what was kept | Being the way into the shared library; MIDIcurator's library, piano roll, chord lane, Apple Loops import | — |
| MIDIcurator | A clip workbench | — | Everything, then retires |

### Pages, devices and references

- Web pages that stay: First Sounds, Write a role, Exquisite Fingerings,
  Excerpts, Style Gallery.
- PickPCS and Chord Dictionary: their engines are in `@enkerli/theory`; each
  page stays as a reference or folds into the shared PCS ring and chord namer
  (easy decision E32).
- RND Companion stays, for the Cymaforma RND.
- Devices: eleven Cardenza apps published, Swoop's a draft; FM-1 firmwares
  (mvane yard, Menagerie, Swoop on a branch). Releases wait on Alex (decision
  10).

## Overlaps found, and who keeps each

| Overlap | Where it is today | Who keeps it |
|---|---|---|
| Pitch tracking | Trace (pYIN, Viterbi, refinement) and Fieldwork's own YIN in `packages/fieldwork/src/dsp.js` | One shared package from Trace's code, used by both; Trace doesn't feed Fieldwork (decision 12) |
| Making sounds | Menagerie (breed, morph, matcher) and Fieldwork's sound lab | The Lab (Alex's pick) |
| Curating kept things | Take Player and MIDIcurator's clip library | Take Player (decision 13) |
| Progressions | ProgGenie and MIDIcurator's `generate-clip.ts` | ProgGenie |
| Realizing material on new chords | GloriArp's chord relations and MIDIcurator's `chord-substitute.ts` | GloriArp (`@enkerli/accompaniment`) |
| Picking a pitch-class set | PitchFold, PickPCS, Swoop's ring | One shared PCS ring in `packages/ui` |
| Naming chords | Chord Dictionary, the Workspace's Chord Namer, `msuite chord`, MIDIcurator | `@enkerli/theory`, one chord namer component |
| Handing material on | The Workspace bus and Continue with… | Decision 7 and 16 |

## MIDIcurator: where each part goes

| Part | Goes to | Already there? |
|---|---|---|
| Chord detection per bar (104 qualities) | `@enkerli/theory` | Yes |
| Writing MIDI files | `@enkerli/midi` | Yes |
| GloriArp grooves from a typed progression | GloriArp | Yes |
| Reading the suite library | Take Player | Yes |
| Clip library: tags, ratings, search (`clip-store.ts`, `bridge-db.ts`, `envelope-store.ts`) | Take Player | No |
| Piano roll, loop-range cutting (`piano-roll.ts`) | Take Player ("cut a stretch", TAKES_NEXT) | No |
| Chord lane: correct chords, segments, leadsheet (`chord-segments.ts`, `leadsheet-parser.ts`) | Take Player, as a lane | No |
| Realize a clip on new chords (`chord-substitute.ts`) | GloriArp "Take from: a clip"; code to `@enkerli/accompaniment` | No |
| Density and intensity variants (`transform.ts`, `intensity-synthesis.ts`) | `@enkerli/accompaniment`; GloriArp and Practice | No |
| Styles from several clips; gesture extraction (`gloriarp-clip.ts`, `gesture.ts`) | GloriArp | No |
| Apple Loops and the Logic loop database (`apple-loops-parser.ts`, `loop-database.ts`) | `@enkerli/midi`; the Take Player's import | No |

Dropped, not moved: its progression maker (`progressions.ts`,
`generate-clip.ts`; ProgGenie does this) and its triangle-wave playback. Its
fr-CA strings travel with each part.

Retirement, in order, once decision 6 says so: each part lands with its
tests; MIDIcurator gains "Export everything" to the library; the installers
drop it and the uninstaller lists it as a retired name; the site address
sends on to the Take Player; `midicurator-plugin` is archived, not deleted.
Host projects using `aumi Mcur` open with the plugin missing.

## Road to a full suite with installers

| Step | What gets done | Waits on |
|---|---|---|
| 1. Settle the blocking doors | Decisions 1, 2, 3, 5 | Alex |
| 2. Land the integration week | On `ux/integration-week`: Practice ids back to `practise` (Alex kept them), old-address redirect out, Trace's Play remembers the last choice; Swoop joins; mtilt-suite merges, then enkerli-juce | Alex's "merge" |
| 3. Split the Lab out | Its own page, plugin and app playing Menagerie's engines; Menagerie's new parameter list; one pitch-tracking package for Trace and Fieldwork | Decisions 1, 2, 12 |
| 4. One design language | The design channel's layouts, piece by piece | The design channel; decisions 11, 16, 17 |
| 5. MIDIcurator's parts move, then it retires | As above | Decisions 6, 13 |
| 6. Sounds everywhere | One sound format; Vane plays whole Menagerie sounds; Clair as a family | Decisions 3, 4, 14 |
| 7. Installers for every platform | Mac suite package and per-piece installers (Swoop and Lab in, MIDIcurator out if retired); Linux and Windows the same, plus Cushion and Vane FX; iPad through TestFlight (`ipad-testflight.yml`); a card and download row per piece on mtilt.ca | Decision 9; App Store Connect admin key as three secrets |

Before step 7 ships, each piece is opened once in Logic Pro on the Mac, on the
iPad and in Bitwig on Linux. Beside the steps: JUCE pieces move to DPF as each
is next reworked (decision 8), Vane last; device releases wait on Alex
(decision 10).

## The local model

A worksite, with nothing planned here beyond what is open: the score-lines
model on PDMX, an open-licence form of it, tested techniques inside pieces
(GloriArp's mutating loop), and the `training/kit` branch. See
[LOCAL_MODEL_START.md](LOCAL_MODEL_START.md) and the project notes.
