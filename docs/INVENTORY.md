# Suite inventory — every tool and module, one line each

*Started 2026-07-19 as the tracking base for the plain-language
documentation pass: if it isn't listed here, it won't get documented.
Names and one-liners are checked against the code (package descriptions,
module registries, CMake targets) — update this file in the same commit
that adds or removes a deliverable. Vocabulary lives in
[GLOSSARY.md](GLOSSARY.md); build steps in [../BUILD.md](../BUILD.md).*

## Plugins (8 repos and 1 in this repo, JUCE on enkerli-juce except Vane/DrawnQurve)

| Plugin | Code | Formats | What it does |
|---|---|---|---|
| Vane | `aumu VAne` | AU·VST3·CLAP·Standalone·AUv3; LV2·VST3·CLAP·Standalone on Linux (desktop default; `-DVANE_LINUX_HEADLESS=ON` for MODEP/Pi = LV2·Standalone) | Breath-first wind-controller synth; WASM voice powers the browser standalone |
| Serpe | `aumi RPEd` | AU·VST3·Standalone·AUv3; LV2·VST3·CLAP·Standalone on Linux | Rhythm-pattern engine; UPI notation; engine-authoritative WebView UI |
| DrawnQurve | — | AU·AUv3·VST3·Standalone (macOS/iPadOS); VST3·LV2·Standalone (Linux) | Draw/record gesture curves ("qurves") that drive MIDI; polyphonic lanes |
| PitchFold | `aumi Pqf1` | AU·VST3·Standalone·AUv3·LV2 | Folds incoming pitch into a chosen pitch-class set |
| ProgGenie (named Progression Studio until 2026-12-28; on DPF since 2026-12-24) | `aumi Prst` | CLAP·VST3·AUv2 and an app (macOS) and an AUv3 with an app (iPadOS), through clap-wrapper; LV2·VST3·CLAP·JACK on Linux (`plugins/proggenie-dpf`, on DPF; CI `proggenie-dpf.yml`). Took over the JUCE build's identity (Enkerli/progression-studio-plugin) | Chord-progression generator/editor over corpus statistics |
| MIDIcurator | `aumi Mcur` | AU·VST3·Standalone·AUv3 | Clip library and curation; host-synced auditioning; file-backed library |
| Suite Workspace | `aumi Wksp` | AU·VST3·Standalone·AUv3; LV2·VST3·CLAP·Standalone on Linux | The workspace webapp in a DAW: bus notes out as host MIDI, host MIDI in to bindings |
| Consort (formerly the Arranger) | `aumi Arrg` | AU·VST3·CLAP (macOS) and AUv3 with a standalone (iPadOS), through clap-wrapper; LV2·VST3·CLAP·JACK on Linux (in this repo, `plugins/consort-dpf`, on DPF; CI `consort-dpf.yml`; `suite-build consort`). Took over the JUCE build's identity on 2026-12-07 | The Consort page in a DAW: the chosen version plays with the host, a MIDI channel per part; records a line from MIDI in |
| GloriArp (formerly Learner, renamed 2026-12-12) | `aumi GlAr` | CLAP·VST3·AUv2 (macOS, through clap-wrapper, not yet built on a Mac); LV2·VST3·CLAP·JACK on Linux (`plugins/gloriarp-dpf`, on DPF) | Learns a pattern from MIDI in and plays takes over typed or incoming chords; or replays the bars just heard, or a GloriArp style, over new chords |
| Take Player (2026-12-14) | `aumu TkPl` | CLAP·VST3·AUv2 and an app (macOS) and an AUv3 with an app (iPadOS), through clap-wrapper, compiled by CI only; LV2·VST3·CLAP·JACK on Linux (`plugins/takeplayer-dpf`, on DPF) | Finds every take in the suite library and the takes folders, plays it with its lanes, rates and tags it, shares it as a .zip or one HTML file. Plays its sound and notes into the host, on the host's clock |
| Trace (2026-12-23) | `aufx Trce` | CLAP·VST3·AUv2 and an app (macOS) and an AUv3 with an app (iPadOS), through clap-wrapper, compiled by CI only; LV2·VST3·CLAP·JACK on Linux (`plugins/trace-dpf`, on DPF) | Records what passes through it on request and shows its pitch curve, unquantized; saves CSV, JSON, MIDI with bends or SVG |
| Practice (2026-12-24, spelled "Practise" until 2026-12-27; it began inside the Take Player) | `aumu Prct` | CLAP·VST3·AUv2 and an app (macOS) and an AUv3 with an app (iPadOS), through clap-wrapper, compiled by CI only; LV2·VST3·CLAP·JACK on Linux, CLAP·VST3 and an app on Windows (`plugins/practice-dpf`, on DPF; CI `practice-dpf.yml`); a browser page (`apps/practice`). CC0 | A practice partner: play a line, a bass line, comping or a groove along with it, or trade phrases with a partner that answers what you play, from a starter, a chart you write, one of your takes or a MIDI file; nothing is scored ([PRACTICE.md](PRACTICE.md)) |
| Flue (on DPF since 2026-12-24) | `aumi Flue` | CLAP·VST3·AUv2 and an app (macOS) and an AUv3 with an app (iPadOS), through clap-wrapper; LV2·VST3·CLAP·JACK on Linux (`plugins/flue-dpf`, on DPF; CI `flue-dpf.yml`). Took over the JUCE build's identity (Enkerli/Flue) | A breath controller's MIDI cleaned up before the synth: smoothed 14-bit breath, dropped duplicates, key delay for flubs, reshaped bite or lip bend; the Breath Router page as its panel |
| Fieldwork (2026-12-23) | `aumu Fldw` | CLAP·VST3·AUv2 and an app (macOS) and an AUv3 with an app (iPadOS), through clap-wrapper, compiled by CI only; LV2·VST3·CLAP·JACK on Linux; VST3·CLAP and an app on Windows (`plugins/fieldwork-dpf`, on DPF) | Plays a sound study it learned from audio (attack, legato, swell, vibrato) into the host; gathers open and private material; keeps studies in the shared library |
| Swoop (2026-12-27) | `aumu Swop` | CLAP·VST3·AUv2 and an app (macOS) and an AUv3 with an app (iPadOS), through clap-wrapper, compiled by CI only; LV2·VST3·CLAP·JACK on Linux; VST3·CLAP and an app on Windows (`plugins/swoop-dpf`, on DPF; CI `swoop-dpf.yml`); a browser page (`apps/swoop`). CC0 | Four ribbons that follow a chord chart, played between their targets with fingers, a pen or the keyboard; one of Menagerie's sounds inside (a synth lead); MPE out to the host; follows the host's chords ([SWOOP.md](SWOOP.md)) |
| Swoop MIDI (2026-12-27) | `aumi Swpm` | Swoop's MIDI-effect version (`plugins/swoop-dpf/plugins/SwoopMIDI`, the same sources): CLAP·VST3·AUv2 (macOS, through clap-wrapper, compiled by CI only); LV2·VST3·CLAP·JACK on Linux; VST3·CLAP and an app on Windows; no iPad build yet. CC0 | Swoop with no sound of its own: its MPE for the instrument after it (Logic's MIDI FX slot, a CLAP note effect) |
| Menagerie (2026-12-23) | `aumu Mnag` | CLAP·VST3·AUv2 and an app (macOS) and an AUv3 with an app (iPadOS), through clap-wrapper, compiled by CI only; LV2·VST3·CLAP·JACK on Linux; VST3·CLAP and an app on Windows (`plugins/menagerie-dpf`, on DPF) | Sixteen engines behind one voice: plays presets with MPE, breath, legato and MTS-ESP tunings, morphs from one sound to another and drifts; plays the sounds the Lab makes |
| Lab (2026-12-27; Fieldwork's Sound lab until then, and Menagerie's breeding and modelling before that) | `aumu MLab` | CLAP·VST3·AUv2 and an app (macOS) and an AUv3 with an app (iPadOS), through clap-wrapper, compiled by CI only; LV2·VST3·CLAP·JACK on Linux; CLAP·VST3 and an app on Windows (`plugins/lab-dpf`, on DPF, playing Menagerie's core; CI `lab-dpf.yml`); a browser page (`apps/lab`). CC0 | Makes sounds on Menagerie's engines: from a recording or a Fieldwork study, by breeding a family, and as morph pairs with the steps between them; what it makes is an ordinary Menagerie sound ([LAB.md](LAB.md)) |
| RND Companion | `aumi Rndc` | AUv3·AU·VST3·CLAP·LV2·Standalone (its repo's CMake; not yet in `suite-build`) | Capture, send and curate patch seeds on a Cymaforma RND Synth, over SysEx |

Twirl is a plugin too, in its own repo on DPF (`twirl-dpf`: LV2, CLAP, VST3,
AUv2 and an iPad AUv3 since 2026-12-05; [apps/twirl/ROADMAP.md](../apps/twirl/ROADMAP.md)).

## Webapps (22, on Pages: `…/mtilt-suite/apps/<slug>/`)

workspace · proggenie · midicurator · serpe · pitchfold · vane ·
drawnqurve · pickpcs · chord-dictionary · exquisite · style-gallery ·
twirl · arranger · breath-router · first-sounds · practice · fieldwork ·
lab · menagerie · trace · swoop · write-a-role
— see GLOSSARY.md for what each one is (breath-router is
`examples/breath-router`, the page Flue's panel is made from; first-sounds is `apps/first-sounds`, the first run for the doodler that the site's "New here?" door opens; practice is `apps/practice`, Practice in a browser, built into one file by its build.mjs, as its plugin embeds it; swoop is `apps/swoop`, Swoop in a browser, built the same way, with Menagerie's worklet inside; write-a-role is `apps/write-a-role`, a lesson: a bass role for Consort as text, heard as it is changed; fieldwork, lab, menagerie and trace are
bundled by esbuild from the same page their plugins embed). Five of them (serpe, pitchfold,
vane, drawnqurve, workspace) are the same code their plugins embed, and
proggenie and midicurator are embedded whole by theirs. A thirteenth app
directory, `apps/rnd-companion`, is the RND Companion plugin's UI and is not
on Pages. The slugs above are checked against `scripts/sync-apps.mjs`'s
`MANIFEST` by `npm run check-inventory`.

## Packages (30, `@enkerli/*`, TypeScript/JS)

| Package | One line (from its manifest) |
|---|---|
| theory | Zero-dependency music theory core: pitch classes, PCS, chords, voice leading, rhythm, notes over chords ([OVER_CHORD.md](OVER_CHORD.md)) |
| ui | Design tokens + shared web components (browsers and JUCE WebViews) |
| menagerie | Menagerie: sixteen synth engines behind one voice contract, a matcher that models a recording into presets on any engine (open or private), morphing across engines, breeding and drift; a header-only C++ port for plugins, Vane and boards (`apps/menagerie`, `plugins/menagerie-dpf`, `menagerie` command; MENAGERIE.md) |
| swoop | Swoop: ribbons of pitch-class sets that follow a chord chart, played between their targets; the model its page, plugin and hardware firmwares share (`apps/swoop`, `plugins/swoop-dpf`, `firmware/cardenza-swoop`; SWOOP.md) |
| midi | Standard MIDI File writing (promoted from MIDIcurator) |
| webmidi | Shared real-time Web MIDI layer (wrapper over WEBMIDI.js) |
| upi | Serpe's UPI rhythm engine: notation, generators, transforms, analysis |
| proggen | ProgGenie's progression engine: Markov/trigram generation, curation, voicing |
| accompaniment | GloriArp's engine: curated phrases reharmonized across a progression, seeded |
| clair | Clair EP, a sample-free FM electric piano (CC0) in an AudioWorklet and in C++, with the suite's way into it (notes to events, live and offline) |
| fieldwork | Fieldwork: gathers material for an open model (public domain and CC0 only, with provenance) and a private one (takes, ratings, plugin sound), and learns playable, explainable sound studies with their articulations from audio (`apps/fieldwork`, `fieldwork` command; FIELDWORK.md) |
| trace | Trace: unquantized pitch tracking. Continuous pitch curves from a recording (voice, bass, sax, synth lead), never snapped to notes, with CSV, JSON, MIDI-with-bends and SVG exports, and an experiment that splits two or three voices (`apps/trace`, `plugins/trace-dpf`, `trace` command; TRACE.md) |
| pitch | Pitch tracking shared by Trace and Fieldwork (2026-12-27): Trace's monophonic tracker (pYIN candidates, a Viterbi line, refinement between samples, salience, corrections) and one-frame YIN, never snapped to a scale (`packages/trace` and `packages/fieldwork` read it; packages/pitch/README.md) |
| learn-once | Learn once, play locally: a groove fitted from a short drum loop and a breath voice fitted from one probe render, carried as small readable tables to Pd vanilla patches (Pocket, Breath), an offline page (Together) and MIDI; no dependencies (`learn-once` command; LEARN_ONCE.md) |
| learner | Learns a pattern bar by bar in one of four modes (comping, bass, melody, drums) and plays new takes over any chords, or replays the bars just heard over new chords through GloriArp's engine (the Learner plugin, `plugins/learner-dpf`) |
| arrange | One line in, an ensemble out: a melody voiced for a section (sax soli first), whole-phrase search, traced ([ARRANGE.md](ARRANGE.md)) |
| consort-engine | Consort's one engine API: a JSON request in, versions and diagnostics out; the same seeded code in the page, Node and QuickJS (the DPF plugin). Stage E0 wraps `arrange` unchanged and adds the first validator check |
| melody | Melodies over a progression: a motive developed through a form, ranked by a taste learned from your choices ([ARRANGE.md](ARRANGE.md) §15) |
| harmonize | Chords for a melody: the corpus's chords in a key (plus colour chords in the contemporary style), ranked over the whole melody by named features, in versions a taste learns from; traced ([HARMONIZE.md](HARMONIZE.md); `msuite chords`, the Consort page) |
| musicxml | MusicXML in and out: lead sheets read (melody, chord symbols, repeats played out), arrangements written as scores with transposing parts ([ARRANGING_EXAMPLES.md](ARRANGING_EXAMPLES.md)) |
| abc | ABC notation in: tune books listed (titles, keys, rhythms, sources) and a tune read as a lead sheet (melody, chord symbols, repeats played out, other voices kept) |
| control | Binding layer: keyboard / MIDI-CC / MIDI-note → param/command via tool manifests |
| drumsynth | A small synthesised drum kit — x0x-style voices, no samples, ten sounds on ten distinct pitch classes. Renders hits for `msuite upi --wav`, the examples and the Workspace |
| voice-routing | Voice routing primitives: round-robin Voice Split + priority note-stealing Mono Merge (extracted from PitchFold, KT item 8) |
| protocol | SysEx-JSON message protocol: versioned envelope, 7-bit codec, chunking |
| library | LIS-informed content envelope (identity, provenance, facets) |
| corpus-tools | Lead-sheet corpus pipeline (no corpus data ships) |
| codegen | Lua/C++ generation from theory data |
| rnd | Cymaforma RND Synth wire codec: 32-bit seeds over SysEx, status frames, CC/note map. Twin of the C++ in the rnd-companion repo, pinned to it by shared vectors |
| cli | `msuite` — the headless tools (below) |

## `msuite` CLI (21 commands)

`accompany` · `arrange` · `band` · `bind` · `bridge` · `chord` · `chords` · `counter` · `describe` · `drums` ·
`generate` · `melody` · `pattern` · `play` · `recv` · `render` · `rnd` · `send` ·
`smf` · `style` ·
`upi` — matrix of what runs where: [HEADLESS.md](HEADLESS.md).

## Workspace modules (22, `apps/workspace/modules.js` `MODULES`)

Control Surface · MIDI I/O · Vane Synth · Drum Kit · Drum Style · Pattern (UPI) ·
PCS Pads · Voice Split ·
Mono Merge · Pattern Transforms · Pattern Player · Rhythm Analysis ·
Progression · GloriArp · Keys · Chord Namer · Recorder · Library ·
Bindings · RND Companion · Bus Monitor · Bridge (CLI)
*(PCS Pads · Voice Split · Mono Merge are the KT-item-8 additions.
RND Companion talks to Cymaforma RND hardware over Web MIDI.)*

## Firmware

- **mvane yard** — a firmware for the M-VAVE FM-1 (C, on fm1-base): chords
  from any pitch-class set, UPI rhythms for its arpeggiator, WindCore, a
  retrospective recorder. Its own repo; what it shares with the suite:
  [MVANE_YARD.md](MVANE_YARD.md).

## Data & foundation repos

- **enkerli-juce** — the shared plugin foundation (archetypes, bridge,
  schedulers, validate.sh ladder).
- **enkerli-swift** — the Swift foundation for native AUv3 twins of the
  plugins, plus MelGen and nine plugin repos built on it. **Parked**
  (no commits since 2026-09-06; confirmed parked 2026-12-13). What each repo
  is, what it mirrors and how far it got: [SWIFT_LINE.md](SWIFT_LINE.md).
- **manifold** — controller capability database (YAML).
- **vane-wavetable-library** — wavetable banks + provenance metadata.
- **JazzPatterns** — melodic vocabulary (ODbL; keep the notice).
- **Jazz Progs and Gen** *(private, local-only)* — corpus + planning
  document of record.

## Documentation set (docs/)

The map, sorted by what a reader came for, is [README.md](README.md)
(2026-12-19). Plain-language front doors: PLATFORMS (where each piece runs) ·
LIBRARY_GUIDE (the shared library) · ROADMAP (which plan answers what) ·
TESTING_PLAN (sessions waiting on people, devices and ears) · personas.
Status and plans: STATUS · BACKLOG · PLAN_2027 · MASTER_PLAN (the summer
spine) · RELEASE_NOTES_2026-12-19 · LANDSCAPE_2026-12. Reference: GLOSSARY ·
BUILD (repo root) · HEADLESS · CONTROL_PLANE · LIBRARY_SPEC + schemas/ ·
SUITE_MAP · ECOSYSTEM · WORDS · USE_CASES · WORKSPACE_PLUGIN · GLORIARP_BRIEF + GLORIARP_AUDIT ·
JUCE_INDEPENDENCE · DPF_MIGRATION · A11Y_TEST_PLAN + A11Y_AUDIT ·
BROWSER_TEST · NOTATION_SYSTEMS · MVANE_YARD · TUNING · JAM · SWIFT_LINE ·
site (single-source site copy). Dated snapshots (audits, session plans,
CODE_CENSUS, UX_AUDIT) are in [archive/](archive/README.md).
