# Fieldwork (plugin and app)

Fieldwork listens to a sound and learns a playable study of it: its harmonics and noise, its envelope, its
articulations (attack, slur, release, swell, vibrato), and a small network for the colour between the notes it
heard. As a plugin it is an instrument: bring a sound in its page, and the study plays from the host's MIDI
into the host's mixer, and comes back with the host's project. As an app it does the same through the
computer's own audio device. The guide to the piece is [docs/FIELDWORK.md](../../docs/FIELDWORK.md).

## What it does

- **Learns from a sound you bring.** *Choose a sound…* (WAV, AIFF, FLAC, MP3, M4A, OGG, CAF) opens it through
  the shell's dialog; each sound joins those already brought, and the study is learned again. *Start over*
  (pressed twice) clears them. With no session it opens on the sample study, a solo violin from VSCO 2 CE
  (CC0), slurred. A note name and dynamic in a file name (`Flute_C4_ff.wav`) are read as the note and loudness.
- **Shows and says what it heard**, as the browser page does: harmonics and noise bars, the sound design
  lessons, the listening check, and *Between the notes it heard*, where the shape model's colour sits beside
  the study's blend for any note, velocity and moment.
- **Plays the study in C++** ([`packages/fieldwork/cpp/FieldworkVoice.hpp`](../../packages/fieldwork/cpp/FieldworkVoice.hpp),
  sample for sample the page's voice.js): from the host's MIDI (CC2 or CC11 swells it, CC1 adds vibrato,
  CC74 brightness, CC68 slurs, bend ±2), from the computer keyboard in the page, and the articulation demo,
  all on the audio clock. The six controls and the two switches (slur, shape model) are the page's.
- **Keeps it.** The study and its settings are the plugin's state, so a project opens with its sound, page
  closed or not. *Keep the study in the suite library* keeps the study as a `patch` item of format `fieldwork-study`
  (LIBRARY_SPEC §4), private (`localOnly`) unless every sound it came from is public domain or CC0. *Export the
  study…* and *Export catalogue entries* go through a save dialog.

## What it doesn't do yet

- **Probing a synth** is the browser page's (it needs WebMIDI and an audio input). A probe recording saved
  there can be brought here as a sound.
- **No host parameters.** The controls are the page's and MIDI's; a host can't automate them as parameters yet.
- **Nobody has opened it in a host, an app window or on an iPad yet.** On Linux it is built and tested here
  (the core, plain and under ASan and TSan; the built CLAP in a minimal host, with a study playing from its
  MIDI; the Mac code path on a stub); Windows, the Mac and the iPad are built by CI only.

## Where things are

| | |
|---|---|
| `core/FieldworkCore.hpp` | the messages (study, notes, settings, files, the library) and the audio side, without DPF |
| `plugins/Fieldwork/` | the DPF plugin, its Linux UI and its WKWebView page (Mac and iPad) |
| `page/` | the shell's side for the page: `main.mjs` (gives apps/fieldwork/page.mjs the shell), `shell.mjs` |
| `WebUI/index.html` | the page built into one file by `WebUI/build.mjs`, committed; CI checks it is current |
| `apple/` | Mac and iPad, through enkerli-dpf's glue and clap-wrapper, as the Take Player |

Identity, which never changes once a project has saved it: CLAP `com.enkerli.fieldwork`, AU `aumu` `Fldw`
`Enke`, bundle id `com.enkerli.fieldwork`. The icon is `packages/ui/icons/fieldwork.svg` (made by
`packages/ui/tools/make-icons.mjs`), rounded with clear corners in `Resources/icon.png` (the Mac app, like Consort's) and full-bleed in the iPad's asset catalogue.

## Building

On Linux:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
make -C plugins/fieldwork-dpf          # bin/: Fieldwork (JACK), .lv2, .clap, .vst3
make -C plugins/fieldwork-dpf test     # the core (plain, ASan, TSan) and the CLAP in a minimal host
make -C plugins/fieldwork-dpf install  # into ~/.lv2, ~/.clap, ~/.vst3
```

On the Mac (Apple Silicon), from `~/Documents/Coding/mtilt-suite`:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
plugins/fieldwork-dpf/apple/build.sh
```

That installs `Fieldwork.clap`, `.vst3` and `.component` in `~/Library/Audio/Plug-Ins` and builds
`Fieldwork.app` in `plugins/fieldwork-dpf/build-mac/`. For the iPad,
`IOS_TEAM=XXXXXXXXXX IPAD="My iPad" plugins/fieldwork-dpf/apple/build.sh --ios`.
After changing apps/fieldwork or packages/fieldwork: `node plugins/fieldwork-dpf/WebUI/build.mjs`.
