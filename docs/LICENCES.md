# Licences

*Every licence that touches the MTILT Suite, in one place: the suite's own
code, the other people's code that its plugins, apps and firmware contain, the
public-domain and CC0 material it uses, and what stays private. Checked against
each repository and each project's own licence file on 2026-12-24. This is a
record kept to be accurate, not legal advice.*

## In short

- **The suite's own code is public domain**, under CC0 1.0 or the Unlicense:
  use it, change it, share it, sell it, with no permission needed and no credit
  required.
- **Five pieces are under the GNU GPL version 3** because they are built on GPL
  code: Flue, the M-VAVE FM-1 firmware (mvane yard, with its Menagerie firmware)
  and the Cardenza firmwares for Consort and Serpe.
- **Plugins, apps and firmware also contain other people's code**, each under
  its own licence. The nine pieces still built with JUCE use it under the
  AGPLv3, so each of those builds as a whole is AGPLv3 (below). The eleven built
  with DPF carry no such condition: DPF and the rest of their third-party code
  only ask that their notices travel with them. Every installer carries a
  `LICENCES.txt` with those notices.
- **The open material is public domain or CC0, with evidence.** Sounds, scores
  and recordings come in only after their licence file or page has been read,
  and that record travels with them. Anything else stays private.

## The suite's own code, piece by piece

| Piece | Repository | Its own code | Built with |
|---|---|---|---|
| Web pages, shared packages, the site, the command line tools | [mtilt-suite](https://github.com/Enkerli/mtilt-suite) | CC0 1.0 (the Exquisite Fingerings page and `packages/rnd`: the Unlicense) | (web) |
| Consort, GloriArp, Take Player, Practice, Fieldwork, Lab, Menagerie, Trace, Progression Studio | [mtilt-suite](https://github.com/Enkerli/mtilt-suite) `plugins/` | CC0 1.0 | DPF |
| Flue | [mtilt-suite](https://github.com/Enkerli/mtilt-suite) `plugins/flue-dpf` | **GPL-3.0** | DPF |
| Clair (the FM electric piano) | [mtilt-suite](https://github.com/Enkerli/mtilt-suite) `packages/clair` | CC0 1.0 | (inside other pieces) |
| Twirl (plugin and app) | [twirl-dpf](https://github.com/Enkerli/twirl-dpf) | CC0 1.0 | DPF |
| Vane, Vane FX, Cushion | [Vane](https://github.com/Enkerli/Vane) | the Unlicense | JUCE |
| Flue's earlier JUCE build | [Flue](https://github.com/Enkerli/Flue) | **GPL-3.0** | JUCE (the installers now use the DPF build) |
| Progression Studio's earlier JUCE build | [progression-studio-plugin](https://github.com/Enkerli/progression-studio-plugin) | CC0 1.0 | JUCE (the installers now use the DPF build) |
| Serpe | [rhythm_pattern_explorer](https://github.com/Enkerli/rhythm_pattern_explorer) | CC0 1.0 | JUCE |
| PitchFold | [PitchFold](https://github.com/Enkerli/PitchFold) | CC0 1.0 | JUCE |
| MIDIcurator (plugin) | [midicurator-plugin](https://github.com/Enkerli/midicurator-plugin) | CC0 1.0 | JUCE |
| Suite Workspace | [workspace-plugin](https://github.com/Enkerli/workspace-plugin) | the Unlicense | JUCE |
| DrawnQurve | [DrawnQurve](https://github.com/Enkerli/DrawnQurve) | CC0 1.0 | JUCE |
| RND Companion | [rnd-companion](https://github.com/Enkerli/rnd-companion) | the Unlicense | JUCE |
| FM-1 firmware, and its Menagerie firmware | [mvane-yard](https://github.com/Enkerli/mvane-yard) | **GPL-3.0-only** | fm1-base |
| Cardenza firmware: Clair, Menagerie, ProgGenie | [mtilt-suite](https://github.com/Enkerli/mtilt-suite) `firmware/` | CC0 1.0 | ESP-IDF, CardenzaHAL |
| Cardenza firmware: Vane, Cushion | [mtilt-suite](https://github.com/Enkerli/mtilt-suite) `firmware/` | the Unlicense | ESP-IDF, CardenzaHAL |
| Cardenza firmware: Consort, Serpe | [mtilt-suite](https://github.com/Enkerli/mtilt-suite) `firmware/` | **GPL-3.0-only** | ESP-IDF, CardenzaHAL |
| The build and installer tools | [enkerli-juce](https://github.com/Enkerli/enkerli-juce), [enkerli-dpf](https://github.com/Enkerli/enkerli-dpf) | CC0 1.0 | |

CC0 1.0 and the Unlicense both put the code in the public domain, and fall
back to a licence with no conditions where a dedication to the public domain
isn't possible. The other repositories the site links (Manifold, pitch-ontology,
the patch panel, MTILTprep and the side quests) each state their own licence.

### Why five pieces are GPL-3.0

- **mvane yard** vendors the synth core of [Clipper](https://github.com/isod89/clipper-fm1),
  which is GPL-3.0, so the whole firmware is GPL-3.0-only. Its
  [CREDITS.md](https://github.com/Enkerli/mvane-yard/blob/main/CREDITS.md)
  lists everything it stands on. The Menagerie firmware for the FM-1 lives in
  the same repository and follows it.
- **The Cardenza Consort and Serpe firmwares** copy files from mvane yard's
  core (each firmware's `SOURCE.md` names the commit), so they are GPL-3.0-only
  too.
- **Flue**'s core (`plugins/flue-dpf/core`, and `core/` in the older JUCE
  Flue repository) was copied from mvane yard's core, so it carries
  the same licence. That code was written for the suite (it is the C version of
  the Breath Router page, which is CC0), so this is a consequence of where the
  copy came from rather than of anyone else's code in it.

The GPL lets anyone use, change and share these pieces, as long as what they
share stays under the GPL with its source available.

## Plugins built with JUCE, for now

Vane, Vane FX, Cushion, Serpe, PitchFold, MIDIcurator,
Suite Workspace, DrawnQurve and RND Companion are still built with
[JUCE](https://juce.com) 9.0.7. Their own code is public domain, but the
plugins and apps built from it contain JUCE, and JUCE 9 is offered under two
licences: the **GNU Affero General Public License version 3** (AGPLv3), or the
**JUCE licence** ([JUCE 9 End User Licence
Agreement](https://juce.com/legal/juce-9-licence/)).

**The suite's builds use JUCE under the AGPLv3.** It asks nothing to be
accepted, sets no limit on revenue, and is met by what the suite already does:
the source is public. The JUCE licence would mean accepting JUCE's agreement,
with its free tier capped at US$20,000 of yearly revenue, donations included.
What the AGPLv3 means for these nine builds:

- each build, taken as a whole, can be used, changed and shared under the
  AGPLv3;
- whoever passes a build on, changed or not, has to pass on its complete source
  under the same licence (for these builds: the piece's repository at the commit
  the build came from, listed in the installer's `LICENCES.txt`, the build
  files in enkerli-juce, and JUCE itself);
- the pieces' own code stays public domain wherever it is used apart from JUCE.

**The pieces built with DPF are unencumbered.** Consort, GloriArp, Take Player,
Practice, Fieldwork, Lab, Menagerie, Trace, Twirl, Flue and Progression Studio contain no JUCE. DPF is
ISC, and the rest of their third-party code is MIT or Apache-2.0: none of it is
copyleft, and all it asks is that its notices travel with the build. Their own
code is public domain, except Flue's (GPL-3.0, above).

The suite is moving its JUCE plugins to DPF, one at a time
([DPF_MIGRATION.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/DPF_MIGRATION.md)).
Each piece that moves leaves the AGPLv3 behind.

## Other people's code inside the builds

Each installer's `LICENCES.txt` lists exactly what its pieces contain, with
every notice and licence text. In outline:

| What | Licence | In which builds |
|---|---|---|
| [JUCE](https://juce.com) 9.0.7 | used under the AGPLv3 (JUCE also offers its own licence) | the JUCE pieces |
| What JUCE bundles: zlib, HarfBuzz, SheenBidi, LunaSVG, PlutoVG, libpng, the IJG JPEG library, libwebp, FLAC, Ogg, Vorbis, Opus, the VST3 SDK, LV2, Apple's AudioUnitSDK | zlib, MIT, Apache-2.0, libpng, IJG, BSD-3-Clause, ISC (from JUCE's own list, `JUCE.spdx.json`) | the JUCE pieces |
| [clap-juce-extensions](https://github.com/free-audio/clap-juce-extensions), with the CLAP SDK | MIT | the JUCE pieces |
| [DPF](https://github.com/DISTRHO/DPF) and pugl | ISC | the DPF pieces |
| [clap-wrapper](https://github.com/free-audio/clap-wrapper), with the CLAP SDK, the VST3 SDK, AudioUnitSDK, RtAudio and RtMidi | MIT, Apache-2.0 for AudioUnitSDK | the DPF pieces on Mac and iPad |
| React, [WEBMIDI.js](https://webmidijs.org), marked, sql.js (with SQLite) | MIT, Apache-2.0 for WEBMIDI.js, public domain for SQLite | the web pages inside the plugins, and the same pages on this site |
| Fonts: Domine, Inter, Inter Tight, JetBrains Mono, Caveat | SIL Open Font License 1.1 | the web pages and this site |
| Microsoft's Visual C++ runtime | Microsoft's redistribution terms | the Windows installers |
| [fm1-base](https://github.com/charlesvestal/fm1-base), [felucca-bsp](https://github.com/hugelton/felucca-bsp) | MPL-2.0 | the FM-1 firmware |
| Clipper, with the msfa FM core (Apache-2.0), DaisySP and Rings (MIT) | GPL-3.0 | the FM-1 firmware |
| ESP-IDF (Apache-2.0), TinyUSB (MIT), [CardenzaHAL](https://github.com/203-Systems/CardenzaHAL) | see each | the Cardenza firmwares |

Two things are worth knowing about the table:

- **CardenzaHAL** (203 Systems) names the licences of what it bundles (MIT,
  BSD-3-Clause, public domain) but, as of 2026-12-24, its repository has no
  licence file for its own code. The Cardenza firmwares' own code is as the
  table above says; the HAL inside them is 203 Systems'.
- **clap-wrapper and clap-juce-extensions** are fetched from a branch rather
  than a fixed version, so their notices are re-read whenever the builds change.

## Public-domain and CC0 material the suite uses

Fieldwork, Menagerie, Trace, GloriArp and Vane learn from or play real sounds
and scores. Only material that is public domain or CC0 goes on the **open
route**, and each item records where its licence was read and when
(`packages/fieldwork/sources/open-sources.json` and `test-corpus.json`,
`tools/scores/README.md`).

**Sounds**

- [VS Chamber Orchestra: Community Edition](https://github.com/sgossner/VSCO-2-CE)
  (Versilian Studios): CC0. Its readme asks, as a courtesy and not a licence
  term, that the samples not be sold as they are, that improvements stay open,
  and that Versilian Studios and Ivy Audio be credited.
- [Versilian Community Sample Library](https://github.com/sgossner/VCSL): CC0.
- [Adventure Kid Waveforms](https://github.com/KristofferKarlAxelEkstrand/AKWF-FREE):
  CC0, the `AKWF` folder only (the folders named after other synths are left
  out, since nothing says where they came from). Vane's wavetables and the
  FM-1's TABLE engine use them.
- Karoryfer Samples' Growlybass, Fashionbass and Swagbass: CC0.
- Vane's attack samples: CC0, from VSCO 2 CE and VCSL or made by the suite
  (`Assets/transients/SOURCES.md` in Vane).
- Clair: the suite's own sample-free electric piano, CC0.

**Scores**

- [PDMX](https://arxiv.org/abs/2409.10831): MuseScore scores their uploaders
  marked public domain or CC0, published as a dataset under CC BY 4.0. An
  uploader's mark isn't proof, so a score is kept only when its composer died
  in 1950 or earlier, or it is traditional. Two opt-in routes widen it (tools/scores/README.md): scores
  their uploaders composed and dedicated CC0 (source `pdmx-own`), and composers
  whose death by 1950 Wikidata (CC0) confirms under that exact name.
- [The Mutopia Project](https://www.mutopiaproject.org)'s pieces whose own file
  says CC0 (915 pieces). Its pieces under CC BY or CC BY-SA are left out.
- [OpenScore String Quartets](https://github.com/OpenScore/StringQuartets) and
  the [OpenScore Lieder](https://github.com/OpenScore/Lieder) corpus: CC0.

**Recordings** (in the test corpus, fetched and never kept in the repository)

- Recordings from 1894 to 1914 found on Wikimedia Commons, public domain in the
  United States by their age.
- Two recordings by United States military ensembles (the Navy Band Sea
  Chanters, the Army Chorus): public domain in the United States as works of
  its federal government. Their status in other countries isn't stated.

**Data the suite draws on, with conditions**

- ProgGenie and Progression Studio use counts of chord changes derived from
  Impro-Visor's imaginary-book corpus, which is GPL. No lead sheet is
  published, and the source is credited. Counts drawn from a corpus are not a
  copy of it, which is how the suite treats them; that is a judgement, not a
  settled point of law.
- JazzPatterns (melodic vocabulary) is under the Open Database License (ODbL),
  whose notice has to stay with any copy of the data.

## What stays private

These are part of the work behind the suite but are not shared, because their
terms don't allow it or haven't been checked:

- **Frankensax**, a build of Vane with a private model pack, and the
  **Silverwood** research behind it, which uses calibration tables that were
  never published as such. Frankensax is built with JUCE, so a Frankensax
  build given to someone else would have to come with its whole source under
  the AGPLv3, private pack included.
- **The score-lines model** trained on Alex's Mac with folk tunes from the
  Nottingham Music Database (no licence stated) and O'Neill's Music of Ireland
  (GPL transcriptions). An open version would leave both out.
- **Sources with conditions**: anything under CC BY or CC BY-SA (NSynth,
  Dagstuhl ChoirSet, VocalSet, Mutopia's pieces under those licences), under non-commercial terms
  (the Choral Singing Dataset, MedleyDB, Jingju a cappella), or with no public
  domain statement (the University of Iowa samples). Fieldwork can keep any of
  these on the private route, where they stay on your computer.
- **Your own takes**: private by default. Only takes you mark become training
  material, and others' takes stay out until they say yes.

## How the open route stays honest

Every item Fieldwork and Menagerie gather carries its licence and the evidence
for it, and a route never loosens: anything made from private material is
private. Marking something open is still a person's word (a ticked box and a
reason), so it is worth a second look before material joins the open model.

## Where to find the texts

- Each repository's `LICENSE` file and the "License" section of its README.
- Each installer's `LICENCES.txt` (Mac: *Licences and notices.txt* in the
  MTILT Suite folder of Applications; Linux: in the tarball, and in
  `/usr/share/doc/<package>/copyright` from the .deb; Windows: in the Enkerli
  folder of Program Files, and in the portable .zip). It is written by
  [`tools/third-party/make-notices`](https://github.com/Enkerli/enkerli-juce/tree/main/tools/third-party)
  in enkerli-juce.
- [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/),
  [the Unlicense](https://unlicense.org),
  [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html),
  [AGPL-3.0](https://www.gnu.org/licenses/agpl-3.0.html),
  [the JUCE 9 licence](https://juce.com/legal/juce-9-licence/).
