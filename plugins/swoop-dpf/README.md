# Swoop (plugin and app)

Swoop plays between pitches. Four ribbons follow a chord chart: guide tones (or every chord tone), a pentatonic set,
tensions, and the next chord's tones. Each printed target holds still, and between two targets a finger draws a
continuous curve; each ribbon's stability sets how wide the plateau around a target is. As a plugin it comes in two
versions: **Swoop**, an instrument, whose own sound goes into the host's mixer while its gestures go out as MPE for any
other instrument; and **Swoop MIDI**, a MIDI effect with no sound of its own, whose MPE goes to the instrument after it
(Logic's MIDI FX slot, Bitwig's note FX). Both follow the chords held on a track that feeds them. As an app it does
the same through the computer's audio device.
The guide to the piece is [docs/SWOOP.md](../../docs/SWOOP.md).

Alex made Swoop 0.2 as one HTML page (2026-12); this is 0.3, the same instrument built into the suite. Dedicated to
the public domain ([CC0 1.0](LICENSE)), like the rest of the MTILT Suite.

## What it does

- **The suite's chords and sets.** Pads come from the suite's chord dictionary (`@enkerli/theory`), not a copy of
  it; each ribbon is a pitch-class set in the suite's numbering (C = 1, Cmaj7 = 2193), edited on the suite's PCS
  ring (`packages/ui/components/pcs-ring.js`). The model is [`packages/swoop`](../../packages/swoop).
- **The suite's voices.** One sound for the ribbons and the pads (lighter on the CPU than the two of the first
  build), a synth lead to start (Menagerie's Hollow lead), any of Menagerie's engines (Clair's included), played by
  Menagerie's own core ([`core/SwoopCore.hpp`](core/SwoopCore.hpp) holds one `MenagerieCore`), sample for sample
  what the page plays in a browser. Swoop MIDI has none.
- **MPE out.** The line, and every finger alongside it (or every finger, in *A note per finger*), is a member channel (lower zone, ±48 semitones) with its own bend, brightness (CC74) and
  pressure, on the plugin's MIDI output; the pads too, if asked.
- **Another piece's next chord.** While the host's chords lead, the next one comes from the suite's SysEx frames on
  the MIDI input (a bar plan, a progression), Swoop's own chart, or the loop learned from the held chords.
- **The host's chords in.** Notes held on the plugin's MIDI input are heard as a chord (the suite's detector names
  it) and become the pad: *Follow the host's chords* is on from the start. They are neither played nor passed on.
- **One line**, as built: fingers on the ribbons share one voice (the latest leads); *A note per finger* plays every
  finger. **Ribbons alongside the line** (one or two, in *Ribbons…*) add notes that sound with the line, their own or
  following it by steps in their set. Both kept with the session.
- **Ribbons…** shows only the ribbons a musicker plays (one, to focus on it) in the order that suits their gestures
  (packages/swoop's layout), kept with the session.
- **The suite's frame.** The page sits in the plugin frame (`packages/ui/components/plugin-frame.js`): the chart and
  sounds in its head, *Input · Output · Clock* in its status row, confirmations in its foot, *Continue with…* to
  hand a take to Practice or Menagerie.
- **Keeps it.** The chart and its sets, the ribbons' stability and layout, the sound and its level are the plugin's state
  ("session"), so a project opens as it was saved.
- **Its part in group takes.** Give Swoop a *Group* (in *MPE out*, the name Cushion, Vane or Frankensax uses): when one
  of them keeps a take in that group, Swoop adds what it played in the same stretch, its MPE as it went out (the
  ribbons' glides and bends, brightness, pressure; the pads too when they go out), its own sound as a stem (Swoop MIDI
  has none) and its session, as `lanes/swoop.json` beside the take's files (LIBRARY_SPEC §8.5). It answers from a
  thread of the plugin's own, so its window needn't be open; it keeps the last two minutes.
- **The keyboard plays it too:** Tab to a ribbon, hold Space, arrows glide and bend; number keys pick pads.

## What it doesn't do yet

- **Nobody has played it yet**, in a host, the app, on an iPad or in a browser with sound. On Linux it is built and
  tested here (the core, plain and under ASan and TSan; the built CLAP in a minimal host; the Mac code path on a
  stub; the page, and the page in the plugin, in a DOM; Swoop's MPE through Menagerie's player); Windows, the Mac
  and the iPad are built by CI only.
- **Swoop MIDI on the iPad:** not built yet; there, Swoop's own AUv3 (`aumu`) sends its MPE out, which AUM can route.
  On the Mac, Swoop MIDI is CLAP, VST3 and an AU MIDI processor (`aumi`), with no app of its own (Swoop.app sends
  MPE out already).
- **Twelve equal steps** only, for the targets (the curve between them is free).

## Where things are

| | |
|---|---|
| `core/SwoopCore.hpp` | the sound, MPE out, the host's chords, the session, without DPF; `midiOnly` for Swoop MIDI |
| `core/SwoopTakes.hpp` | its memory of what it played and its answer to a group's keep call (shared parts: `../consort-dpf/core/KeepAnswer.hpp`) |
| `plugins/Swoop/` | the DPF plugin, its Linux and Windows UI and its WKWebView page (Mac and iPad) |
| `plugins/SwoopMIDI/` | Swoop MIDI: its DistrhoPluginInfo.h (`SWOOP_MIDI_ONLY`) and Makefile, Swoop's sources built again |
| `page/` | the shell's side: `main.mjs` (gives apps/swoop/page.mjs the shell), `shell.mjs` |
| `WebUI/index.html` | the page built into one file by `WebUI/build.mjs` (through apps/swoop/build.mjs), committed; CI checks it is current |
| `apple/` | Mac and iPad, through enkerli-dpf's glue and clap-wrapper, as Menagerie |

Identity, which never changes once a project has saved it:

| | Swoop | Swoop MIDI |
|---|---|---|
| CLAP id | `com.enkerli.swoop` | `com.enkerli.swoop-midi` |
| AU | `aumu` `Swop` `Enke` | `aumi` `Swpm` `Enke` |
| LV2 URI | `https://enkerli.com/plugins/Swoop` | `https://enkerli.com/plugins/SwoopMIDI` |
| bundle id | `com.enkerli.swoop` | `com.enkerli.swoop-midi` |
| files | `Swoop.clap`, `.vst3`, `.lv2`, `.component`, `Swoop.app` | `SwoopMIDI.clap`, `.vst3`, `.lv2`, `.component` |
| categories | instrument, synthesizer (`lv2:InstrumentPlugin`, `Instrument\|Synth`) | note effect (`lv2:MIDIPlugin`, `Fx\|Generator`) |

The icon is `packages/ui/icons/swoop.svg`, the light version of Alex's drawing (his choice, 2026-12-27); his dark one
is kept beside it as `swoop-dark.svg`. Both are made by `packages/ui/tools/make-icons.mjs`; `Resources/icon.png` (the
Mac app) and the iPad's full-bleed icons come from
`python3 packages/ui/tools/plugin-icons.py packages/ui/icons/swoop.svg plugins/swoop-dpf swoop`.

## Building

On Linux:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
make -C plugins/swoop-dpf          # bin/: Swoop and SwoopMIDI (JACK), .lv2, .clap, .vst3
make -C plugins/swoop-dpf test     # the core (plain, ASan, TSan) and both CLAPs in a minimal host
make -C plugins/swoop-dpf install  # into ~/.lv2, ~/.clap, ~/.vst3
```

On the Mac (Apple Silicon), from `~/Documents/Coding/mtilt-suite`:

```
plugins/swoop-dpf/apple/build.sh            # CLAP, VST3, AU of both into ~/Library/Audio/Plug-Ins; Swoop.app in build-mac/
IOS_TEAM=XXXXXXXXXX IPAD="your iPad's name" plugins/swoop-dpf/apple/build.sh --ios   # the iPad app with its AUv3
```

The page: `node plugins/swoop-dpf/WebUI/build.mjs` after changing `page/`, `apps/swoop` or `packages/swoop`. The
`swoop-dpf` workflow builds all four platforms on every push that touches them.
