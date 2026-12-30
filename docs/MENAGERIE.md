# Menagerie: sounds and patterns that are modelled, morph and evolve

December 23, 2026 · branch `menagerie/first-slice` · package `packages/menagerie`, page `apps/menagerie`, patterns in `packages/learner/src/patternmorph.ts`

## In short

Alex asked (Dec 23): build up the suite's synthesis engines, let a multi-engine synth model sound into its own presets from open and private sources, let those presets morph and evolve, and do the same for patterns: basslines, drum grooves, ensemble arrangements and lead melodies. This is the first slice that ties it together from parts the suite already had (Fieldwork's listening and catalogues, Clair, the learner, the band).

- **Seventeen engines, one voice contract.** Fourteen new ones (subtractive, FM, additive, wavetable, wavesequence, vector, phase distortion, wavefolding, formant, Karplus-Strong, modal, waveguide wind, PCM, granular) plus Clair, a Fieldwork study and WindCore, Vane's wind model. Each is data (its settings, their ranges and the words for their two ends, presets, a lesson) plus a voice.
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
| WindCore | Vane's reed on a conical bore, with mouthpiece, tone holes, a mouth that shapes vowels and a body; blown | its 27 character controls (as in Vane), the breath from the keys, what breath also moves |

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

## Playing it live

Alex asked (Dec 23, later): make Menagerie a flexible synth patch player with all the expressive potential (MPE, MTS-ESP, breath, smooth legato), its patches optimized for performance. Branch `menagerie/expressive`.

- **One player for every engine** ([`src/player.js`](../packages/menagerie/src/player.js), [`cpp/MenageriePlayer.hpp`](../packages/menagerie/cpp/MenageriePlayer.hpp), checked against each other on every engine by `player.test.js`). The page's worklet, the plugin and the app all play through it; the morph plays both sides through it.
  - **MPE.** Each note on channels 2 to 16 bends, presses and slides (CC74) on its own; channel 1 moves them all. The lower zone by default; an MPE Configuration Message sets the zones, RPN 0 the bend ranges (48 on note channels, 2 on channel 1, both settable). A plain keyboard on channel 1 plays as before. Poly aftertouch counts as pressure.
  - **Tuning.** An MTS-ESP master's tuning comes first in the plugin and the app, note by note and channel by channel (ODDSound's client, `plugins/menagerie-dpf/mts-esp/`); MIDI Tuning Standard messages from the host work too. Without a master: a tuning chosen on the page (five temperaments, 19, 24 and 31 equal steps, Bohlen-Pierce) or any Scala `.scl` file, one degree a key from middle C. Held notes follow a change of tuning. Keys a tuning leaves out stay silent.
  - **Breath.** From CC2 (14 bits with CC34, as Flue sends it), CC11 or channel pressure. Once a breath controller has spoken, breath sets each note's loudness (*Breath sets the loudness*) and opens its sound as pressure does (*Breath opens the sound*). Until then a keyboard plays as usual, so no patch is silent without a breath controller.
  - **Legato and glide.** Poly, mono (each key strikes) and legato (overlapping keys slur under one envelope, one breath). A note stack goes back to a held note. Glide between overlapping notes, or on every note.
  - **Smoothness.** Bend, pressure, the slide and breath settle over about 4 ms and are applied every 64 samples; each note's loudness ramps across each step, so nothing steps audibly. A released note keeps its last expression while it rings, so an MPE channel can be reused.
  - **The pedal** (CC64), per channel or for a whole zone; *reset all controllers* and *all notes off*.
- **Patches that know how they play** ([`src/play.js`](../packages/menagerie/src/play.js)). A preset's *play* settings (voices, mode, glide, what pressure, the slide, the wheel and breath do) travel with it; the controller's (MPE, bend ranges, where breath comes from) stay when the preset changes. Every engine and the presets that play differently have defaults: the clarinet and flute legato on breath with a short glide, the basses and leads legato with a glide, bells and plucks with more voices and breath only swelling them. The page's *How it plays* section changes them; the plugin keeps them with the host's project.
- **Cheaper to play.** Additive keeps what it works out from its settings and pitch until they change and turns each partial as a phasor (about four times cheaper); the wavetable reader keeps its mip level (vector, wavetable and wavesequence two to three times cheaper). Both stay within the page's samples. `packages/menagerie/cpp/test/cost.cpp` measures every preset; the voice counts follow it. On this cloud machine one voice of the dearest preset (additive *Hollow wood*) takes 0.7% of a core, most take 0.1% to 0.4%.
- **In hosts.** The CLAP declares the MIDI-MPE dialect (Bitwig sends a note per channel). On the Mac the Audio Unit says it plays MPE (`plugins/menagerie-dpf/apple/clap-wrapper-mpe.cmake`), which Logic Pro and MainStage need before they send it.
- **Vane** already played Menagerie's engines through its own MPE, tuning, breath and legato; it gains the cheaper engines when it builds against this.

What needs ears: how breath feels as loudness (the curve is breath to the power 1.5), the default glide times, whether 4 ms smoothing is too slow for fast MPE vibrato, and which presets want different voice counts or modes.

## A synth you play first

Alex (Dec 24, on the suite review): "Let's make Menagerie into a usable synth plugin similar to Vane before we dig a lot deeper into modeling sounds." Branch `menagerie/playable`; reshaped in the suite's frame on Dec 27 (branch `ux/menagerie-player`, after the UX audit and [docs/UX_MODEL.md](UX_MODEL.md)). The page, the app and the plugin share one page ([`apps/menagerie/page.mjs`](../apps/menagerie/page.mjs)):

- **It sits in the suite's frame.** The head names Menagerie (Synthesizer · Play), the sound open (a dot while it has changed), and *Start sound* and *Stop all*. The status row says what the page can observe: on the site, the computer's keys and the Web MIDI input (chosen in the frame's MIDI panel) and this browser's audio; in the plugin and the app, host MIDI and host audio. The foot confirms what happened, with its next actions.
- **It opens on a sound, as a player.** The last one played (the host's project keeps it in the plugin), or Clair's *Clearwater* the first time. A title pill names it, with previous and next beside it and a dot while it has changed; pressing the name goes to the sounds. The card says what it's for (and *yours* when you kept it), its engine, how it plays and whether it is on the open or the private route, with the shape of a note (or, in a browser, its output while it sounds).
- **Something to play it with comes first.** Under the name, at every width: the suite's *Pads* (four layouts, the chromatic square first), *Ribbons* (three registers over one set, side motion bending or only brightening), *Keys*, or *My controller*. The set pill beside *Play* chooses the notes the pads, ribbons and keys mark. Pads and ribbons send MPE when the sound listens to it. A touch before *Start sound* starts the sound and is heard once it is ready. Meters for pressure, slide, bend and breath stay away until something sends them; in the plugin the host's MIDI goes straight to the sound, so only the ribbons move them there. ([`apps/menagerie/surface.mjs`](../apps/menagerie/surface.mjs))
- **Shape: a few main controls, the host's macros.** Each engine's three or four settings that change it most ([`src/sounds.js`](../packages/menagerie/src/sounds.js), `MAIN_CONTROLS`), as the suite's sliders with the engine's own words for their two ends; in a host they are also labelled *Macro 1* to *Macro 4*. Drag, use the arrow keys, press − and +, or type a value. Every other setting is in *All settings*, a tab below.
- **Morph and Let it wander are play controls.** *Morph to* picks a second sound; the slider goes from this sound to it, and the mod wheel and the host's *Morph* setting move it too (across engines, the second engine first learns to sound like the first). *Make this point the sound* makes where it is the sound. *Let it wander* lets the sound drift while it plays; *Take where it wandered* makes that the sound. *Level* sets the output after the sound's own trim (−60 dB is silence).
- **The sounds, by what they're for** (Alex's answer E7, Dec 27). Beside the player (below it on a narrow screen), the suite's preset browser lists every sound under its function: Bass, Lead, Keys, Pad, Pluck, Percussion, Texture. Clair's sounds are among the keys; the sounds you kept sit under their function, labelled *yours* (and *Yours* is a filter). *Group by* also offers *Kind* (the finer words: brass, wind, voice, bell, mallet, organ…) and *Engine*, remembered; filters cover all of them, the route and how a sound was made. Type to search (a name or a kind), arrows to move (each sound plays as it is reached), hold B to hear the one before.
- **The panel folds away** (Alex's answer E6). *Hide the sounds* / *Show the sounds*, a button with its state said (`aria-expanded`), gives the player the whole width on a wide screen and leaves only the button below it on a narrow one; the choice is remembered.
- **Fieldwork's studies are experiments until you keep one.** Studies from the suite library (in the plugin and the app) or from this browser sit in a folded group at the end of the panel, *Experiments from Fieldwork (n)*, out of the browser and the head's menu. Each plays as a study sound; *Save to your sounds* adopts it: it is kept as a Menagerie sound (with `adoptedFrom`, the study's id), joins your sounds under its function (a study learned from Clair's sounds is keys, a struck one plucks, a sustained one leads: `studyFunction`), and leaves the experiments. A study that arrives from another piece, or is opened as a file, says *Experiment from Fieldwork* until it is kept.
- **Undo and Redo** (Ctrl or Cmd Z, Shift for Redo) walk back through every change and every sound chosen; a drag, or a run of key presses, is one step.
- **Save sound** puts the sound in the suite library as a `preset` item (`menagerie-preset`, app `menagerie`, with its function and kind as facets), among your sounds; in a browser, the browser's own storage keeps it. (The button said *Keep sound* until the suite brief's layout, Dec 27, called it *Save sound*.) *Export sound file* writes a `.preset.json`.
- **New sounds are made in the Lab** ([LAB.md](LAB.md), a piece of its own since 2026-12-27; it was Fieldwork's Sound lab for a day). Breeding, morph pairs and making a sound from a recording moved there: *Make new sounds in the Lab* (on the page and under *Continue with…*) opens a copy of this sound there on the site, or keeps a copy in the suite library for the Lab in the plugin. What the Lab makes comes back as an ordinary sound. A recording dropped here says so and offers the Lab.
- **What arrives, and every file opened, is recognised first** ([`recognize.mjs`](../apps/menagerie/recognize.mjs)). A MIDI line from Trace becomes the take to hear the sound with; a sound from the Lab plays, with Undo back; a Fieldwork study plays as a study sound (the study engine). Anything else is named ("arrangement.json is a Consort arrangement. The sound is still …") and the sound doesn't change; a study that can't play offers to open in Fieldwork.
- **Hear it with a take.** A recorded take plays through the sound: the Vane takes in `docs/excerpts` ([`apps/menagerie/make-takes.mjs`](../apps/menagerie/make-takes.mjs) writes them), any MIDI file, or a line another piece sent. Pause and Space keep its place, and changing the sound mid-take keeps it too ([`src/takes.js`](../packages/menagerie/src/takes.js)).
- **The host's parameters, in an order that never changes** (Alex's answer 2, Dec 27; a host keeps automation by index): *Morph* first (the play control), then *Macro 1* to *Macro 4*, *Drift* and *Level*. Any new parameter goes after these.

  | # | Parameter | Range | What it moves |
  |---|---|---|---|
  | 0 | Morph | 0–1 | where a loaded morph stands, from this sound (0) to the other (1) |
  | 1–4 | Macro 1–4 | 0–1 | the sound's main controls, the page's *Shape* sliders, over each setting's range |
  | 5 | Drift | 0–1 | 0: still; above 0 it wanders, as far as 0.3 of each setting's range at 1 (the page's *How far*), at the page's *How fast* |
  | 6 | Level | −60 to +6 dB | the output after the sound's own trim (−60 is silence) |

  The macros per engine (`MAIN_CONTROLS`, mirrored in `core/MenagerieCore.hpp` and checked against it by `sounds.test.js`): by the sliders' own names, subtractive *Cutoff, Resonance, Filter sweep, Release*; FM *Op 2 depth, Op 2 fall, Op 4 feedback, Release*; additive *Slope, Odd against even, Resonance at, Shimmer*; wavetable *Wave, Wave sweep, Second voice detune, Cutoff*; wavesequence *Steps a second, Glide between steps, Cutoff, Release*; vector *Left to right, Top to bottom, Cutoff, Release*; phase distortion *Bend, Second line detune, Second line, Release*; wavefolding *Fold, Symmetry, Fold on strike, Low-pass gate*; formant *Vowel, Buzz, Breath, Vibrato*; Karplus-Strong *Brightness, Ring, Pick position, Body*; modal *Brightness, Ring, Mallet, Held rubbing*; waveguide *Breath, Air noise, Reed or jet stiffness, Bore brightness*; PCM *Start later, Cutoff, Attack, Release*; granular *Where in the sound, Grain size, Grains a second, Pitch scatter*; Clair *Bell, Strike, Decay, Shimmer*; a study *Brightness, Breath, Attack, Release*. A macro moved in the host changes the sound at once, shows on the page's slider (the sound is marked changed) and is kept with the host's project; the host reads back where each stands when the page or a new sound moves it. The host's first word for Morph and the macros is its default and doesn't move the sound, so a project's sound isn't overwritten as it opens; the page's own moves don't write host automation yet. A morph doesn't take macros.
- **`startPage()` returns** `sounds()` (every sound: id, name, kind, function, engine, how made, route, yours, experiment), `choose(id)`, `refreshLibrary()`, `level(db)` and `openSoundFile(file)` for anything else that lists or opens sounds.

What needs ears and eyes: whether the main controls are the right three or four for each engine (they are the host's macros now, so changing them later changes what saved automation moves), whether every sound sits under the right function (Bell as percussion, Brass and Wind as leads, Voice as pads are judgment calls in `FUNCTION_BY_KIND`), the player's layout in a host's window and at 390 px (checked only in a test DOM so far), switching sounds mid-take, and the folded panel in a host's window.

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
- **The page in a real browser.** Its worklet and worker run in a stand-in in Node, and the plugin's page in a test DOM; it hasn't been opened in Brave yet.
- **Sounds you rate.** The page now uses the shared preset browser, which can rate and mark favourites; Menagerie doesn't keep stars or favourites yet (one rating for the suite library is still to come).
- **The expressive player on the boards.** The Cardenza app and the FM-1 firmware still play plain MIDI through the simpler host; the player's sixteen voices per engine are more than their memory allows as it stands.
- **The matcher's reach.** Fits are "same family" on real recordings, not "sounds alike". Next: modes and peaks read from the recording, hybrid attacks, a guesser trained on each engine's renders to start the search (as on Vane's `local-model/from-research`), and fits across more notes and loudnesses at once.
- **Patterns from the open corpus.** The pattern side reads MIDI files with licence flags; reading Fieldwork's `symbolic.jsonl` and PDMX lines directly, and morphing with the score-lines model's own sense of a line, come next.
- **Cross-engine breeding on the page** mutates instead of bridging, to keep the page quick; the command line bridges.
- **The icon.** Four tiles, four kinds of sound (sine, saw, square, a struck decay), one in violet: Alex picked it on 2026-12-23 of three drafts; the other two stay in `packages/ui/tools/icon-drafts/`.

## Vane's models in Menagerie

Alex's decision (27 and 29 December 2026): Menagerie takes Vane in, everything comes over, private models included,
and Vane retires once nothing is lost. The plan, its stages and what the Cardenza can run are in the plan Doc
("Les modèles de Vane dans Menagerie"). First stage, on branch `menagerie/windcore` (December 30):

- **The suite's copy of WindCore** (`packages/windcore`): Vane's four headers unchanged, a JS port line for line, and
  a test that renders one performance through both (level, pitch and harmonics agree). `SOURCE.md` says how to take
  a newer WindCore from Vane.
- **Blown engines hear the breath** (`kBreath` in C++, `"breath"` in JS): the expressive player sends each note the
  breath controller's breath, or -1 while none has spoken. Other engines ignore it.
- **WindCore as an engine** (`borrowed.js`, `MenagerieBorrowed.hpp`), last in the list so Vane's and the Cardenza's
  engine numbers stay: its 27 controls; from the keys, a synthetic breath from velocity (Vane's `BreathEnvelope`);
  pressure adds; the mod wheel and the timbre slide open the mouth toward ee; breath can also move one control
  (Talking Horn moves the mouth, Sine to Brass the bell). It plays legato with one horn by default; a slur is a key
  moving, a note after silence is tongued. Five sounds from Vane's own presets. In C++ one voice costs about 3% of a
  2.8 GHz Xeon core.
- **Not yet:** played in a host; the Cardenza (its firmwares define `MENAGERIE_NO_WINDCORE`: Vane's header costs
  about eight blocks per block there; the board's own copy is `firmware/cardenza-vane`); Vane's other sources
  (MiniSax, the wavetable voice, the transient layer), the voice input of Vane FX, and the private models through a
  build hook like Vane's `VANE_EXTRA_MODELS_DIR`.

