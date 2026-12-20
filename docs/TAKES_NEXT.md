# Takes: the next phases, and what they mean for the MTILT model

*Written 2026-12-20. A plan, not a record: nothing here is built. It starts
from [TAKES.md](TAKES.md) (what exists) and from Alex's stance of the same
day: takes needn't share a format, the Take Player accepts them all, every
take ends up in the shared library, and takes are how everything musickers
create gets there, for playing, curating, training and learning. Qurves
belong to the library; group takes will be important. The model side builds
on [MTILT_MODEL_PLAN.md](MTILT_MODEL_PLAN.md) and the decisions in
[SMALL_LOCAL_MODEL.md](SMALL_LOCAL_MODEL.md).*

The phases are ordered so each one leaves something playable, and so the
training material piles up from the first phase on, whether or not a model
is ever trained.

---

## Phase 1. Land what exists

The take work of 20 December was merged into main in all six repos at once,
the same day (Alex: "Merge all six"). Before more is built on it:

1. **Try it on the Mac**: keep a take in Vane, Frankensax, Consort and RND
   Companion; open each in the Take Player; import a loose MIDI file; draw a
   qurve and find it in the library; one group take with two Frankensax and a
   Cushion in Bitwig.
2. **Merge the branch in every repo at once**: done 2026-12-20 (Alex: "All
   at once", then "Merge all six"), since the library copies are checked
   against each other.
3. **Close the path gaps** ([TAKES.md](TAKES.md) §5): Vane and Frankensax
   takes into `MTILT/Takes/<build>` (older folders still read); Serpe's
   plugin onto the shared `SuiteLibrary.hpp`; the App Group in RND Companion,
   DrawnQurve, MIDIcurator and ProgGenie on iPad; suite library code in
   twirl-dpf so the Twirl plugin keeps straight into the library.
4. **Small Take Player fixes**: hide trashed takes; put it in the build
   script and the installers.
5. **Take folders travel whole** between devices (Alex, 2026-12-20: "Whole
   folders"): the iCloud mirror, and a Syncthing mirror on Linux and Windows,
   carry each take folder with its WAV, video and add-ons, not only library
   items. The same add-only rule: a folder is copied once and never written
   over; an add-on that arrives later is added beside it. The device short of
   space is the Mac, not the iPad (Alex's iPad Pro has much more free
   storage, 2026-12-20). So the iPad can hold every take, and the Mac can
   keep its takes on another drive (the library move) or let iCloud's
   "Optimize Mac Storage" leave large files in the cloud until a take is
   played (to check: whether pieces and training read such files cleanly).

Gate: a take kept in any piece shows in the Take Player on the same device,
and a take from the Mac's library shows on the iPad's.

## Phase 2. Every take in the library, old and new

Today the library sees what pieces keep from now on, and what the Take
Player opens. Takes made before, or outside the suite, are scattered:
`~/Music/Vane/Takes`, `~/Music/Frankensax/Takes`, the excerpts in
`docs/excerpts/`, zips in Downloads, the replays and chooser sessions kept in
the project folder.

- **A sweep**: the Take Player (and `mtilt-library sweep`) looks through the
  takes folders and any folder you point at, lists what isn't in the library
  yet, and brings in what you tick (Alex, 2026-12-20: "List them for me";
  nothing comes in on its own). Nothing is moved or renamed: the new item
  points at the folder where it is, or the files are copied into
  `Takes/Imported/` when they sit somewhere temporary.
- **Any shape**: a folder with a manifest; loose files, each one a take of
  its own (Alex, 2026-12-20: "Each file import should be its own take"),
  which also settles a folder of loose files with no manifest: one take per
  file; zips of any of these; GloriArp's in-item takes copied out to folders
  so they share everything else.
- **Provenance on every item**: which piece, which build, which device, when,
  and whether it was kept, imported or swept. The model needs this, and so do
  you when a take turns up in an odd place.

Gate: the excerpts, replays and Frankensax takes made before December all
open from the library.

## Phase 3. Group takes, the rest of the slices

From [handoff/GROUP_TAKES.md](handoff/GROUP_TAKES.md) §8, after slices 1 and 2
(branch):

3. **Keep at Cushion** as the group's end point.
4. **The Take Player groups lanes by member**: each instrument with its room
   under it, a Hear choice per member (solo, group dry, group wet).
5. **Consort as a member**: what it played, its chords, its parts named.
6. **Presence**: who is in the group right now, in Cushion and the Take
   Player.
7. **RND as a member**: its seeds and, now, its sound.
8. Later: web pieces through the bridge; iPad.

Group takes matter beyond jamming alone: a workshop jam with several
musickers is a group take, and that is where consent (Phase 5) first bites.

## Phase 4. Curation flows

Curation today is rating, tagging, renaming and trashing. What a library of
hundreds of takes will need, in the order it will hurt:

| Flow | What it is | Builds on |
|---|---|---|
| **New since you last looked** | An inbox of takes kept since the last visit, to listen, rate or let be | Item `savedAt`, a "seen" record beside the items |
| **Cut a stretch** | Mark a stretch of a take and keep it as a new take that points at its parent; the original is never cut (Alex, 2026-12-20: yes) | The add-only rule; a `parent` field and a `span` |
| **Mark inside a take** | Named moments and stretches (call, answer, "this voicing", "lost the thread") laid on a marks lane | `markers` lanes, add-ons |
| **Sets and shelves** | Named collections (a workshop, "for Consort", "breath studies") that hold references, not copies | A `collection` item kind |
| **Versions and answers** | Links between takes: this take answers that one; these are three takes on one idea | A `relates` field on items |
| **Facets found for you** | Key, tempo, density, range, which lanes, how long, worked out once and kept as facets | Theory and timing packages |
| **Compare** | Two or three takes side by side or A/B at the playhead, as Consort compares versions | The Take Player's lanes and Hear |
| **Keep for learning** | A mark that says a take, a stretch or a member may teach the model (Phase 5) | A consent field |

Each curation act is itself a choice record: rating, cutting, linking and
shelving say what you valued, which is what the model learns from (Phase 6).

## Phase 5. Takes as training material: consent and privacy

The model plan's first phase, "collect exchanges", needs only takes. What it
needs from the take system:

- **Call and answer marked.** A self-dialogue (you play a call, then answer
  it yourself) is the most useful material and needs no model. The take needs
  to know which stretch is which. Alex chose three ways, used together
  (2026-12-20): a **footswitch** during play, **breath phrase ends** found
  by the piece, and **marks added afterwards** in the Take Player. Each
  becomes a `role` on a stretch of a lane, with where it came from
  (`footswitch`, `breath`, `marked`), so a mark made by hand can correct one
  found from breath, and a stretch marked two ways counts as surer.
- **Who played what.** `you: 1` already marks the musicker's own changes in
  Twirl; RND takes say which tracks were muted; group takes name members.
  Every writer should say whether a lane was played by the musicker, by a
  piece, or by a piece answering the musicker.
- **A consent field, per take and per member.** Proposed `learn` values:
  `mine` (may shape your own personal layers), `shared` (may help a model
  others use), `no`. **Every take starts at `no`, Alex's own included: only
  takes he marks teach the model** (Alex, 2026-12-20: "No, only marked
  takes"). Group takes carry one per member, since a workshop jam holds
  other people's playing. **Another musicker's playing stays out of training
  until that musicker says yes**, whatever Alex marks (Alex, 2026-12-20:
  "Yes, until they say yes"): in a shared zip, in a group take, anywhere. Their
  yes needs a place to live with the take (a `consent` record per member, who
  said yes and when) and a way to take it back. Marking is a curation act (Phase 4, "Keep for
  learning"), so it should be quick: a mark on one take, a stretch, or many
  takes at once in *Manage the library…*.
- **Withdrawal that works.** Every training example carries its take's id
  (and stretch); withdrawing a take, trashing it, or changing its `learn` to
  `no` rebuilds the personal layers without it, which takes minutes.
- **Where training runs.** The December 13 decision stands: on the Mac,
  under the local-only rule redefined as "no server that isn't yours". Your
  iCloud library is yours; a rented GPU is not, so takes would stay home and
  only teacher answers and generator material would go there.
- **What learned layers are.** A personal layer is made from private takes,
  so it is **private, like the takes themselves** (Alex, 2026-12-20: "Yes,
  private"): `localOnly`, travelling to your own iPad and Pi through the
  library like any item, and asked about before any share or export, as for
  a private take.
- **A record of what it learned from.** A plain page listing which takes,
  stretches and choices shaped each layer, so "why did it play that?" has an
  answer, worded as what you kept, never as a grade.

Gate: three hours of marked exchanges in the library, readable by a script
that turns them into call and answer pairs.

## Phase 6. What takes mean for the model

Once Phases 1 to 5 hold, the model plan's phases read straight off the
library:

1. **Self-dialogues and jams become exchanges**: call, answer, context
   (chords, the preceding phrase, the piece, the profile), and what you did
   about the answer.
2. **Continual learning from your choices.** Alex's interest is continual
   learning, not one big training run, because what he enjoys depends on the
   preceding phrase and the mood. In take terms: every Keep, rating, cut,
   link, hold, skip and return adds a small weighted example; a personal layer
   per profile is rebuilt on the Mac after a session (minutes), and the iPad
   and Pi pick it up from the library. Profiles keep moods apart, so a
   stepwise evening and a falling-fifths evening don't average out.
3. **The model's own answers are takes too.** When GloriArp or the model
   answers, that answer is kept with the exchange, so you can rate it later
   and so the next layer learns from what you kept of its proposals.
4. **Qurves and gestures as steering.** Every qurve goes into the library
   once it is created (Alex, 2026-12-20; built on the branch), so the shapes
   are there. A qurve as played inside a take would add how it landed beside
   what was meant; that part is not built or decided.
5. **Group takes as ensemble sense.** Who answers whom, who lays out, where
   the room is: the part piano-trained open models know least about.

What stays true: the model answers a take with a take, offline; audio is
context, never output; nothing generates on the audio thread; and no take
leaves your machines without your act.

## Retroactive takes everywhere, as Alex imagined

Pieces that could keep but don't yet: DrawnQurve (a take of qurves as
played, beside the shapes it already saves on the branch), the Workspace (a
take of every module at once, a natural group take), Flue and PitchFold,
MIDIcurator and ProgGenie (a take of what was auditioned), and RND
Companion's audio and video from Cymaforma's own app, if it exports anything
worth keeping (still an open question in GROUP_TAKES.md §9). The Take Player
becomes a core piece: its own standalone and plugins, library access,
curation written back, exports (lead sheet, MusicXML) and more views, among
them audioreactive ones.

## Decisions so far

Alex settled every question this plan asked, on 2026-12-20:

- each imported file is its own take, so a folder of loose files with no
  manifest is one take per file;
- a qurve goes into the library once it is created;
- only takes he marks count as training material;
- other musickers' takes stay out of training until they say yes;
- personal layers are private, like the takes;
- old takes on disk are listed for him to tick, never brought in on their own;
- take folders sync whole (the Mac, not the iPad, is short of space);
- call and answer are marked by footswitch, by breath phrase ends, and
  afterwards in the Take Player;
- a stretch cut from a take becomes a new take that points at its parent;
- the takes branch merges in every repo at once, after a try on the Mac.

New questions go here as the phases start.
