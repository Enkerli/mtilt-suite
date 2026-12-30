# Menagerie (plugin and app)

Menagerie is the suite's many-engine synth: seventeen engines behind one voice, sounds chosen by what they're for,
morphs across engines and drift (breeding and making sounds from a recording are Fieldwork's sound lab). As a plugin
it is an instrument: choose a sound in its page, and it plays from the host's MIDI into the host's mixer, and
comes back with the host's project. As an app it does the same through the computer's own audio device. The
guide to the piece is [docs/MENAGERIE.md](../../docs/MENAGERIE.md).

## What it does

- **Plays every engine in C++** ([`packages/menagerie/cpp`](../../packages/menagerie/cpp), sample for sample the
  page's engines, checked by `packages/menagerie/cpp/native.test.js`): subtractive, FM, additive, wavetable,
  wavesequence, vector, phase distortion, wavefolding, formant, Karplus-Strong, modal, waveguide, PCM, granular,
  and the three it borrows, Clair, Fieldwork studies and WindCore (Vane's wind model), from their own headers. From the host's MIDI, the page's
  keys and computer keyboard, all on the audio clock.
- **Plays them expressively** (`packages/menagerie/cpp/MenageriePlayer.hpp`): MPE (a note per channel, the zones
  and bend ranges from MPE's own messages), breath from CC2/CC34, CC11 or channel pressure to loudness and tone,
  poly, mono and legato with glide, the sustain pedal, and a tuning: an MTS-ESP master's when one runs
  (`mts-esp/`), else the page's (built-in temperaments and equal steps, or a Scala file). Each preset comes with
  how it plays; the page's *How it plays* changes it. See docs/MENAGERIE.md, "Playing it live".
- **The page is the browser's** (apps/menagerie): the sound's main controls as knobs, morph A to B (a bridge
  across engines), drift, level, the sounds by what they're for, every setting one tab away.
- **Seven host parameters, in an order that never changes**: *Morph* (a loaded morph from A at 0 to B at 1; the
  mod wheel moves it too), *Macro 1* to *Macro 4* (the sound's main controls, the page's knobs), *Drift* (0 still,
  1 as far as the page's *How far* goes) and *Level* (−60 to +6 dB). Host moves change the sound on the audio
  thread, show on the page and are kept with the project; docs/MENAGERIE.md has the macros per engine.
- **Keeps it.** The preset (its recordings and study included) and the session (drift, a morph's plan and
  place, the play settings, the controller's, the tuning and the level) are the plugin's state, so a project opens
  with its sound, page closed or not. *Keep sound* keeps it in the suite library; *Export sound file…* goes
  through a save dialog.

## What it doesn't do yet

- **Nobody has opened it in a host, an app window or on an iPad yet.** On Linux it is built and tested here (the
  core, plain and under ASan and TSan; the built CLAP in a minimal host; the Mac code path on a stub; the page in a
  DOM); Windows, the Mac and the iPad are built by CI only.
- **The FM-1 and the Cardenza** need their own builds (their firmware and app toolchains); see docs/MENAGERIE.md.

## Where things are

| | |
|---|---|
| `core/MenagerieCore.hpp` | the messages (presets, morphs, drift, level, notes, files, the library), the host's parameters and the audio side, without DPF |
| `plugins/Menagerie/` | the DPF plugin, its Linux UI and its WKWebView page (Mac and iPad) |
| `page/` | the shell's side for the page: `main.mjs` (gives apps/menagerie/page.mjs the shell), `shell.mjs` |
| `WebUI/index.html` | the page and its worker built into one file by `WebUI/build.mjs`, committed; CI checks it is current |
| `apple/` | Mac and iPad, through enkerli-dpf's glue and clap-wrapper, as Fieldwork |

Identity, which never changes once a project has saved it: CLAP `com.enkerli.menagerie`, AU `aumu` `Mnag`
`Enke`, bundle id `com.enkerli.menagerie`. The icon is `packages/ui/icons/menagerie.svg` (made by
`packages/ui/tools/make-icons.mjs`; Alex picked *four tiles* of three drafts; the other two are in `packages/ui/tools/icon-drafts/`), rounded with clear corners in
`Resources/icon.png` (the Mac app, like Consort's) and full-bleed in the iPad's asset catalogue.

## Building

On Linux:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
make -C plugins/menagerie-dpf          # bin/: Menagerie (JACK), .lv2, .clap, .vst3
make -C plugins/menagerie-dpf test     # the core (plain, ASan, TSan) and the CLAP in a minimal host
make -C plugins/menagerie-dpf install  # into ~/.lv2, ~/.clap, ~/.vst3
```

On the Mac (Apple Silicon), from `~/Documents/Coding/mtilt-suite`:

```
plugins/menagerie-dpf/apple/build.sh            # CLAP, VST3, AU into ~/Library/Audio/Plug-Ins; Menagerie.app in build-mac/
IOS_TEAM=XXXXXXXXXX IPAD="your iPad's name" plugins/menagerie-dpf/apple/build.sh --ios   # the iPad app with its AUv3
```

The page: `node plugins/menagerie-dpf/WebUI/build.mjs` after changing `page/`, `apps/menagerie` or
`packages/menagerie`. The `menagerie-dpf` workflow builds all four platforms on every push that touches them.
