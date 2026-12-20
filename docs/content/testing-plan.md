# Testing plan: from passing tests to played and heard

*Written 2026-12-19 for the documentation review. The suite has many automated
checks and several manual protocols, and almost no record of anyone playing
what was built in December. This plan ties the checks that exist to the
[personas](https://github.com/Enkerli/mtilt-suite/blob/main/docs/personas.md), and lists the sessions that would turn "built" into
"played" or "heard" in [STATUS.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/STATUS.md). Judging how something sounds is
Alex's: a session here can record that someone listened, never that it
sounds right.*

## The layers, and what each one can tell you

| Layer | What it shows | What it cannot show | Where |
|---|---|---|---|
| **Unit tests** (vitest, the C++ kernel harnesses) | The logic does what its tests expect, on the vectors the suite shares | Anything about a real host, device or ear | `npm test`; each plugin repo's own checks |
| **CI builds** | Every piece compiles for Mac, iPad (simulator), Linux and, for the JUCE pieces, Windows; Mac packages are signed and notarized | That a host loads it, or that it plays | `.github/workflows` here and in each plugin repo |
| **Doc and status checks** | Links, counts and STATUS evidence match the code | Whether prose is true | `node tools/doc-audit.mjs`, `node tools/status-check.mjs` |
| **Browser protocol** | A control in one tab reaches another; audio is audible | Hosts, iPad, people | [BROWSER_TEST.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/BROWSER_TEST.md) |
| **Accessibility plan** | Keyboard, screen reader, contrast, motion, by hand | Whether a disabled musicker can make music with it | [A11Y_TEST_PLAN.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/A11Y_TEST_PLAN.md) (no manual pass recorded yet) |
| **Playtests** | What a person does in the first minutes, without help | Long-term use | [Twirl's playtest kit](https://github.com/Enkerli/mtilt-suite/blob/main/apps/twirl/PLAYTESTING.md); MIDIcurator's protocol in `apps/MIDIcurator/CONTRIBUTING-DESIGN.md` |
| **Device, host and ear sessions** | It runs where musickers are, and someone listened | (this is the top layer) | the sessions below |

## Sessions waiting, in order

Each session names the persona it stands in for, where it runs, the steps, and
what to write down. Write results in `docs/testing-results/YYYY-MM-DD-<session>.md`
(one file per session, steps then *expected* then *what happened*, the shape
[A11Y_TEST_PLAN.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/A11Y_TEST_PLAN.md) uses), then change the STATUS row it
settles.

### 1. Keep, then find it elsewhere (Mac)

*For the rig player and the tinkerer. Settles: the library rows in STATUS §2
and the release notes' "nobody has loaded the merged result".*

1. Install the newest Mac packages (`enkerli-juce/tools/pkg-install`).
2. In a host, play a minute into Vane; press **Keep**. Do the same in Twirl,
   Serpe and GloriArp.
3. Open the **Take Player** (plugin or app). Expected: four takes, each named
   by its piece, each with lanes.
4. Open MIDIcurator's **Suite library** panel. Expected: the takes as clips.
5. In the Take Player, rate, tag and trash one take. Expected: MIDIcurator
   hides the trashed one; the file the piece wrote is unchanged.
6. Write down: what showed up where, what didn't, anything surprising in the
   files under `~/Music/MTILT/Takes`.

### 2. The Take Player in a host

*For the rig player. Settles: the Take Player row ("not yet opened in a
host").*

1. Load the Take Player as an instrument in Logic or Bitwig, and on iPad in AUM.
2. Play a take with the host stopped, then with the host playing at another
   tempo. Expected: it follows the host's song position and tempo.
3. Send its MIDI to Vane. Expected: notes, breath, bends and pressure arrive.
4. Write down: whether anyone listened through the tempo stretch, and how it
   was (in Alex's words).

### 3. The iPad: apps that share one library

*For the rig player. Settles: the App Group rows.*

1. Install the iPad apps over the top of the earlier ones (deleting every
   suite app erases the shared library).
2. Keep a take in Vane's app, then open the Take Player's app. Expected: the
   take is there.
3. Load two suite AUv3s in AUM or Loopy Pro and keep from one. Expected: the
   other's library lists it.

### 4. Between a Mac and an iPad

*For the session keeper, who moves between a desk and a room. Settles: the
iCloud rows.*

1. With iCloud Drive on, keep something on the iPad; open a piece on the Mac.
   Expected: it arrives (library items only; take folders don't sync yet).
2. Keep on both while one is offline, then reconnect. Expected: both keep
   everything.

### 5. Listening (Alex)

*For the ear player. Settles every "not heard" row in STATUS §6.*

Consort's seven profiles, its modal harmony and the double tonic; Twirl's abc
tunes; Vane's factory presets; Cushion and its presets; Frankensax inside a
Consort section; adaptive tuning. Write down, per item: listened to (yes or
no), kept, changed or dropped, in Alex's words.

### 6. The uninstaller on a real Mac

*For anyone trying the suite and deciding against it. Settles: the
uninstaller rows.*

Run **Uninstall MTILT Suite** with and without the library. Expected: the
pieces, and the library if asked, are in the Trash; nothing else moved.
Then install one piece twice, once with *Install for all users* and once with
*Install for me only*, and choose *Clean Up Duplicates*. Expected: the app
names both copies, one password prompt, and only the older copy is in the
Trash.

### 7. First minutes, with people who didn't build it

*The personas' own question: does a piece open for them? The persona table
([personas.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/personas.md), "Each piece through the six") was rated from the
code, not from sessions; these correct it.*

| Persona | Piece | Session |
|---|---|---|
| Doodler | Twirl in a browser, on an iPad | [Twirl's playtest kit](https://github.com/Enkerli/mtilt-suite/blob/main/apps/twirl/PLAYTESTING.md) |
| Ear player | Consort's *Listen and choose* start | Bring a tune; pick versions; say what changed |
| Facilitator | Serpe | MTILT-S-001 and S-002, 20 to 45 minutes ([personas.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/personas.md)) |
| Session keeper | mvane yard on the FM-1 | A jam with the device passed around |
| Tinkerer | The Workspace | Wire a progression into GloriArp into Vane, with no help |
| Rig player | GloriArp's Tap to play with a pad controller | Steer a groove for five minutes without the screen |

### 8. An accessibility pass by hand

*For every persona, through the access axes in [personas.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/personas.md).*
VoiceOver on three pages (Twirl, Consort, the Take Player), keyboard only, then
the Display and play panel at its largest text. Follow
[A11Y_TEST_PLAN.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/A11Y_TEST_PLAN.md).

## What is not covered by any plan yet

- **Group play.** No piece except the FM-1 suits several people at once, and
  no session above tests it.
- **Linux and Windows hosts.** CI builds them; no session runs them.
- **French.** Twirl and MIDIcurator have French text; nobody has read it in
  use.
