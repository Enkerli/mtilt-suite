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
| Menagerie | The suite's synth to play: 16 engines, MPE, breath, MTS-ESP | Vane's breath voice and sounds (decision 4); Clair as a family; Fieldwork studies as sounds | Breed and modelling go to the Lab; Morph stays as a play control, macros added after it (decision 2) |
| Vane | The breath-first wind synth for the stage rig, until Menagerie takes it in | — | Its breath voice, wavetables, samples, stage settings, Clair panel and private physical models move into Menagerie; then it retires or stays on DPF as a focused piece for lower-spec devices (decision 4) |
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

## Alex's answers (2026-12-27)

From the Claude Doc. One-way doors: 1 B, the Lab is "Lab", CLAP
`com.enkerli.lab`, AU `aumu MLab`, an instrument. 2 B, Menagerie keeps Morph as
its first parameter (a play control), then Macro 1 to 4, Drift, Level; the Lab
makes sounds and morph pairs. 3 A, one sound format for every voice. 4 C,
Menagerie takes Vane in: Vane's breath voice, wavetables, samples, stage
settings, Clair panel and the private physical models (Frankensax,
Silverwood, kept on their private route) move into Menagerie; only then does
Vane retire, or move to DPF and stay as a focused piece for lower-spec
devices, which Alex decides once everything is in (the stage rig moves to
Menagerie, which then needs Vane's iPad and Pi builds). 5 B, Swoop is an instrument plus a MIDI-effect version (second code,
proposed `aumi Swpm`). 6 later (MIDIcurator stays for now; its parts may still
move). 7 A, keep the Workspace. 8 A, JUCE pieces move to DPF when next
reworked (Vane moves only if it stays as a focused piece). 9 later (no TestFlight yet). 10 B, publish
device apps as built, each release with Alex's yes at the time.

Costly to reverse: 11 A, one design language, Menagerie first. 12 A, one pitch
package from Trace's code. 13 A, the Take Player curates everything. 14 A,
Clair is Menagerie's family. 15 A, lines know their chords. 16 B, Continue
with… in plugins goes through the library. 17 B, "Keep" for anything kept.

Easy answers that change what is built: Trace input meter (E5), cursor steps
follow the zoom (E15), the set's pitch classes as reference (E14); Fieldwork
asks twice before starting over (E17) and opens on a violin study, from
VSCO 2's CC0 solo violin (E16); Practice speaks turns aloud, labelled for screen
readers (E20), a "from bar" field (E21), additions listed while trading too
(E22), collapsible settings (E23); Menagerie's browser collapses (E6) and lists
by function first, then engine and other groupings, with Fieldwork studies out
of the way until adopted (E7); Swoop's light icon is the main one (E24), a synth
lead for now (E26), one sound for ribbons and pads (E27), host chords on by
default (E28), board layouts as built
but adaptable: focus on one row, hide or reorder rows (E31). Everything else as
built.

## Road to a full suite with installers

| Step | What gets done | Waits on |
|---|---|---|
| 1. Land the integration week with the answers | On `ux/integration-week`: Practice ids back to `practise`, old-address redirect out, Trace's Play remembers, Menagerie keeps Morph plus macros, "Keep" everywhere, Continue with… through the library in plugins, the easy answers for the four pieces; Swoop joins with its answers and its MIDI-effect version; mtilt-suite merges, then enkerli-juce | Alex's "merge" |
| 2. Split out the Lab; one pitch package | Page, plugin and app with the chosen codes, playing Menagerie's engines; Trace's pitch tracking as a package Fieldwork uses | — |
| 3. Menagerie takes Vane in | Inventory of everything Vane has, the private physical models Frankensax and Silverwood included (kept on their private route), each moved and checked; a preset converter; then Vane retires or moves to DPF as a focused piece for lower-spec devices | Alex's try of the stage rig on Menagerie, then his choice between retiring Vane and keeping it on DPF |
| 4. The library grows up | One sound format with Clair as a family; lines that know their chords; the Take Player curating every kind of thing; MIDIcurator's parts moving one by one | — |
| 5. One design language | The design channel's layouts, Menagerie first, then Swoop and Consort | The design channel |
| 6. Installers for every platform | The Lab and Swoop (both versions) in; Cushion added to Linux and Windows; Vane and Vane FX out if step 3 retires them; iPad through `ipad-install`; a card and download row per piece on mtilt.ca | Alex's "merge" per installers change |

Beside the steps: other JUCE pieces move to DPF as each is reworked; device
releases wait on Alex's yes at the time; MIDIcurator's retirement comes back
to Alex once its parts have moved.

## The local model

A worksite, with nothing planned here beyond what is open: the score-lines
model on PDMX, an open-licence form of it, tested techniques inside pieces
(GloriArp's mutating loop), and the `training/kit` branch. See
[LOCAL_MODEL_START.md](LOCAL_MODEL_START.md) and the project notes.
