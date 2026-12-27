# Swoop (plugin and app)

Swoop plays between pitches. Four ribbons follow a chord chart: guide tones (or every chord tone), a pentatonic set,
tensions, and the next chord's tones. Each printed target holds still, and between two targets a finger draws a
continuous curve; each ribbon's stability sets how wide the plateau around a target is. As a plugin it is an
instrument: its own sounds go into the host's mixer, its gestures go out as MPE for any other instrument, and it can
follow the chords held on a track that feeds it. As an app it does the same through the computer's audio device.
The guide to the piece is [docs/SWOOP.md](../../docs/SWOOP.md).

Alex made Swoop 0.2 as one HTML page (2026-12); this is 0.3, the same instrument built into the suite. Dedicated to
the public domain ([CC0 1.0](LICENSE)), like the rest of the MTILT Suite.

## What it does

- **The suite's chords and sets.** Pads come from the suite's chord dictionary (`@enkerli/theory`), not a copy of
  it; each ribbon is a pitch-class set in the suite's numbering (C = 1, Cmaj7 = 2193), edited on the suite's PCS
  ring (`packages/ui/components/pcs-ring.js`). The model is [`packages/swoop`](../../packages/swoop).
- **The suite's voices.** Two sounds, one for the ribbons and one for the pads, each any of Menagerie's engines
  (Clair's included), played by Menagerie's own core ([`core/SwoopCore.hpp`](core/SwoopCore.hpp) holds two
  `MenagerieCore`s), sample for sample what the page plays in a browser.
- **MPE out.** Every finger is a member channel (lower zone, ±48 semitones) with its own bend, brightness (CC74) and
  pressure, on the plugin's MIDI output; the pads too, if asked.
- **The host's chords in.** Notes held on the plugin's MIDI input are heard as a chord (the suite's detector names
  it) and, with *Follow the host's chords*, lead the ribbons. They are not played.
- **The suite's frame.** The page sits in the plugin frame (`packages/ui/components/plugin-frame.js`): the chart and
  sounds in its head, *Input · Output · Clock* in its status row, confirmations in its foot, *Continue with…* to
  hand a take to Practice or Menagerie.
- **Keeps it.** The chart and its sets, the ribbons' stability, the sounds and levels are the plugin's state
  ("session"), so a project opens as it was saved.
- **The keyboard plays it too:** Tab to a ribbon, hold Space, arrows glide and bend; number keys pick pads.

## What it doesn't do yet

- **Nobody has played it yet**, in a host, the app, on an iPad or in a browser with sound. On Linux it is built and
  tested here (the core, plain and under ASan and TSan; the built CLAP in a minimal host; the Mac code path on a
  stub; the page, and the page in the plugin, in a DOM; Swoop's MPE through Menagerie's player); Windows, the Mac
  and the iPad are built by CI only.
- **AU and MIDI out:** the Audio Unit is an instrument (`aumu`); Logic doesn't route an instrument's MIDI output, so
  MPE out to another instrument works in CLAP and VST3 hosts (Bitwig, Reaper) and in the app.
- **Twelve equal steps** only, for the targets (the curve between them is free).

## Where things are

| | |
|---|---|
| `core/SwoopCore.hpp` | the two sounds, MPE out, the host's chords, the session, without DPF |
| `plugins/Swoop/` | the DPF plugin, its Linux and Windows UI and its WKWebView page (Mac and iPad) |
| `page/` | the shell's side: `main.mjs` (gives apps/swoop/page.mjs the shell), `shell.mjs` |
| `WebUI/index.html` | the page built into one file by `WebUI/build.mjs` (through apps/swoop/build.mjs), committed; CI checks it is current |
| `apple/` | Mac and iPad, through enkerli-dpf's glue and clap-wrapper, as Menagerie |

Identity, which never changes once a project has saved it: CLAP `com.enkerli.swoop`, AU `aumu` `Swop` `Enke`, bundle
id `com.enkerli.swoop`. The icon is `packages/ui/icons/swoop.svg` (Alex's drawing, dark; `swoop-light.svg` is the
light version), both made by `packages/ui/tools/make-icons.mjs`; `Resources/icon.png` (the Mac app) and the iPad's
full-bleed icons come from `python3 packages/ui/tools/plugin-icons.py packages/ui/icons/swoop.svg plugins/swoop-dpf swoop`.

## Building

On Linux:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
make -C plugins/swoop-dpf          # bin/: Swoop (JACK), .lv2, .clap, .vst3
make -C plugins/swoop-dpf test     # the core (plain, ASan, TSan) and the CLAP in a minimal host
make -C plugins/swoop-dpf install  # into ~/.lv2, ~/.clap, ~/.vst3
```

On the Mac (Apple Silicon), from `~/Documents/Coding/mtilt-suite`:

```
plugins/swoop-dpf/apple/build.sh            # CLAP, VST3, AU into ~/Library/Audio/Plug-Ins; Swoop.app in build-mac/
IOS_TEAM=XXXXXXXXXX IPAD="your iPad's name" plugins/swoop-dpf/apple/build.sh --ios   # the iPad app with its AUv3
```

The page: `node plugins/swoop-dpf/WebUI/build.mjs` after changing `page/`, `apps/swoop` or `packages/swoop`. The
`swoop-dpf` workflow builds all four platforms on every push that touches them.
