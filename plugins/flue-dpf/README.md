# Flue (plugin and app)

A breath controller's MIDI, cleaned up before the instrument hears it: the MTILT Suite's **Breath Router** as a
MIDI effect. Put Flue in front of a synth (Logic: the track's MIDI FX slot; Bitwig: a note FX before the instrument)
and play a wind controller into the track. Flue

- **smooths the breath**: dropout filter, deadzone, curve and ceiling, dequantize, one or two smoothing stages,
  sent as 14-bit CC (or 7-bit CC, or channel pressure) to up to four destinations;
- **drops duplicates** (the Diosynth repeats its breath on CC11) and can gate on a lip sensor;
- **holds back fingering flubs** (key delay: a note replaced within N ms never sounds, and legato stays legato);
- **reshapes bite or lip bend**: rest point, deadzone, travel each way, curve, up and down in cents or semitones,
  smoothing, or bend off;
- passes everything else through.

The panel is the Breath Router page itself ([examples/breath-router](../../examples/breath-router)): the scope,
Learn (blow for 2 s), Learn bite, the flub analysis with a suggested key delay, and captures (JSON, CSV, MIDI,
through a save dialog). The plugin starts on the Diosynth preset. Its state is the page's whole config, so a host
project brings it back.

As an app (Flue.app on the Mac, the iPad's app), Flue takes MIDI in from the port you pick in its Audio/MIDI
settings and plays the cleaned-up MIDI to another (an IAC bus into a synth, say), as Consort.app does.

## From JUCE to DPF

Until 2026-12 Flue was a JUCE plugin, [Enkerli/Flue](https://github.com/Enkerli/Flue), on enkerli-juce. This is the
same plugin on DPF, by the route Twirl, Consort and Trace took, and the first of the suite's JUCE pieces to move
(docs/STATUS.md). The router itself did not change: `core/wind.c` (with `wind.h`, `port.h` and its tests,
`wind_test.c`) is the JUCE Flue's copy of [mvane-yard](https://github.com/Enkerli/mvane-yard)'s `core/`, and
`core/FlueEngine.hpp` is the JUCE Flue's `Source/FlueEngine.h`, which never used JUCE. What JUCE did (the queues
between the threads, the state, the page's messages, the JSON) is `core/FlueCore.hpp`, in plain C++.

## Identity: the JUCE Flue's

| | |
|---|---|
| Name | Flue |
| AU, AUv3 | `aumi` `Flue` `Enke` (a MIDI processor) |
| CLAP id | `com.enkerli.flue` |
| VST3 class id | `ABCDEF019182FAEB456E6B65466C7565`, JUCE's for `Enke`/`Flue` |
| Bundle id (iPad app, Mac bundles) | `com.enkerli.flue` |
| LV2 URI (Linux) | `https://enkerli.com/plugins/Flue` |
| State | one key, `state`: `{"flue":1,"config":{…}}`, the JUCE build's own JSON |

So a project saved with the JUCE Flue opens with this one, and installing it replaces the JUCE one. As for
Consort (plugins/consort-dpf, README "Identity"):

- **AU (Mac):** the state stays under JUCE's key, `jucePluginState`, read and written there.
- **AUv3 (iPad):** a project with only JUCE's `jucePluginState` is read from that (`apple/FlueJuceAUv3.mm`).
- **VST3 (Mac):** JUCE's class id, so hosts find it; JUCE's private data after the state is dropped.
- **CLAP:** the same id; JUCE's state is the JSON alone.

`apple/FlueGlue.cpp` gives what the JUCE build saved to DPF as DPF's own stream (`core/JuceState.hpp`). Checked:
the core tests, and the Mac code path built on Linux through a CLAP host (a JUCE state alone, and with JUCE's VST3
private data). Not covered, as for Consort: on **Linux**, DPF's own LV2 and VST3 don't read a JUCE state (the
plugin is found by its URI and CLAP id, but starts on the Diosynth), and its VST3 class id is DPF's.

One thing the JUCE build did that this one doesn't: it told the host when the panel changed the config, so the
host marked the project as changed. DPF has no call for that (no DPF piece of the suite does it); saving still
saves the config as the panel shows it.

## What nobody has done yet

- **Played it.** Built and tested on Linux here (the router's tests, the engine's block and order checks, the plugin
  without DPF under ASan and TSan, the built CLAP with a played phrase in a minimal host, the Mac code path on a
  stub, the page in a DOM); Windows, the Mac and the iPad are built by CI only. Nobody has opened it in a host,
  played a controller into it, or opened Flue.app.
- **The JUCE build's Mac checks** (`tests/au-host-check.swift`, `au-panel-check.swift`, `au-learn-check.swift` in
  Enkerli/Flue) drove the installed AU and its panel on a Mac. They have not been run against this build.

## Where things are

| | |
|---|---|
| `core/wind.c`, `wind.h`, `port.h`, `wind_test.c` | the router, in C (mvane-yard's core, as the JUCE Flue had it) |
| `core/FlueEngine.hpp` | the router on a plugin's MIDI blocks, sample-accurate (the JUCE Flue's, unchanged) |
| `core/FlueCore.hpp` | the plugin without DPF: config, state, the page's messages, the tick, the threads |
| `core/JuceState.hpp` | a project saved with the JUCE Flue, as DPF's stream |
| `plugins/Flue/` | the DPF plugin, its Linux UI and its WKWebView page (Mac and iPad) |
| `page/page.test.mjs` | the page in a DOM, on the DPF shell's wire |
| `WebUI/index.html` | the page built into one file by `WebUI/build.mjs`, committed; CI checks it is current |
| `apple/` | Mac and iPad, through enkerli-dpf's glue and clap-wrapper, as Trace |
| `tests/` | the router's, the engine's and the core's tests; the CLAP in a minimal host; the Mac glue |

The icon is `packages/ui/icons/flue.svg` (*through the channel*, which Alex kept on 2026-12-20): rounded with
clear corners in `Resources/icon.png` (the Mac app, the JUCE Flue's `Assets/icon_1024.png`) and full-bleed in the
iPad's asset catalogue.

## Licence

The router's core is GPL-3.0-only (its files say so), so Flue as built from it is GPL-3.0, as the JUCE Flue was.

## Building

On Linux:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
make -C plugins/flue-dpf              # bin/: Flue (JACK), .lv2, .clap, .vst3
make -C plugins/flue-dpf test         # the router, the engine, the core (plain, ASan, TSan), the CLAP in a host
make -C plugins/flue-dpf/tests glue   # the Mac code path, built on Linux
make -C plugins/flue-dpf install      # into ~/.lv2, ~/.clap, ~/.vst3
```

On the Mac (Apple Silicon), from `/Users/alex/Documents/Coding/mtilt-suite`:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
plugins/flue-dpf/apple/build.sh
```

That installs `Flue.clap`, `.vst3` and `.component` in `~/Library/Audio/Plug-Ins` and builds `Flue.app` in
`plugins/flue-dpf/build-mac/`. For the iPad, `IOS_TEAM=XXXXXXXXXX IPAD="My iPad" plugins/flue-dpf/apple/build.sh --ios`.
After changing the Breath Router page: `node plugins/flue-dpf/WebUI/build.mjs`.
