# Takes and the shared library: how they work today

*Written 2026-12-20 for musickers and for Claude Code sessions. It gathers
what is spread over [LIBRARY_SPEC.md](LIBRARY_SPEC.md) §8 to §12,
[LIBRARY_GUIDE.md](LIBRARY_GUIDE.md), `KEEP.md` and the code in seven
repositories. What comes next is in [TAKES_NEXT.md](TAKES_NEXT.md).*

**Two states, kept apart on purpose.** Much of the take work from
20 December sits on a branch named `takes/every-take-opens` in mtilt-suite,
Vane, RND Companion, DrawnQurve, MIDIcurator and ProgGenie. It is pushed and
green in CI, and **not merged**. Every row below says which state it
describes:

- **main**: on the default branch of the repository named.
- **branch**: only on `takes/every-take-opens` (same name in every repo).

Like the rest of the suite, almost none of this has met a host, a device or
an ear yet ([RELEASE_NOTES_2026-12-19.md](RELEASE_NOTES_2026-12-19.md),
"Tried" lines). "Works" here means the code and its tests do it.

---

## 1. The idea in one page

A **take** is what a piece kept of a stretch of playing: a phrase, a
progression, a whole Twirl run, a jam across several instruments. It is made
with **Keep**, which reaches back: you play first and keep afterwards, so
nothing waits on a record button. You then **play** a take, as with a tape.

Takes are how everything musickers make gets into the **shared library**,
so it can be played back, curated, learned from and, later, used to teach the
MTILT model. Takes needn't share one shape: the Take Player accepts zips,
take folders, and loose MIDI or sound files, with or without a manifest, and
every take it opens goes into the library (branch). Qurves from DrawnQurve
belong to the library too (branch), and **group takes** gather several
instruments into one take (branch).

Three rules hold everywhere:

1. **Nothing is ever written over.** Keeping again makes a new take. Edits
   (title, rating, tags, trash) are small records beside the items. Emptying
   the trash is the only thing that removes anything, and it asks first.
2. **A lane is listed only when it holds something.** A take with no breath
   has no breath lane, in its manifest or on screen.
3. **Private means "ask before it leaves".** Takes, choice records and styles
   are marked `localOnly`. Since 14 December that guards sharing and export,
   not sync to your own devices.

## 2. What Keep means

Alex confirmed one meaning on 2026-12-20 (`KEEP.md`, branch): **Keep saves
what just happened, after it happened, as a take in the suite library.** It
reaches back (since the last change, a number of bars, since play started,
everything still in memory), never writes over anything, and every take opens
in the Take Player.

Other actions that used to say "Keep" were renamed on the branch:

- **Save to the library**: settings, styles, models, profiles, picks.
- **Export**: files for another program (MIDI, MusicXML, SynthV, a zip).
- **More like this / Less like this**: marking part of a version for a taste.
- **Like / Pass**: rating something in a list (a seed, a progression).

## 3. Which pieces keep takes, and what each take holds

| Piece | Keep | What the take holds | State |
|---|---|---|---|
| **Twirl** (web page, in `apps/twirl`) | Reaches back over the sheet's changes | A notes lane per voice (Pluck, Bell, Blip, Drums), a `gesture` lane (`flow.json`, the playflow, with `you: 1` on what the musicker did), the sound (`out.wav`) in a browser | main |
| **Serpe** (page, and plugin in rhythm_pattern_explorer) | What the engine played | Notes as drums, `state/patterns.json` (each pattern as it went on stage), one library item per pattern (UPI) played | main |
| **Vane, Frankensax** | The last phrase, or up to two minutes ("Keep more") | `.mid` (host tempo and meter, Sound markers), `.wav` (Vane's sound), the Sound and every Sound change | main |
| | Files named after the take folder (`<date time> <Sound>.mid`, not `take.mid`); older names still open | | branch |
| | With a **Group** set: one take for the whole group, each member adding its part | | branch |
| **Vane FX** | Two minutes of its input | Sound | main |
| **Cushion** | No button: answers another piece's Keep | Its dry and wet sound, as an add-on (`lanes/cushion.json`) | main |
| | Answers only its own group's takes and takes it actually heard (loudness envelopes compared); sounds named after the take | | branch |
| **RND Companion** | Since the seed last changed (ten-minute note memory) | A notes lane per RND track, a marker per seed, `state/rnd.json` (seed, what the device reported, muted tracks) | main |
| | Also the RND's own sound, from its USB audio input (`rnd.wav`, five-minute memory) | | branch |
| **GloriArp** | "Keep take": the take now playing | A `learner-take` item that carries its MIDI inside it (no folder) | main |
| **Consort** | A Keep button in the plugin: what Consort just **played**, the last phrase (Alex's choice, 2026-12-20) | A notes lane per part, named after the parts, from a two-minute memory of what it sent (`PlayedMemory.hpp`, `ConsortKeep.hpp`) | branch |
| | The chosen version as a take, in the **Export** menu | | branch |
| **DrawnQurve** | No takes. Every qurve made (drawn, recorded, typed, brought back) goes to the library once it has been still for 2 s, and when the editor closes, as Alex asked ("Once a qurve is created, it should go in the library") | A `qurve` item: 256 values, lane and slot, that lane's settings; the same shape is kept once | branch |
| **Take Player** | Imports: every take it opens goes into the library; each loose MIDI or sound file becomes its own take in `Takes/Imported/` | Whatever came in | branch |

Not keeping takes yet: ProgGenie (saves progressions, likes and cuts),
MIDIcurator (saves clips and learned styles), PitchFold, Flue, the Workspace,
Exquis tools.

**Group takes** (branch, LIBRARY_SPEC §8.5): set the same **Group** name
(*Horns*) in several Vane or Frankensax instances. Keep on any of them writes
one folder in `Takes/Groups/<date time> <group>/`; the others add their MIDI,
sound and Sounds as members, and a Cushion in the group adds its dry and wet
sound. The take stays open 20 s after its end, then the caller writes one
library item listing the members. The group setting is saved with the host
session, not in presets or takes. Slices still to come (Keep at Cushion, the
Take Player grouping lanes by member, Consort and RND as members) are in
[handoff/GROUP_TAKES.md](handoff/GROUP_TAKES.md) §8.

## 4. What a take looks like on disk

One folder per take, outside the library; the library holds one small item
that points at it.

```
<Takes>/<Piece>/<yyyy-mm-dd hh-mm-ss> <name>/
  take.json  or  <folder>.json    the manifest (mtilt-take): lanes, clock, reach
  take.mid   or  <folder>.mid     type 1, one track per MIDI lane
  <stem>.wav                      one file per audio lane
  flow.json                       gestures that aren't MIDI (Twirl)
  screen.mp4                      a video lane (none writes one yet)
  state/                          what plays the setup again (a Sound, a seed, patterns)
  lanes/<piece>.json              another piece's add-on (Cushion, a group member, a sound you added)
  curation.json                   your rating and tags (written by the Take Player)
```

The `<folder>.*` names are the branch's (Vane, Frankensax, Consort, group
takes, imports): a file out of its folder still says which take it is. RND
Companion, Twirl, Serpe and Consort's export still write `take.*`; readers
accept both.

Three older shapes still open: Vane's `vane-take` (same idea, its own
manifest), GloriArp's `learner-take` (MIDI inside the item), and anything the
Take Player can turn into an `mtilt-take` on import.

## 5. Where takes go

The default places, from `packages/library/native/SuiteLibrary.hpp`:

| | Library (items, changes, calls) | Takes folder |
|---|---|---|
| Mac | `~/Library/Application Support/MTILT/Library` | `~/Music/MTILT/Takes/<Piece>/` |
| Linux | `$XDG_DATA_HOME/mtilt/library`, else `~/.local/share/mtilt/library` | `~/Music/MTILT/Takes/<Piece>/` |
| Windows | `%APPDATA%\MTILT\Library` | `%USERPROFILE%\Music\MTILT\Takes\<Piece>\` |
| iPad | the App Group `group.com.enkerli.mtilt`, shared by every suite app and its AUv3 | main: each app's own `Documents/MTILT/Takes`; branch: `<App Group>/Takes` |
| Browser | nothing leaves the page: Keep hands over a `.zip` holding `Takes/…` and `Library/items/…` | |

On a computer, both can **move** to another drive (`mtilt-library move`, or
the pieces' own move): a one-line `library-location` file beside the default
folder says where, and every piece follows, even ones already open. A folder
set in code, then `ENKERLI_LIBRARY_DIR` / `ENKERLI_TAKES_DIR`, override it.

**Where the defaults are not followed yet** (each one a reason a take may not
show where you expect):

| Piece | Where its takes really go | Effect |
|---|---|---|
| Vane, Frankensax | `~/Music/Vane/Takes`, `~/Music/Frankensax/Takes` (JUCE's Music folder, any platform) | The Take Player looks there too (Frankensax: branch). A library move leaves them behind. |
| Serpe's plugin | Takes in `~/Music/MTILT/Takes/Serpe`, but its **library items** go to the old `Enkerli/Library` | Its items miss the MTILT library, since the one-time copy from `Enkerli/Library` already ran (inferred from `TakeWriter.h`). |
| RND Companion, DrawnQurve, MIDIcurator, ProgGenie on iPad | Their own sandbox: no App Group call yet | Other iPad apps can't see what they write. |
| Twirl's plugin (twirl-dpf) | Twirl's own folder (`Application Support/Twirl`, `~/.local/share/twirl`, `%APPDATA%\Twirl`), its own iPad group `group.com.enkerli.twirl` | No suite library code in twirl-dpf; Twirl takes reach the library through the web page's zip (inferred). |

## 6. How other pieces use takes

| Piece | What it reads | State |
|---|---|---|
| **Take Player** (app, AU/VST3/CLAP plugin, web page) | `mtilt-take`, `vane-take`, `learner-take`; add-ons; shared `.zip`s; Finder-zipped take folders; loose files (branch). Shows lanes side by side (notes, grid in Exquis or square layout, TUBS for drums, spectrogram, chord lane, marks lane); a **Hear** choice between the take's sounds; plays into the host, following its song position | main, with branch additions |
| **MIDIcurator** | GloriArp's `learner-take` items, as clips; GloriArp styles. Not `vane-take` or `mtilt-take` yet | main |
| **GloriArp** | Saved GloriArp styles; drum takes play on channel 10 | main |
| **Cushion** | Keep calls in `<library>/calls/` (polled ten times a second) | main |
| **The MTILT model** | Nothing yet: takes and choice records are its planned training data ([MTILT_MODEL_PLAN.md](MTILT_MODEL_PLAN.md)) | plan |

How a take finds its readers: the item's `payload.folder` (written as `~/…`,
without your account name) and `payload.take` (a copy of the manifest, so the
library can be searched without opening folders). The Take Player matches a
moved folder by its name.

## 7. Curating takes today

- **Rate and tag** in the Take Player's library panel (1 to 5 stars, free
  tags), with filters, tag search and sorting by rating. Stored as
  `curation.json` in the take folder and in the browser; the later one wins.
- **Manage the library…** in the Take Player: tick many items, then tag,
  rate, rename or trash them; view, restore from or empty the trash.
- **From a Terminal**: `mtilt-library` (`list`, `tag`, `rate`, `title`,
  `trash`, `restore`, `empty`, `move`, `pieces`, `uninstall`), built from
  `packages/library/native/mtilt-library.cpp`.
- **Add a sound** you made (a render from the DAW) to a take, as an add-on.
- MIDIcurator and ProgGenie show the edits and hide the trash.

Known gap: the Take Player's take list still showed trashed takes as of
19 December.

## 8. Export and transfer

| Way | What travels | State |
|---|---|---|
| **A take as `.zip`** (`<take>.mtilt-take.zip`) | The folder, its add-ons, `curation.json`, the item with home paths removed, the views you chose. Opens in any Take Player; asks first for a private take | main (group takes: branch) |
| **Web Keep** (Twirl, Serpe pages) | The same zip layout; `tools/player-kit/unpack-take.mjs` puts it in place | main |
| **Vane's share button** | The take folder as a zip (mainly for iPad) | main |
| **Consort's Export menu** | MIDI, MusicXML, SynthV (`.svp`), a zip of everything; a take zip of the chosen version (branch) | main |
| **MIDIcurator** | MIDI files and zips, with the leadsheet embedded in an exported clip | main |
| **ProgGenie** | MIDI, curation profiles | main |
| **Take Player excerpt** | A self-contained page and a video that draws the lanes (no screen capture) | main |
| **Save dialogs** | Desktop save dialog; the share sheet on iPad (`enkerliSaveFile`) | main |
| **iCloud mirror** | Library items and change records, both ways, add-only, private ones included. **Take folders don't travel yet** | main |
| **Any folder as a mirror** | `ENKERLI_LIBRARY_MIRROR_DIR`; the designed way for Syncthing to carry a library to Linux and Windows ([handoff/LIBRARY_LOCATION_SYNC.md](handoff/LIBRARY_LOCATION_SYNC.md)). Untested | main |
| **Moving the library** | Library and takes together to another drive | main |

Not built: MusicXML, staff notation or a lead sheet **from a take**
([BACKLOG.md](BACKLOG.md) items 7 and 20); take folders over iCloud or
Syncthing; video lanes; dragging a take from the Take Player into a DAW (not
found in the code).

## 9. For Claude Code: where things live

- **Formats**: LIBRARY_SPEC §8 (take), §8.1 (keep call, add-ons), §8.2
  (curation), §8.3 (zip), §8.4 (Take Player messages), §8.5 (group takes,
  branch). Schemas in `docs/schemas/` (`mtilt-take`, and on the branch
  `mtilt-keep-call` and `mtilt-take-lanes`). Samples in
  `docs/excerpts/samples/`, checked against the schemas on the branch.
- **Native library**: `packages/library/native/SuiteLibrary.hpp` (paths,
  items, takes folder, move, mirror), `SuiteLibraryChanges.hpp` (edits,
  trash). Other repos carry copies; `tools/library-copies.test.mjs` checks
  they match, so a change here lands in every copy together.
- **Take Player**: `plugins/takeplayer-dpf` (shell and page);
  `docs/excerpts/lab.html`, `player.js`, `take-library.mjs`, `take-zip.mjs`,
  `zip-read.mjs`, `lab-library.mjs`; branch adds `take-import.mjs`.
  Shell messages in `plugins/consort-dpf/core/TakeMessages.hpp`.
- **Writers**: Twirl `apps/twirl/index.html`; Serpe `apps/serpe/engine/keep.js`
  and rhythm_pattern_explorer `Source/Takes/`; Vane `Source/Takes/`
  (`TakeKeeper.h`, `KeepCall.h`, branch `GroupTake.h`, `KeepAnswer.h`);
  Cushion `Cushion/Plugin/CushionKeep.h` (branch `Cushion/Source/Follows.h`);
  RND Companion `Source/Takes/RndTakes.cpp`; Consort (branch)
  `plugins/consort-dpf/core/ConsortKeep.hpp`; DrawnQurve (branch)
  `Source/Library/QurveItem.hpp`.

**Adding Keep to a piece**, the checklist the existing writers follow:

1. Keep a rolling memory of what the piece played (notes, controllers, sound
   where it has one), off the audio thread for anything that allocates.
2. On Keep, write a new folder under `takesDir()/<Piece>/`, files named after
   the folder, a manifest listing only lanes that hold something, and
   `state/` with what replays the setup.
3. Write one library item (kind `clip`, format `mtilt-take`, `localOnly:
   true`, tags `take`), `payload.folder` as `~/…`.
4. Leave a keep call so effects (Cushion) can add their sound; to join group
   takes, answer calls as a member (§8.5).
5. Add a sample take and a test; open it in the Take Player.

## 10. Gaps, in one list

- The branch is unmerged in six repos; `tools/library-copies.test.mjs` fails
  until they merge together.
- Vane and Frankensax takes live outside `MTILT/Takes`; Serpe's plugin writes
  items to the old library; four pieces don't use the iPad App Group; Twirl's
  plugin has no suite library code.
- Take folders don't sync between devices yet; Alex wants them to travel whole
  (2026-12-20, [TAKES_NEXT.md](TAKES_NEXT.md) Phase 1).
- A folder of loose files whose names don't match the folder, with no
  manifest, may not be recognised as a take yet (a take folder is one holding
  a manifest or a matching `.mid`). Alex's rule settles what it should be:
  each file its own take, as for imported files.
- No consent or training field on a take; no way to mark call and answer in
  a self-dialogue (see [TAKES_NEXT.md](TAKES_NEXT.md)).
- Group takes: slices 3 to 8 not started; the Take Player doesn't yet group
  lanes by member.
- Nothing above has been tried in a host, on a device, or by ear.
