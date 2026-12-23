# Where each piece runs

*Written 2026-12-19 for the documentation review. One table for the question
"can I use this on my computer, my iPad, in my DAW, in a browser?" It was read
from the build files, not from older docs, and says where it came from at the
end. "Built" here means CI or a build script produces it. It does not mean
someone has played it in that place: [STATUS.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/STATUS.md) and
[RELEASE_NOTES_2026-12-19.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/RELEASE_NOTES_2026-12-19.md) say what has been
tried.*

## The short version

- **In a browser**, most pieces open from the site with nothing to install.
  The ones that talk to MIDI gear need Chrome or Edge. Twirl is the one that
  works well in a browser on iPad.
- **On a Mac**, every plugin comes as AU, VST3 and CLAP, with a standalone app
  beside it, from one installer per piece or from `MTILT Suite.pkg`. Mac builds
  are for Apple Silicon only.
- **On an iPad**, every plugin is an AUv3 inside a small app. They are built on
  Alex's Mac or in the cloud; there is no TestFlight or App Store version yet.
- **On Linux**, plugins come as LV2, VST3 and CLAP, as a .deb or a tarball.
- **On Windows**, the JUCE plugins come as VST3 and CLAP with a setup.exe. The
  four DPF plugins (Consort, GloriArp, Take Player, Twirl) have no Windows
  build yet.
- **In the Workspace**, many pieces are also *modules*: small panels on one
  page that pass notes, chords and patterns to one another.
- **On the command line**, `msuite` runs the engines with no window at all
  (see [HEADLESS.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/HEADLESS.md)), and `mtilt-library` looks after the shared
  library.

## The matrix

✓ means it exists and is built by CI or a build script. A dash means it does
not exist. *Notes* says anything unusual.

| Piece | Web page | Mac | iPad | Linux | Windows | Workspace module | Command line | Notes |
|---|---|---|---|---|---|---|---|---|
| **Vane** (synth) | ✓ `apps/vane` | ✓ | ✓ | ✓ | ✓ | Vane Synth | `msuite render` (Vane's real sound, as a WAV) | Vane FX, its effect version, is Mac only in CI. Frankensax is a Vane build of its own |
| **Flue** / **Breath Router** | ✓ `apps/breath-router` (Chrome, Edge) | ✓ | ✓ | ✓ | ✓ | – | – | The page and the plugin share one panel |
| **Cushion** (room reverb) | – | ✓ AU, VST3 | AUv3, built unsigned | VST3, LV2 from source; not in the CI downloads | VST3 from source; not in the CI downloads | – | – | Built from the Vane repository |
| **mvane yard** (FM-1 firmware) | its own page (takes to MIDI) | – | – | – | – | – | – | Runs on the M-VAVE FM-1 |
| **Manifold** | – | – | – | – | – | – | – | A database of what controllers send; read in its repository |
| **Twirl** | ✓ `apps/twirl` (also on iPad) | ✓ | ✓ | ✓ | – | – | – | DPF |
| **DrawnQurve** | ✓ `apps/drawnqurve` | ✓ | ✓ | ✓ | ✓ | – | – | No headless path yet |
| **Take Player** | ✓ `excerpts/lab.html` | ✓ | ✓ | ✓ | – | – | `mtilt-library` for the library around it; `tools/player-kit` makes excerpt pages | DPF. An instrument (`aumu`), so its sound reaches the host |
| **Fieldwork** (sound studies, open and private models) | ✓ `apps/fieldwork` (Chrome, Edge, Brave for probes) | ✓ | ✓ | ✓ | ✓ (CI only) | – | `fieldwork` (`packages/fieldwork/src/cli.js`): gather, study, learn, play, export | DPF. An instrument (`aumu`): the study it learned plays into the host. Branch `fieldwork/first-gather` |
| **Excerpts** | ✓ `excerpts/` | – | – | – | – | – | `tools/player-kit` | Pages, one per excerpt |
| **Serpe** (rhythm) | ✓ `apps/serpe` | ✓ | ✓ | ✓ | ✓ | Pattern (UPI), Pattern Transforms, Pattern Player, Rhythm Analysis | `msuite upi`, `msuite pattern` | |
| **GloriArp** (grooves) | – (the plugin's page) | ✓ | ✓ | ✓ | – | GloriArp | `msuite accompany`, `msuite style`, `msuite drums` | DPF |
| **ProgGenie** (Progression Studio) | ✓ `apps/proggenie` | ✓ | ✓ | ✓ | ✓ | Progression | `msuite generate`, `msuite smf` | |
| **Consort** (arranging) | ✓ `apps/arranger` | ✓ | ✓ | ✓ | – | – | `msuite arrange`, `melody`, `counter`, `chords` | DPF |
| **MIDIcurator** | ✓ `apps/midicurator` | ✓ | ✓ | ✓ | ✓ | – | – (its analysis runs in node, with no command) | |
| **PitchFold** | ✓ `apps/pitchfold` | ✓ | ✓ | ✓ | ✓ | PCS Pads, Voice Split, Mono Merge | – | |
| **Suite Workspace** | ✓ `apps/workspace` | ✓ | ✓ | ✓ | ✓ | (it is the Workspace) | `msuite bridge`, `send`, `recv`, `bind`, `describe` | |
| **RND Companion** | – (a Workspace module) | ✓ | ✓ | ✓ | ✓ | RND Companion | `msuite rnd` | Talks to a Cymaforma RND synth |
| **PickPCS** | ✓ `apps/pickpcs` | – | – | – | – | – | – | Web only |
| **Chord Dictionary** | ✓ `apps/chord-dictionary` | – | – | – | – | Chord Namer does a similar job | `msuite chord` names a chord | Web only |
| **Exquisite Fingerings** | ✓ `apps/exquisite` | – | – | – | – | – | – | Web only |
| **Style Gallery** | ✓ `apps/style-gallery` | – | – | – | – | – | – | The design system, live |
| **MelGen** | – | parked | parked | – | – | – | – | The Swift AUv3 line, parked and archived 2026-12-13 ([SWIFT_LINE.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/SWIFT_LINE.md)) |

### Formats, by kind of plugin

| | Mac | iPad | Linux | Windows |
|---|---|---|---|---|
| **JUCE pieces** (Vane, Flue, DrawnQurve, Serpe, ProgGenie, MIDIcurator, PitchFold, Workspace, RND Companion) | AU, VST3, CLAP, app | AUv3 in an app | LV2, VST3, CLAP, app | VST3, CLAP, app |
| **DPF pieces** (Consort, GloriArp, Take Player, Twirl) | AU, VST3, CLAP, app | AUv3 in an app | LV2, VST3, CLAP, JACK app | not built yet |

## The shared library, by platform

Every plugin and app that keeps things uses one library folder: on a Mac or a
Linux or Windows computer it is one folder for all the plugins, and on an
iPad it is shared by every suite app through the suite's App Group. The plain
guide is [LIBRARY_GUIDE.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/LIBRARY_GUIDE.md); the specification is
[LIBRARY_SPEC.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/LIBRARY_SPEC.md).

| | Mac | iPad | Linux | Windows | Browser |
|---|---|---|---|---|---|
| Library folder | ✓ | ✓ (App Group) | ✓ | ✓ | the browser's own storage, per page |
| Move it to another drive | ✓ | – | ✓ | ✓ | – |
| Mirror through iCloud Drive | ✓ | ✓ | – | – | – |
| Installer sets it up, uninstaller removes it | ✓ | – | not yet | not yet | – |

## Gaps this table shows

- **Windows for the DPF pieces.** Consort, GloriArp, the Take Player and Twirl
  have no Windows build in CI.
- **Cushion and Vane FX** are not in the Linux or Windows CI downloads.
- **GloriArp, RND Companion and Consort have no web page of their own** on the
  site. GloriArp and RND Companion live in the Workspace as modules; Consort's
  page is the Arranger.
- **No Workspace module for Consort, Twirl, DrawnQurve or the Take Player.**
- **No command for DrawnQurve, PitchFold or MIDIcurator.** Their engines run in
  node, so a command would be small once wanted ([HEADLESS.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/HEADLESS.md)).
- **iPad apps reach an iPad only from a Mac** (Alex's, or a cloud build once
  TestFlight is set up).

## How this was checked

Read on 2026-12-19 from: the CI table in `enkerli-juce/tools/ci-builds` (which
piece has a Mac, Linux and Windows download), `enkerli-juce/cmake/EnkerliPlugin.cmake`
(the formats per operating system), Vane's and DrawnQurve's own
`CMakeLists.txt`, Cushion's `Plugin.cmake`, `scripts/sync-apps.mjs` (the web
pages), `apps/workspace/modules.js` through [INVENTORY.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/INVENTORY.md) (the
modules), and `packages/cli/src/cli.ts` (the commands). When one of those
changes, this page should change with it; nothing checks it automatically yet.
