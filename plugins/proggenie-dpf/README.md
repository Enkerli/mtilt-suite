# ProgGenie (plugin and app)

The suite's corpus-driven jazz progression generator ([apps/progression-studio](../../apps/progression-studio)) as a
**MIDI effect**: generate and curate progressions on its page while the host plays them, in time with the host
(the host's play button is the play button, tempo changes followed). Put it in front of an instrument (Logic: the
track's MIDI FX slot; Bitwig: a note FX before the instrument). It

- **plays the progression the page voiced** as a looping clip on the host's transport, and keeps it with the
  project, so a reopened project plays with the window closed;
- **passes the host's MIDI through**, and hands the page the notes played in (chord input, for chord-follow);
- **sends the progression's chords** with it, as the suite's SysEx (packages/protocol): each chord with the next one
  as the loop reaches it, and the progression when playback starts, so a Swoop after it follows the changes
  (docs/SWOOP.md; the page makes them, `src/suite-cues.js`, and `consort-dpf/core/SuiteCues.hpp` sends them);
- **keeps the page's state with the project** (key, engine, seed, the curation profile);
- **saves and opens files** through the system's dialogs, and saves progressions in the suite library.

As an app ("ProgGenie.app" on the Mac, the iPad's app) there is no host transport: the page shows its own
Play button and plays the progression itself, as the JUCE build's app did.

## From JUCE to DPF

Until 2026-12 Progression Studio was a JUCE plugin,
[Enkerli/progression-studio-plugin](https://github.com/Enkerli/progression-studio-plugin), on enkerli-juce. This is
the same plugin on DPF, the second of the suite's JUCE pieces to move after Flue (docs/STATUS.md), and it is built
from Consort's parts: Consort's DPF, its page class, its clip player (`consort-dpf/core/ClipScheduler.hpp`), its
JSON and its reading of JUCE sessions. What the JUCE processor and editor did is `core/ProgGenieCore.hpp`, message
for message, in plain C++. The page is the same app; its bridge (`apps/progression-studio/src/juceBridge.js`) now
speaks to either build, as Consort's does.

## Identity: the JUCE build's

| | |
|---|---|
| Name, bundles | **ProgGenie** (`ProgGenie.component`, `.vst3`, `.clap`, `.app`; on Linux and Windows staged as `ProgGenie.*`). Until 2026-12-28 the JUCE build's "Progression Studio": only the name changed, every id below stayed, so saved sessions open. enkerli-juce's installers take the old bundles away (a retired name), and `apple/build.sh` moves old ones in `~/Library/Audio/Plug-Ins` to the Trash. |
| AU, AUv3 | `aumi` `Prst` `Enke` (a MIDI processor) |
| CLAP id | `com.enkerli.progressionstudio` |
| VST3 class id | `ABCDEF019182FAEB456E6B6550727374`, JUCE's for `Enke`/`Prst` |
| Bundle id (iPad app, Mac bundles) | `com.enkerli.progressionstudio` |
| LV2 URI (Linux) | `https://enkerli.com/plugins/ProgressionStudio` |
| State | one key, `session`: `{"sessionFormat":2,"ui":…,"clip":…}`, the JUCE build's own JSON |

So a project saved with the JUCE build opens with this one, and installing it replaces the JUCE one. As for
Consort and Flue:

- **AU (Mac):** the state stays under JUCE's key, `jucePluginState`, read and written there.
- **AUv3 (iPad):** a project with only JUCE's `jucePluginState` is read from that (`apple/ProgGenieJuceAUv3.mm`).
- **VST3 (Mac):** JUCE's class id, so hosts find it; JUCE's private data after the state is dropped.
- **CLAP:** the same id; JUCE's state is the JSON alone.
- **Older sessions** (before the JUCE build kept the clip: the page's state alone) load too; they stay silent until
  the page sends a progression, as they did.

On Linux and Windows `make` writes `ProgressionStudio.*` (DPF's NAME, kept as an internal name); `stage.sh` copies
them as `ProgGenie.*` for the installers (CI does this). The Mac build is named ProgGenie already.

Not covered, as for Consort and Flue: on **Linux**, DPF's own LV2 and VST3 don't read a JUCE state, and its VST3
class id is DPF's. Two things the JUCE build did that this one doesn't:

- it told the host when the page's state or the clip changed, so the host marked the project as changed. DPF has
  no call for that; saving still saves what the page shows.
- its page kept some things in the webview's own storage: its Library of saved progressions, curation choices not
  yet kept, and the MIDI output picked. The webview here is a new one, so those start empty; progressions saved to
  the suite library are there as before.

## What nobody has done yet

- **Played it.** Built and tested on Linux here (the core under ASan and TSan, the built CLAP in a minimal host
  with a session that plays on the host's transport, the Mac code path on a stub with JUCE sessions); Windows, the
  Mac and the iPad are built by CI only. Nobody has opened it in a host or opened the app.

## Where things are

| | |
|---|---|
| `core/ProgGenieCore.hpp` | the plugin without DPF: the session, the clip, the notes in, the page's messages |
| `plugins/ProgressionStudio/` | the DPF plugin, its Linux and Windows UI, its WKWebView page (Mac and iPad) |
| `WebUI/index.html` | the page built into one file by `WebUI/build.mjs`, committed (its badge shows when) |
| `apple/` | Mac and iPad, through enkerli-dpf's glue and clap-wrapper, as Consort |
| `tests/` | the core's tests; the CLAP in a minimal host; the Mac glue |
| `stage.sh` | Linux and Windows builds under the JUCE build's names |

The icon is `packages/ui/icons/proggenie.svg`: rounded with clear corners in `Resources/icon.png` (the Mac app, the
JUCE build's `Assets/icon_1024.png`) and full-bleed in the iPad's asset catalogue.

## Licence

CC0-1.0, as the JUCE build (its transition statistics are counts of chord changes from Impro-Visor's
imaginary-book corpus, which is GPL, attributed in the app). Consort's parts it builds on are the suite's.

## Building

On Linux:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
make -C plugins/proggenie-dpf              # bin/: ProgressionStudio (JACK), .lv2, .clap, .vst3
make -C plugins/proggenie-dpf test         # the core (plain, ASan, TSan), the CLAP in a host
make -C plugins/proggenie-dpf/tests glue   # the Mac code path, built on Linux
make -C plugins/proggenie-dpf install      # into ~/.lv2, ~/.clap, ~/.vst3
```

On the Mac (Apple Silicon), from `/Users/alex/Documents/Coding/mtilt-suite`:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
plugins/proggenie-dpf/apple/build.sh
```

That installs `ProgGenie.clap`, `.vst3` and `.component` in `~/Library/Audio/Plug-Ins` and builds
"ProgGenie.app" in `plugins/proggenie-dpf/build-mac/`. For the iPad,
`IOS_TEAM=XXXXXXXXXX IPAD="My iPad" plugins/proggenie-dpf/apple/build.sh --ios`.
After changing the app's page: `node plugins/proggenie-dpf/WebUI/build.mjs`.
