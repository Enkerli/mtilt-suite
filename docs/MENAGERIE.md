# Menagerie: sounds and patterns that are modelled, morph and evolve

December 23, 2026 · branch `menagerie/first-slice` · package `packages/menagerie`, page `apps/menagerie`, patterns in `packages/learner/src/patternmorph.ts` · "Menagerie" is a working name

## In short

Alex asked (Dec 23): build up the suite's synthesis engines, let a multi-engine synth model sound into its own presets from open and private sources, let those presets morph and evolve, and do the same for patterns: basslines, drum grooves, ensemble arrangements and lead melodies. This is the first slice that ties it together from parts the suite already had (Fieldwork's listening and catalogues, Clair, the learner, the band).

- **Sixteen engines, one voice contract.** Fourteen new ones (subtractive, FM, additive, wavetable, wavesequence, vector, phase distortion, wavefolding, formant, Karplus-Strong, modal, waveguide wind, PCM, granular) plus Clair and a Fieldwork study. Each is data (its settings, their ranges and the words for their two ends, presets, a lesson) plus a voice.
- **Model a sound into presets.** Give it a recording, a set of recordings (one per note, as a sample library has them), notes from Fieldwork's catalogues, a Fieldwork study or another preset. Every engine gets a look; the closest four get longer to settle. Each result is a preset that says how close it came and where it still differs.
- **Open stays open, private stays private.** A preset carries its sources. It is open (CC0) only when every source is CC0 or public domain with evidence; anything else is private and local. A child of an open and a private preset is private. The same rule holds for patterns.
- **Morph.** Within an engine, every setting glides (as the ear hears it). Across engines, the second engine first learns to sound like the first preset (a bridge); the morph crossfades into that look-alike, then glides to the second preset. A plucked string becomes a bowed glass without a jump.
- **Evolve.** Breed with your ears: rate a family from one to five stars and ask for the next generation (settings pass on group by group; parents on different engines meet through a bridge). Or let a held sound drift around its preset while you play, and keep where it wandered.
- **Patterns.** Drum grooves thicken or thin by strength (after Grids); lines align note to note and glide, with ornaments leaving or arriving by their weight in the bar; keys move voice by voice; whole band takes morph part by part and give the band its bar-plan accents. Mutations a musicker would make, crossover, a next generation from stars, a four-corner pattern map, and archetypes found in a corpus.

## The engines

| Engine | What it is | Notable settings |
|---|---|---|
| Subtractive | two band-limited oscillators, sub, noise, a resonant filter with its own sweep | cutoff, resonance, sweep, key follow, drive |
| FM | four sine operators, eight algorithms, a fall per modulator | ratios, depths, falls, brightness that stays, feedback |
| Additive | 48 partials drawn by slope, odd against even, one resonance, stretch | upper partials fade first, shimmer |
| Wavetable | sixteen single-cycle waves made here, band-limited per octave | wave, sweep, velocity to wave, wobble, chorus |
| Wavesequence | steps through a list of waves as a note holds | first wave, step, steps, rate, glide, loop |
| Vector | four waves at the corners of a square, a point that travels | path, orbit, the mod wheel and pressure move it |
| Phase distortion | a cosine read unevenly (CZ-style), resonant waves | bend, bend on strike, second line |
| Wavefolding | a sine folded back on itself, a low-pass gate after it | fold, symmetry, fold on strike, modulator |
| Formant | a buzz through three resonances that move between vowels | vowel, mouth size, breath |
| Karplus-Strong | a plucked string | brightness, ring, pick position, stiffness, body |
| Modal | an object heard as its resonances: eight materials | material, strike position, mallet, upper modes fade, held rubbing |
| Waveguide wind | a tube driven by a reed or an air jet (a light cousin of WindCore) | breath, stiffness, opening, bore brightness |
| PCM | recordings played at the note's pitch, zones by note and velocity | start, loop, filter |
| Granular | grains from anywhere in a recording | where, travel, scatter, size, density |
| Clair | the suite's electric piano, its seventeen controls | (as in Vane) |
| Fieldwork study | a sound learned from a recording | Fieldwork's six controls |

Every engine plays from `@enkerli/menagerie` in Node and in an AudioWorklet. The C++ side (Vane, a plugin) is the next step; see below.

### Engines worth adding next

Beyond Alex's list, these would each open a family of sounds the matcher can't reach yet:

- **Modal from the recording itself** (resynthesis): read a recording's own inharmonic peaks and decays into the modal engine's modes. The marimba test below shows why: the modal engine's fixed material tables kept it far from real bars.
- **Bowed string** (a waveguide with a friction bow): the sustained strings the open libraries have plenty of.
- **Membrane and plate meshes** (2D waveguides): drums and gongs that the modal tables only approximate.
- **Hybrid attack and body** (the D-50's way): a short PCM attack (Vane's transient library, VSCO attacks) on a synthetic sustain. Probably the quickest win for realism.
- **Spectral morphing** (a phase vocoder or a sinusoidal model per frame): morph two recordings directly, not only presets.
- **Scanned synthesis** (Verplank, Mathews, Shaw): a slowly moving string shape read as a wavetable; evolution built into the engine.
- **Pulsar and FOF trains** (Roads; Rodet's CHANT): rhythm to pitch in one control, and a richer singing voice than the formant engine.
- **Waveshaping with Chebyshev polynomials**: exact control of which harmonics appear as the input grows.
- **Ring and cross-modulation, sync**: classic metallic and tearing sounds.
- **Feedback and chaotic oscillators** (coupled, Lorenz-driven): textures that evolve on their own.
- **A neural layer** (DDSP-style, as Fieldwork already plans): a small model trained on the exported note features, predicting the additive engine's readable settings.

## Modelling a sound

`match.js` listens with the note known (24 harmonics found near where they should be, the noise between them, the level), sums each note up per part (attack, early, body, end), and compares colour per part, how the colour moves from part to part, the level over time, the noise and the stretch. Following the movement of the spectrum, not only the loudness curve, is what Alex asked a match to do after the first patch fit.

The search is an evolution strategy: the engine's presets and a spread of random settings first, then breeding around the best, the steps widening while it improves. `concordance` checks first whether the measure ranks settings in the right order for an engine (the lesson of Vane's first patch fit): on the first check, subtractive 0.95, Karplus-Strong 0.90, FM 0.74.

### First try on open recordings

Four notes of VSCO 2 CE's marimba (CC0, gathered by Fieldwork with its licence evidence), every engine, 120 tries for the closest:

| Engine | Distance | Furthest on |
|---|---|---|
| Additive | 9.9 | noise |
| Wavetable | 10.4 | loudness over time |
| Vector | 11.1 | loudness over time |
| (glimpsed) Clair 14.7, wavesequence 15.6, FM 18.2, modal 19.6, Karplus-Strong 21.1 | | |

About 3 sounds alike; about 10 is the same family. The presets came out open (CC0, with the samples' evidence carried). The modal engine, the obvious one for a marimba, stayed far because its fixed tables don't hold a real bar's modes; reading the modes from the recording is the first engine listed above.

### More open recordings (the test corpus)

`tools/corpus-match.mjs` runs the matcher on the CC0 notes of the suite's test corpus
(`packages/fieldwork/sources/test-corpus.json`): four notes across each instrument's range, from Fieldwork's
catalogue, every engine, 160 tries for the closest four (2026-12-23):

| Recordings | Closest engines (distance, furthest on) |
|---|---|
| Tenor saxophone, non-vibrato (VCSL) | formant 6.8 (colour), vector 7.7 (noise), subtractive 7.9 (colour) |
| Trumpet, sustained (VSCO 2 CE) | subtractive 8.0, formant 8.8, wavetable 9.4 (all noise) |
| Flute, sustained (VSCO 2 CE) | subtractive 8.7, Clair 9.3, wavetable 9.4 (all noise) |
| Solo violin, arco with vibrato (VSCO 2 CE) | formant 10.5, subtractive 11.2, phase distortion 12.0 (all noise) |
| Electric bass, flatwounds (Swagbass) | phase distortion 12.3 (colour), vector 13.6 (colour), modal 14.0 (noise) |
| Electric bass, roundwounds (Growlybass) | Karplus-Strong 12.6 (noise), subtractive 15.4 (noise), wavesequence 15.7 (colour) |

Every preset came out open (CC0, the samples' evidence carried). Winds and brass reach "same family or closer"
(6.8 to 9.4), the sax nearly "sounds alike". Where they are furthest is mostly the noise: breath, bow and
string noise that the engines don't model on their own; a hybrid attack (a recorded onset on a synthetic
body) is the likely fix. The basses stay further off (12 to 16): the waveguide engine is a wind, Karplus-Strong
has no pickup or the bright, slightly sharp attack of a real string, and nothing models flatwounds' dull
decay. Their notes are an octave below their file names, which Fieldwork's fetch moves by ear.

## Morphing and evolving

- `morph.js`: `morphParams`, `blend` (several presets, as a vector synth blends corners), `bridgeFor`, `planMorph`, `stateAt`, `morphSeries`, and `MorphPlayer` for live use. Loudness trims glide too, so a morph doesn't jump in level.
- `evolve.js`: `mutate`, `crossover` (group by group), `nextGeneration` (stars weighed as Fieldwork's: 1★ ≈ 0.19, 3★ = 1, 5★ ≈ 2.15), `Drift` (an Ornstein-Uhlenbeck walk around the preset).
- Every preset has a lineage (matched, bridged, morphed, bred, mutated, drifted), so a family of sounds can be traced back to the recordings that started it.

## Patterns

`packages/learner/src/patternmorph.ts`, with `msuite-learner morph | evolve | map | corners`:

| Part | Morph |
|---|---|
| Drums | strengths per kit piece and step blended; as many hits kept as the blended density, strongest first; push and pull glide |
| Bass, lead | an edit alignment on onset and pitch; paired notes glide and land on the pitches both lines use; notes only one line has leave (weak first) or arrive (strong first) |
| Keys | chords aligned by onset, voices moved by rank |
| Band | each part at its own amount; `accentMasks` gives the band's kick, snare, bass and keys masks for a bar plan |

Side by side, each step comes with its analysis (density, syncopation, moves and leaps, range, push off the grid). On the band's Funk and New Orleans takes, the bass went from 53% syncopated with 29% leaps, through 64% and no leaps at the middle, to 28% and 29% at the far end.

Open and private as for sounds: give `--licence CC0-1.0 --source … --evidence …` for public-domain or CC0 material (PDMX scores, the band's own CC0 takes); without them a pattern is private.

## Trying it

From the repository's top folder:

```sh
node packages/menagerie/src/cli.js engines
node packages/menagerie/src/cli.js render fm --preset Bell --out ~/Desktop/bell.wav
node packages/menagerie/src/cli.js match ~/Desktop/a-note.wav --demo ~/Desktop/matches.wav
node packages/menagerie/src/cli.js match --fieldwork marimba --limit 4 --demo ~/Desktop/marimba.wav
node packages/menagerie/src/cli.js morph a.preset.json b.preset.json --demo ~/Desktop/morph.wav
node packages/menagerie/src/cli.js evolve a.preset.json b.preset.json --stars a.preset.json=5 --demo ~/Desktop/gen.wav
node packages/menagerie/src/cli.js drift a.preset.json --seconds 16 --out ~/Desktop/drift.wav
node packages/menagerie/src/cli.js sampler path/to/folder --licence CC0-1.0 --source "VSCO 2 CE" --evidence "LICENSE read"
npm run build-packages && node packages/learner/dist/cli.js morph a.mid b.mid --part band -o ~/Desktop/morph
```

Presets go to `~/Music/MTILT/Menagerie/presets/open` or `…/private`. The page: `python3 tools/serve.py`, then `http://localhost:8000/apps/menagerie/` in Brave.

## Not done yet

- **Native: done in this branch, not yet played.** `packages/menagerie/cpp` is a header-only C++ port, checked sample for sample against the JS. On it: the Menagerie plugin and app (`plugins/menagerie-dpf`: CLAP, VST3, AU, standalone; Mac Apple Silicon, Linux, Windows, iPad, all built on CI), a Cardenza app (`firmware/cardenza-menagerie`, fifteen engines with drift), a separate FM-1 firmware (mvane-yard's `menagerie/fm1` branch: seven engines in C, Karplus-Strong down to 25 Hz there), and a Vane sound source (Vane's `menagerie/first-slice`: fourteen engines with a preset, a morph toward a second preset, drift and a level; its panel is on Vane's page here). Nobody has played any of them in a host or on a device yet.
- **The page in a real browser.** Its worklet and worker run in a stand-in in Node; it hasn't been opened in Brave yet.
- **The matcher's reach.** Fits are "same family" on real recordings, not "sounds alike". Next: modes and peaks read from the recording, hybrid attacks, a guesser trained on each engine's renders to start the search (as on Vane's `local-model/from-research`), and fits across more notes and loudnesses at once.
- **Patterns from the open corpus.** The pattern side reads MIDI files with licence flags; reading Fieldwork's `symbolic.jsonl` and PDMX lines directly, and morphing with the score-lines model's own sense of a line, come next.
- **Cross-engine breeding on the page** mutates instead of bridging, to keep the page quick; the command line bridges.
- **The icon.** A working icon (a line that is a sine, then a saw, then a square, with a violet dot) is in use; two other drafts wait in `packages/ui/tools/icon-drafts/`.
