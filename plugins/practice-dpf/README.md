# Practice (plugin and app)

Practice (a working name) is a practice partner. A musicker plays a line, a bass line, a comping pattern or a
groove at a tempo they set, along with it or trading phrases with a partner that answers what they play.
Nothing is scored: what you play is kept as you played it, one quiet hint at most, and the line can follow you.
The guide to the piece, with why it looks the way it does, is [docs/PRACTICE.md](../../docs/PRACTICE.md).

It began inside the Take Player (2026-12-21) and became a piece of its own on 2026-12-24: it has nothing to do
with playing takes in particular, and hidden behind a button in the Take Player nobody would find it. The panel
is the same code everywhere ([`docs/excerpts/practice-panel.mjs`](../../docs/excerpts/practice-panel.mjs), its
pure part `practice.mjs`); the page around it is the browser's
([`apps/practice`](../../apps/practice)); this folder adds the shell.

Dedicated to the public domain ([CC0 1.0](LICENSE)), like the rest of the MTILT Suite.

## What it does

- **Hears what you play.** Every note and breath controller (CC2) coming into the plugin, or the app's MIDI
  inputs, reaches the page (`core/HeardNotes.hpp`, copied on the audio thread, stamped on the wall clock). MIDI
  passes through untouched. The computer keyboard plays too, when the page is told to listen to it.
- **Starts from anything.** The panel's starters (a melody, a bass line, comping, a groove), a chart you write
  (`Dm7 | G7 | Cmaj7 | A7`, on a Serpe rhythm if you like), **one of your takes** (*Choose one of your takes…*:
  any piece's take with notes, a GloriArp take, a line from the library, read from the takes folders), or
  **a MIDI file** (*Open a MIDI file…*, the shell's dialog).
- **Plays along, or trades phrases**, with the partner's replies from the chord scale or from GloriArp's
  score-line models in the library, the band under the relay's last bar, hearings, guides, a taught feel and a
  vocabulary of remembered takes (docs/PRACTICE.md says all of it).
- **Keeps a practice as a take** in the suite library (`enkerliTakeImport`), private, and training material only
  if marked so, like every take. The Take Player lists it with the others.
- **Remembers where you were.** The panel's settings, its taught feel, and its vocabulary when you choose to keep
  it, are the plugin's state, so a project opens on its own practice (`core/PracticeCore.hpp`, "session").

## What it doesn't do yet

- **Nobody has played it yet**, in a host, in the app, on an iPad or in a browser. On Linux it is built and tested
  here (the core, plain and under ASan and TSan; the notes coming in under TSan; the built CLAP in a minimal host;
  the Mac code path on a stub; the page, and the page in the plugin, in a DOM); Windows is cross-built here too;
  the Mac and the iPad are built by CI only.
- **Its sound is the page's own**, out of the computer's output, not through the host's mixer: the plugin's
  output is silent, and the partner's notes don't go out on its MIDI out yet.
- **The host's tempo isn't followed**: the practice has its own tempo slider.

## Where things are

| | |
|---|---|
| `core/PracticeCore.hpp` | the messages (the session, the dialogs, the library, the takes folders), without DPF |
| `core/HeardNotes.hpp` | notes and breath in, for the page: one writer, one reader, no locks |
| `plugins/Practice/` | the DPF plugin, its Linux and Windows UI and its WKWebView page (Mac and iPad) |
| `page/` | the shell's side: `main.mjs` (gives apps/practice/page.mjs the shell), `shell.mjs`, `takes.mjs` (the takes to start from, a practice as a take, the session store), `practice-model.mjs` (replies from a score-line model), `practice-band.mjs` (the band in the relay) |
| `WebUI/index.html` | the page built into one file by `WebUI/build.mjs` (through apps/practice/build.mjs), committed; CI checks it is current |
| `apple/` | Mac and iPad, through enkerli-dpf's glue and clap-wrapper, as the Take Player |

Identity, which never changes once a project has saved it: CLAP `com.enkerli.practise`, LV2
`https://enkerli.com/plugins/Practise`, AU `aumu` `Prct` `Enke` (an instrument, as the Take Player: a track that hears
MIDI and has an output), bundle id `com.enkerli.practise`, page origin `https://practise.plugin/`, library app and
take piece `practise`. These keep the old spelling on purpose (Alex, 2026-12-27): only the names you see say Practice.
The icon is `packages/ui/icons/practice.svg` (made by `packages/ui/tools/make-icons.mjs`; Alex picked C, *round
and round*, of three drafts on 2026-12-24; A and B stay in `packages/ui/tools/icon-drafts/`), rounded with clear corners in
`Resources/icon.png` (the Mac app) and full-bleed in the iPad's asset catalogue, both written by
`python3 packages/ui/tools/plugin-icons.py packages/ui/icons/practice.svg plugins/practice-dpf practice`.

## Building

On Linux:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
make -C plugins/practice-dpf          # bin/: Practice (JACK), .lv2, .clap, .vst3
make -C plugins/practice-dpf test     # the core (plain, ASan, TSan), the notes heard, the CLAP in a minimal host
make -C plugins/practice-dpf install  # into ~/.lv2, ~/.clap, ~/.vst3
```

On the Mac (Apple Silicon), from `~/Documents/Coding/mtilt-suite`:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
plugins/practice-dpf/apple/build.sh
```

That installs `Practice.clap`, `.vst3` and `.component` in `~/Library/Audio/Plug-Ins` and builds `Practice.app`
in `plugins/practice-dpf/build-mac/`. For the iPad, `IOS_TEAM=XXXXXXXXXX IPAD="My iPad" plugins/practice-dpf/apple/build.sh --ios`.
After changing apps/practice, docs/excerpts' practice files or page/: `node plugins/practice-dpf/WebUI/build.mjs`.
