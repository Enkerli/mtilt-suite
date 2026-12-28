# The suite's documents: a map

*Written 2026-12-19 for the documentation review. `docs/` holds about eighty
documents. This page sorts them by what you came for. The website
(<https://enkerli.github.io/mtilt-suite/>) is the friendly front; everything
on it is written in [site.md](site.md) and built with `npm run build-site`.*

## If you want to use the tools

| Read | For |
|---|---|
| The [site](https://enkerli.github.io/mtilt-suite/) | Every tool, grouped by what you do with it, with a link to open it |
| [Start here](https://enkerli.github.io/mtilt-suite/doc.html?p=suite-guide) (the suite guide, in [site.md](site.md)) | Doors into the tools, no theory needed |
| [PLATFORMS.md](PLATFORMS.md) | Which piece runs in a browser, on a Mac, iPad, Linux or Windows, in the Workspace, on the command line |
| [LICENCES.md](LICENCES.md) | Every licence in the suite: each piece's own, the other people's code inside the builds, the public-domain material used, what stays private (on the site as Licences) |
| [LIBRARY_GUIDE.md](LIBRARY_GUIDE.md) | The shared library and takes, in plain words |
| [TAKES.md](TAKES.md) | Takes in full: Keep, which pieces keep takes, where they go, who reads them, curation, export and transfer |
| [GLOSSARY.md](GLOSSARY.md) | The suite's words |
| [SETUPS.md](SETUPS.md) | Ready-made ways to wire pieces together |
| [CONTROL_PLANE.md](CONTROL_PLANE.md) | The command line, messages between tools, MIDI and key bindings |
| Per piece | [BIG_BETS.md](BIG_BETS.md) (Consort's arranging and tuning, Cushion), [HARMONIZE.md](HARMONIZE.md), [ARRANGING_EXAMPLES.md](ARRANGING_EXAMPLES.md), [GLORIARP.md](GLORIARP.md), [MVANE_YARD.md](MVANE_YARD.md), [WIND_JAM.md](WIND_JAM.md); Twirl's and ProgGenie's guides are site pages |

## If you want to know where things stand

| Read | For |
|---|---|
| [STATUS.md](STATUS.md) | Every piece and idea, what is true now, who confirmed it |
| [ROADMAP.md](ROADMAP.md) | Which plan answers which question, and the picture in one screen |
| [RELEASE_NOTES_2026-12-19.md](RELEASE_NOTES_2026-12-19.md) | What changed from 10 to 19 December, and what nobody has tried |
| [BACKLOG.md](BACKLOG.md) | Alex's ideas, not yet planned |
| [TAKES_NEXT.md](TAKES_NEXT.md) | The take system's next phases, curation, and consent for the model |
| [PLAN_2027.md](PLAN_2027.md) | The plan for 2027 |
| [LOCAL_FIRST.md](LOCAL_FIRST.md) | Working locally with as little model usage as possible: what runs offline, what to convert, training, lessons |
| [LANDSCAPE_2026-12.md](LANDSCAPE_2026-12.md) | All 40 repositories, mapped |
| [handoff/STATE_OF_PLAY.md](handoff/STATE_OF_PLAY.md) | Branches with unmerged work, for sessions on Alex's Mac |

## If you are designing or testing

| Read | For |
|---|---|
| [personas.md](personas.md) | The six personas, the access axes, each piece through the six |
| [TESTING_PLAN.md](TESTING_PLAN.md) | The test layers, and the sessions waiting on people, devices and ears |
| [A11Y_TEST_PLAN.md](A11Y_TEST_PLAN.md), [A11Y_AUDIT.md](A11Y_AUDIT.md) | Accessibility, by hand and automated |
| [BROWSER_TEST.md](BROWSER_TEST.md) | The manual protocol in a real browser |
| [USE_CASES.md](USE_CASES.md), [TRAINING_PLAN.md](TRAINING_PLAN.md) | What people do with the suite, and how they learn it |
| [INTENT.md](INTENT.md) | Decisions that must not be "fixed" |
| [`design/`](design/), the Consort design documents (`CONSORT_*.md`) | Briefs and answers from design passes |

## If you are changing the code

| Read | For |
|---|---|
| [../CLAUDE.md](../CLAUDE.md), [../BUILD.md](../BUILD.md), [../CONVENTIONS.md](../CONVENTIONS.md) | House rules, every build command, conventions |
| [INVENTORY.md](INVENTORY.md) | Every tool, package, command and module, one line each (checked by `npm run check-inventory`) |
| [SUITE_MAP.md](SUITE_MAP.md) | How the pieces fit together, with their plugin codes |
| [WHO_DOES_WHAT.md](WHO_DOES_WHAT.md) | One job per piece, the overlaps and who keeps each, where MIDIcurator's parts go, and the road to installers (12-27) |
| [ECOSYSTEM.md](ECOSYSTEM.md) | What each piece makes, takes and learns; a shared vocabulary for lines, motifs, patterns and grooves; four integration directions (plan, 12-21) |
| [WORDS.md](WORDS.md) | Words for curating material (cheesy, muddy, sombre…), said or compared in a setting |
| [LIBRARY_SPEC.md](LIBRARY_SPEC.md) | The library and take formats, in full |
| [HEADLESS.md](HEADLESS.md) | What runs with no window, and the `msuite` commands |
| [DPF_MIGRATION.md](DPF_MIGRATION.md), [JUCE_INDEPENDENCE.md](JUCE_INDEPENDENCE.md) | The two plugin frameworks |
| [SWIFT_LINE.md](SWIFT_LINE.md) | The parked Swift AUv3 line |
| [HOSTING.md](HOSTING.md) | The site and the installers on mtilt.ca: what runs, the steps in Koumbit's panel, what is not known yet |
| Engine designs | [ARRANGE.md](ARRANGE.md), [ROLES.md](ROLES.md), [INTONATION.md](INTONATION.md), [TUNING.md](TUNING.md), [OVER_CHORD.md](OVER_CHORD.md), [COMPING_STYLES.md](COMPING_STYLES.md), [SERPE_POLY.md](SERPE_POLY.md), [NOTATION_SYSTEMS.md](NOTATION_SYSTEMS.md) |
| The small local model | [LOCAL_MODEL_START.md](LOCAL_MODEL_START.md) (what each piece teaches, the first demo, the three tracks), [DESCRIPTORS.md](DESCRIPTORS.md) (words learned from your answers), [LOCAL_MODEL_METHOD.md](LOCAL_MODEL_METHOD.md) (why it fell short, and a method from the research), [MTILT_MODEL_PLAN.md](MTILT_MODEL_PLAN.md) (the plan), [SMALL_LOCAL_MODEL.md](SMALL_LOCAL_MODEL.md) (the research before it), [TAKES_NEXT.md](TAKES_NEXT.md) (takes as training material) |

## The archive

[archive/](archive/README.md) holds dated audits and session plans from July to
early December 2026, kept for their reasoning and not updated.
