# Lab (plugin and app)

The Lab makes sounds. From a recording (every one of Menagerie's engines tried, the closest four kept), by
breeding a family you rate with stars, and as morph pairs, with the steps between the two sounds and any point
kept as a sound of its own. What it makes is an ordinary Menagerie sound: Continue with Menagerie, save it as a
file, or keep it in the suite library. The guide to the piece is [docs/LAB.md](../../docs/LAB.md).

It was Fieldwork's Sound lab (and before that, Menagerie's breeding and modelling) until 2026-12-27, when Alex
chose to make it a piece of its own: "Lab", CLAP `com.enkerli.lab`, AU `aumu` `MLab`. Fieldwork → Lab → Menagerie
is one path in, not the only one: each stands on its own.

Dedicated to the public domain ([CC0 1.0](LICENSE)), like the rest of the MTILT Suite.

## How it is built

- **The page** is the browser's ([`apps/lab`](../../apps/lab)), with `page/main.mjs` as its shell. It does the
  making in its own JavaScript, on Menagerie's package (`packages/menagerie`): the matcher, breeding, morph plans.
  The slow work (matching, the bridge of a pair across engines) runs in a worker built into the page.
- **The sound** is Menagerie's native side, unchanged ([`../menagerie-dpf/core/MenagerieCore.hpp`](../menagerie-dpf/core/MenagerieCore.hpp),
  on `packages/menagerie/cpp`): the page speaks Menagerie's voice messages (`menageriePreset`, `menagerieMorph`,
  `menagerieT`, `menagerieMidi`, …, translated by `../menagerie-dpf/page/shell.mjs`), so a sound heard in the Lab is
  the sound Menagerie will play. No copy of the engines lives here. No MTS-ESP in the Lab: Menagerie is where
  sounds are played in any tuning.
- **State**, Menagerie's two keys: `preset` (the sound being heard, so a project opens with it on the bench) and
  `session` (a morph pair being heard). One parameter, Morph: the place along that pair.

## What it doesn't do yet

- **Nobody has played it yet**, in a host, in the app, on an iPad or in a browser. On Linux it is built and its
  CLAP tested here in a minimal host, and the Mac code path on a stub; the page, on the site and in the plugin, is
  tested in a DOM. Windows, the Mac and the iPad are built by CI only.
- **A family, the results and a pair's steps aren't kept with the project**: only the sound on the bench and a
  pair being heard. Keep what you like in the library.
- **A morph pair goes to Menagerie as its sounds**, one at a time (or as steps), not yet as a pair: Menagerie's
  Morph control builds its own pair from the sound playing and one chosen.
- **The layout is plain**: the suite's design channel is drawing the cohesive one.

## Where things are

| | |
|---|---|
| `plugins/Lab/` | the DPF plugin (Menagerie's core behind the Lab's shell), its Linux and Windows UI and its WKWebView page (Mac and iPad) |
| `page/` | the shell's side: `main.mjs` (gives apps/lab/page.mjs the shell and Menagerie's voice messages); the tests, on the site and in the plugin |
| `WebUI/index.html` | the page built into one file by `WebUI/build.mjs`, committed; CI checks it is current |
| `apple/` | Mac and iPad, through enkerli-dpf's glue and clap-wrapper, as Menagerie |
| `tests/` | the built CLAP in a minimal host (`make test`), and the Mac code path on Linux (`make -C tests glue`) |

Identity, which never changes once a project has saved it: CLAP `com.enkerli.lab`, AU `aumu` `MLab` `Enke` (an
instrument: its sound into the host), bundle id `com.enkerli.lab`. The icon is `packages/ui/icons/lab.svg` (made
by `packages/ui/tools/make-icons.mjs`: draft A, a flask with a sound in it, is the working icon; B, a family, and
C, a morph pair and its steps, wait in `packages/ui/tools/icon-drafts/` for Alex's pick), rounded in
`Resources/icon.png` (the Mac app) and full-bleed in the iPad's asset catalogue, both written by
`python3 packages/ui/tools/plugin-icons.py packages/ui/icons/lab.svg plugins/lab-dpf lab`.

## Build

```sh
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
make -C plugins/lab-dpf            # Linux: bin/Lab (JACK), Lab.lv2, Lab.clap, Lab.vst3
make -C plugins/lab-dpf test       # the CLAP in a minimal host
plugins/lab-dpf/apple/build.sh     # Mac: CLAP, VST3, AUv2 in ~/Library/Audio/Plug-Ins, and Lab.app
node plugins/lab-dpf/WebUI/build.mjs   # after changing apps/lab, page/ or packages/menagerie
```
