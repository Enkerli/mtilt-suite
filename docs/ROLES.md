# Roles as data (design, 2026-12-06)

A **role** says what one part does with the harmony and the lead: when it sounds (rhythm), how long each
note lasts (duration), and which pitches it takes (pitch). Today's roles (#104: held, pulse, root and fifth,
steady) are code in `packages/arrange/src/roles.ts`. Here each becomes **data**, a JSON object checked
against a schema. New roles (walking, funky, tamdilam, Éthiopiques horns) are then new data rather than new
code, wherever the primitives below suffice.

This is the first piece of the brief's Phase B (`docs/CONSORT_NEXT_BRIEF.md` §5): a role is that brief's
"texture" for one voice, with its own rhythm. The recipes, rules and validator come next and reuse the same
schema conventions (the musical goals they serve are in `docs/ARRANGING_SPEC.md`):
- versioned;
- unknown fields rejected, with the field's path;
- known but unimplemented features reported, never ignored.

## Shape

```jsonc
{
  "schemaVersion": 1,
  "id": "barbershop-pulse",
  "name": "Barbershop bass pulse",
  "about": "The swung dm-dm under a held lead note; root and fifth take turns.",
  "source": "Barbershop practice; Alex's own singing",   // where it comes from (named, never appropriated)
  "rhythm":   { "kind": "answer", "swing": 0.667, "push": true },
  "duration": { "kind": "gate", "fraction": 0.75 },
  "pitch":    { "kind": "degrees", "cycle": ["R", "5"], "from": "voiced", "register": "comfortable" }
}
```

### rhythm: when it sounds

| kind | meaning | parameters |
|---|---|---|
| `voiced` | as the voicing gives it, with every melody note (today's default) | |
| `changes` | only where its pitch or the chord changes | |
| `beats` | every beat (or every `every` beats) | `every`, `swing` |
| `answer` | the downbeat and each change; it fills the beats where the lead holds | `swing`, `push` |
| `pattern` | a UPI pattern (`@enkerli/upi`'s `parseUPI`), cycling | `upi`, `cycleBeats`, `phase`, `reset: bar \| section \| none` |
| `lead` | the lead's own onsets (homorhythm) | |

### duration: how long each note lasts

`gate` (a fraction of the time to the next onset), `steps` (a fixed length), `untilNext`, `untilChord`
(held to the chord change), `hold` (one note for each run of a pitch). A rest is not a hold.

### pitch: which pitches it takes

| kind | meaning | parameters |
|---|---|---|
| `voiced` | the pitch the voicing chose (today's pulse) | |
| `degrees` | chord degrees taking turns at each onset, nearest to the last note in the part's register | `cycle: ["R","5"]`, `from: voiced \| root` |
| `walk` | chord tones on strong beats, and an approach into the next chord's root on the last beat before it changes | `approach: chromatic \| scale \| dominant`, `tones: ["R","3","5"]` |
| `parallel` | a fixed interval from the lead, in the key's scale or chromatic | `interval: -3` (a third below), `scale: diatonic \| chromatic` |
| `pcs` | any pitch of a pitch-class set (Suite LSB mask: Ionian 2741, Lydian 2773), nearest to the last note | `mask`, `relative: true` (to the chord root) |

`register`: `comfortable` (default) or `range`, taken from the part.

## Today's roles as data

| role | rhythm | duration | pitch |
|---|---|---|---|
| held | `changes` | `hold` | `voiced` |
| pulse | `answer` | `gate 0.75` | `voiced` |
| root and fifth | `answer` | `gate 0.75` | `degrees [R, 5]` |
| steady | `beats` | `gate 0.75` | `voiced` |

These four must give the same notes as today's code (golden tests), before anything else changes.

## First new roles (each judged by ear)

- **Walking bass:** `beats` + `untilNext` + `walk (chromatic)`. Compare with GloriArp's bass adapter.
- **Funky bass:** `pattern` (UPI `10010110` over two beats) + `gate 0.5` + `degrees [R, R, ♭7, 8]`.
- **Comping on two degrees:** `pattern` (offbeats) + `gate 0.4` + `degrees [3, 7]`, the guide tones.
- **Tamdilam:** `lead` + `untilNext` + `parallel (-3, diatonic)`: parallel thirds under the lead, little motion.
  Swung vocables and podorythmie are performance, not pitch: later.
- **Éthiopiques horn line:** `lead` + `untilNext` + `parallel (-12)` with `pcs` set to the tizita mode as the
  allowed set, unison or octave horns.

## Built (2026-12-06, `consort/roles-as-data`)

- All ten roles (twelve since the turlutte roles) are data in `packages/arrange/src/roles/library.ts`. The golden tests (`golden.test.ts`, 32 cases) hold
  held, pulse, root and fifth, and steady to the notes of the old code. Those tests cover 4/4 and 3/4, barbershop and
  SATB, and default and straight swing.
- UPI patterns are written as UPI reads them: `10010110`, `E(3,8)`. Strings like `x..x.xx.` are rejected with the
  field's path.
- A "7" over a triad reads as a jazz player would: major seventh over a major triad, minor over a minor one.
- The walk keeps to the part's comfortable register: each tone is the octave nearest the last note, pulled toward the
  middle of the register.
- `parallel` with `scale: diatonic` counts `interval` as a degree number (-3 a third below), in the page's key (or
  the mode chosen for the roles; see below).
  Éthiopiques uses a chromatic octave for now: the tizita set as an allowed set is not built yet.
- Not yet built: `pattern` with `reset: section`, and `degrees` `from: root`. Roles open and
  save as files in Consort (below).

## Turlutte roles and mode scales (2026-12-06, `consort/mode-roles`)

Two roles from Québécois and Acadian turlutte, both data:

- **Tamdilam thirds above** (`tamdilam-above`): `lead` + `untilNext` + `parallel (3, diatonic)`. It is the upper
  voice of parallel thirds, as in Les Charbonniers de l'Enfer's *La comète*, which is mostly in parallel major thirds.
  With `tamdilam` on another part, the lead sits between a third above and a third below.
- **Unison** (`unison`): `lead` + `untilNext` + `parallel (0, chromatic)`. It sings the lead's notes. Each note is folded
  into the part's register, so a bass sings them an octave or two below. Examples are the unison over chords in the
  Sirens' *Turlutte acadienne montréalaise*, and *La comète*'s breaks: harmony and bass stop, the voices sing in unison,
  and feet fill the rests.

Diatonic roles (`parallel` with `scale: diatonic`, the walk's `scale` approach) move in a scale given by `key.mode`. It
is `major`, `minor`, or a church mode on the tonic: `ionian`, `dorian`, `phrygian`, `lydian`, `mixolydian`,
`aeolian` or `locrian` (`ROLE_MODES`, `modeScale`).
- A modal tune's chords are often read in major or minor, but its harmony voices should keep to its mode.
- *Turlutte des 33 voleurs* is A mixolydian. A third above its E is G, where A major would give G#.
- The page has a **Scale** menu in the Roles row: "the key's" (the chords' major or minor), or a mode on the key's
  tonic. It is saved with the settings as `roleScale`.

Still to come from the same study (the turlutte sketches, judged by ear first):
- the break as a section device (roles per section, which needs `reset: section`);
- a swing amount per style: turlutte lilts at about 0.57 of the beat, not 2/3;
- turlutte syllables as lyric events;
- a mouthreel role for an independent voice.

## Roles as files in Consort (2026-12-24, `consort/role-files`)

In Consort, **Section → More → Roles as files**:

- **Open a role…** reads a role file (`.json`) and offers it to every part, under **Your roles**. The page's own
  **Open…** takes one too. A mistake is said with its field, and nothing is opened.
- **Save as a file** saves any role, shipped or yours: a shipped role is a good one to start from.
- **Take it away** removes one of yours. Parts that played it go back to being voiced with the melody; Undo brings it back.

Opening a file with the `id` of one of your roles replaces it, so you can edit, open and listen again. A file with a
shipped role's `id` gets `-mine` added, so the shipped role stays what it is. A session holds up to 24.

The session keeps your roles whole (`ownRoles` in the settings), so it plays the same on another device. A profile
carries the ones its parts use. An older Consort ignores them and voices those parts with the melody.

**Write a role** (`apps/write-a-role`) is a short lesson in the browser: a fixed tune whose bass plays the role you type,
with a reason for every note, played by Consort's own engine. **Use it in Consort** passes the role in the address
(`apps/arranger/#role=…`, the part after `#` is never sent to the server).

## Roles as code (2026-12-27, `roles/as-code`)

A role can also be read as code, in four places where musickers already make music: **Sonic Pi**, **Pd or
plugdata**, an **MNodes** Script and **Noemi**'s LiveCode. Change one number there and hear what moves.

- **The rule, over one chord**, for a role that stands on its own: a rhythm of its own (`pattern` or `beats`), a
  duration from the gaps (`gate`, `beats`, `untilNext`) and chord degrees. The code computes the notes as it plays,
  from the role's own fields. Tests hold it to Consort's first bar: same onsets, lengths and pitch classes.
- **The notes it played**, for any role: what Consort's engine played for a tune, as data, with the role written
  above. Roles that listen to the melody (`lead`, `answer`), the voicing, the next chord (`walk`) or the melody's
  notes (`parallel`) come only this way, and the code says why.

Consort also places each note in its register and follows the chords; the rule keeps every note on one root, over
one chord, so it stays short enough to read.

**Write a role** has a **Take it to code** section (copy, or save as `.rb`, `.pd`, `.js` or `.txt`). In Consort,
**Section → More → Roles as files → Take it to code** opens the lesson with that role (not in the plugins, which
have no lesson page). The generator is `packages/arrange/src/roles/code.ts` (`roleAsCode`, `ruleOf`), adapted from
the CC0 study "One change in a Consort role". The Pd patches use only Pd vanilla objects; none of the four outputs
has been run in its host yet.

## Where it lives

- `packages/arrange/src/roles/`:
  - `schema.ts`: types and validation, with errors that give the field's path;
  - `realize.ts`: rhythm, then duration, then pitch;
  - `library.ts`: the shipped roles (plain objects, so a file can hold one just as well).
- The page lists the library's roles per part, as today. A role can also be opened and saved as a file
  (`apps/arranger/src/roles.js`; the start of recipes as artifacts).
- The validator of Phase B will measure a role's output (onset Jaccard with the lead, leaps, density). Those
  are the same numbers the sliders (voice movement, rhythmic independence, texture density) will steer.

### Feels on roles

A role may name a feel (`"feel": "turlutte"`, from `FEELS` in `packages/arrange/src/perform.ts`).
The page applies the feel when the role is picked: swing, lilt, tempo drift and timing, all of which can still be changed afterwards.
The three turlutte roles (`tamdilam`, `tamdilam-above`, `unison`) bring the turlutte feel: the singers' lilt and swing. See docs/CONSORT_EXPRESSION.md, "Feels".
