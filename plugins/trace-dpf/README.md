# Trace (plugin and app)

Trace (a working name) traces the pitch of one melodic line as a continuous curve: every scoop, glide, vibrato
and drift, to a fraction of a cent, never snapped to a scale. As a plugin it is an effect: put it on a track,
press *Listen to the track*, play the part in the host, press *Stop and trace*, and the line appears; the
audio passes through untouched. As an app it listens to the computer's input the same way, or opens a
recording. The guide to the piece, with how it listens and how well it does, is [docs/TRACE.md](../../docs/TRACE.md).

## What it does

- **Traces in the page** ([`packages/trace`](../../packages/trace), the same JavaScript as the browser page and
  the `trace` command): a recording opened through the shell's dialog (WAV, AIFF, FLAC, MP3, M4A, OGG, CAF), a
  test line with a known curve, or what the plug-in heard.
- **Listens to its track.** The plug-in records the mono mix of what reaches it while the page asks, up to five
  minutes, and hands it to the page in pieces of ten seconds (`core/TraceCore.hpp`). The last recording stays in
  memory while the plug-in is loaded, so closing and opening the window brings it back.
- **Meters its input.** The audio thread keeps the peak and the RMS of what reaches it (two lock-free atomics);
  while the window is open the page shows them in the status row beside *Input* (`traceLevel`, at most 20 times
  a second, only when the level moves).
- **Shows and plays the line**: zoom and scroll, the note and cents under the pointer, the recording, the trace
  as a soft tone, or both together.
- **Saves it** through a save dialog: CSV, JSON, MIDI with pitch bend (the bend range set by RPN), SVG.
- **Keeps it.** The last curve is the plugin's state, so a project opens with it (the recording itself is not
  saved with the project).

## What it doesn't do yet

- **Nobody has opened it in a host, an app window or on an iPad yet.** On Linux it is built and tested here (the
  core, plain and under ASan and TSan; the built CLAP in a minimal host; the Mac code path on a stub; the page in
  a DOM); Windows, the Mac and the iPad are built by CI only.
- **Long takes trace on the page's thread**, so the window waits while a few minutes are traced.
- **One line at a time.** Several voices are the next step (docs/TRACE.md).

## Where things are

| | |
|---|---|
| `core/TraceCore.hpp` | the messages (session, listening, the take, files, the library) and the audio side, without DPF |
| `plugins/Trace/` | the DPF plugin, its Linux UI and its WKWebView page (Mac and iPad) |
| `page/` | the shell's side for the page: `main.mjs` (gives apps/trace/page.mjs the shell), `shell.mjs` |
| `WebUI/index.html` | the page built into one file by `WebUI/build.mjs`, committed; CI checks it is current |
| `apple/` | Mac and iPad, through enkerli-dpf's glue and clap-wrapper, as Fieldwork |

Identity, which never changes once a project has saved it: CLAP `com.enkerli.trace`, AU `aufx` `Trce` `Enke`,
bundle id `com.enkerli.trace`. The icon is `packages/ui/icons/trace.svg` (made by
`packages/ui/tools/make-icons.mjs`; Alex picked C, *not snapped*, of three drafts), rounded with clear corners in
`Resources/icon.png` (the Mac app, like Consort's) and full-bleed in the iPad's asset catalogue.

## Building

On Linux:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
make -C plugins/trace-dpf          # bin/: Trace (JACK), .lv2, .clap, .vst3
make -C plugins/trace-dpf test     # the core (plain, ASan, TSan) and the CLAP in a minimal host
make -C plugins/trace-dpf install  # into ~/.lv2, ~/.clap, ~/.vst3
```

On the Mac (Apple Silicon), from `~/Documents/Coding/mtilt-suite`:

```
git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf
plugins/trace-dpf/apple/build.sh
```

That installs `Trace.clap`, `.vst3` and `.component` in `~/Library/Audio/Plug-Ins` and builds `Trace.app` in
`plugins/trace-dpf/build-mac/`. For the iPad, `IOS_TEAM=XXXXXXXXXX IPAD="My iPad" plugins/trace-dpf/apple/build.sh --ios`.
After changing apps/trace or packages/trace: `node plugins/trace-dpf/WebUI/build.mjs`.
