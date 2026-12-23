# Clair (`@enkerli/clair`)

Clair EP 0.1: a sample-free electric piano that runs in a browser's AudioWorklet. Two parallel
phase-modulation pairs share a fundamental (a 2× body and an adjustable "tine" ratio with stretch), a
short struck partial adds the hit, and a small shared delay network gives it room. It answers MPE:
per-note bend (±48 semitones on member channels), pressure and CC74 slide, with CC2 breath for all
notes. Six sounds: Clearwater, Velvet Current, Ice Lantern, Pocket Wire, Air Choir, Orbit Glass.

Alex brought it in as a kit (Clair-EP-0.1.zip) on 2026-12-22, dedicated to the public domain under
CC0 1.0 ([LICENSE](LICENSE)). Keep that file with any copy.

## What's here

| File | What it is |
|---|---|
| `src/` | The kit's sources: the voice (`clair.ts`), the worklet, the loader, the kit's demo phrases |
| `clair.mjs` | The ES module, byte for byte what the kit's build wrote (`createClair`, `bank`, `Clair`, …) |
| `suite.mjs` | The suite's way in: notes as the pieces hold them → Clair's events, played live (`playClair`) or rendered offline (`renderClair`) |
| `clair.js` | Both as one classic script (`var EnkerliClair`), for pages that load no modules |
| `patches.json` | The six sounds |
| `cpp/Clair.hpp` | The same voice in C++, header only, real-time safe, for the native pieces; `cpp/test` checks it renders the browser's samples exactly |
| `build.mjs` | Rebuilds `clair.mjs`, `clair.js`, `docs/excerpts/clair.js` and `patches.json` from `src/` (Node 22.13+) |

Left out of the kit, on purpose: its demo page, its Consort generator (the suite now does the same
through `suite.mjs`), its MTS-ESP bridge and its Vane web patches and wavetables (Vane isn't in this
change). They are in the kit if they're wanted later.

## Where the suite uses it

- **Take Player** (`docs/excerpts/player.js`): the sketch of a take that has MIDI and no recorded sound.
- **Consort** (`apps/arranger/src/audio.js`): the page's preview sound in a browser.
- **MIDIcurator** (`apps/MIDIcurator/src/lib/playback.ts`): the preview of a clip in a browser.
- **Vane** (the plugin, Enkerli/Vane `Source/Synth/ClairPack.h`): a sound source beside WindCore, from
  `cpp/Clair.hpp` here (Vane's build finds it in this checkout, as it finds its page); its controls are on
  Vane's page (`apps/vane/index.html`, MODEL_INFO.Clair) and its six sounds are Vane presets.

Each keeps its old voice as the fallback where the browser has no AudioWorklet.

## A note

```js
{ t, end, n, vel, cents, bend: [{t, v}], press: [{t, v}], slide: [{t, v}], pan, level }
```

Seconds; `n` a MIDI note number (fractional between keys); `bend` in semitones; `press` and `slide`
from 0 to 1. Each sounding note gets a member channel of its own; past 15 at once, another Clair.

## In C++

`cpp/Clair.hpp` is clair.ts and its worklet's event handling, line for line: `clair::Synth`, the six
sounds (`clair::bank`), zones, tuning, legato. `native.test.js` plays one performance (MPE curves,
breath, the pedal, legato, patch changes while notes ring, plain MIDI) through both and compares
every sample; at 44.1 and 48 kHz they come out identical. It needs a C++ compiler and is skipped
without one.
