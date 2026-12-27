# Integration week (27 December 2026): where it stands

The week's model is [docs/UX_MODEL.md](../UX_MODEL.md). Everything below is on branches, with no PR and nothing
merged. The choices made along the way are in the Claude Doc "Decisions for the integration week", one list, each
with its default (built) and the alternatives.

## Branches (Enkerli/mtilt-suite)

| Branch | What it holds |
|---|---|
| `ux/integration-week` | **The one to try and merge**: the five below merged together, the four plugin WebUIs rebuilt, `docs/apps` rebuilt for the four pieces (and the old Practise address). Full test run: 4468 pass; `tools/csp.test.mjs` needs a Chromium this cloud machine could not download. |
| `ux/suite-frame` | The frame (`packages/ui/components/plugin-frame.js`, `frame-assets.js` and its tool), handoffs (`packages/ui/handoff.js`), the UX model. |
| `ux/practice` | Practise renamed Practice (folders, files, classes, CLAP and bundle ids, site and doc addresses with redirects; AU code `Prct` kept), then Practice in the frame: Play along / Trade phrases, the turn beside Start, additions listed by bar and beat. |
| `ux/trace-editor` | Trace in the frame: playback strip, phrase list, keyboard correction with preview, apply and undo, Reference choice, Continue with Menagerie and Practice. |
| `ux/fieldwork-lab` | Fieldwork in the frame: playable study first, provenance beside the source, and the Sound lab (make sounds from a recording, breed) moved from Menagerie. |
| `ux/menagerie-player` | Menagerie as a synth to play: display, knobs, grouped sound browser (Clair and Fieldwork studies as families), morph and drift as play controls, file recognition, handoffs. Breed and modelling removed (now in Fieldwork). |

## Other repos

- Enkerli/enkerli-juce `practice/rename`: installers, suite-build, pieces.tsv and the Mac uninstaller follow the
  rename (Practise becomes a retired name the uninstaller offers to remove). **Merge after** mtilt-suite's
  `practice-dpf` workflow has a green build on main, or the installers find no Practice artefact.

## Merge order

1. mtilt-suite `ux/integration-week` into main (it contains the other five).
2. Wait for the main builds of practice-dpf (and the other three) to finish.
3. enkerli-juce `practice/rename` into main; the next installer run carries Practice.

## Not done or not checked

- Nothing was opened in a real browser, host, app or screen reader: tests ran in happy-dom and jsdom, and the C++
  of Practice was built and tested on Linux. Layout at 1024 × 768 and 390 px is reasoned from the CSS.
- Fieldwork's Sound lab can be heard on the site only; in the plugin and app it saves and hands sounds on but
  can't play Menagerie's engines (see the decisions list).
- Menagerie voices inside Vane, Clair as one family with Menagerie: proposals only (notes in the decisions list).
- Trace's input level in the plugin (TraceCore's `traceLevel`, the frame's meter beside Input) is built and tested
  on Linux (the core plain, under ASan and TSan, and the built CLAP in a minimal host); not yet seen in a real host.
