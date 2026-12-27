# Fieldwork

December 23, 2026 · branch `fieldwork/first-gather` · package `packages/fieldwork`, page `apps/fieldwork`

## In short

Fieldwork is the suite piece that gathers material for the two local models and learns sounds from audio. It keeps everything it gathers in one of two catalogues, and it turns recordings into **sound studies**: playable, editable patches that say in plain words what they heard.

- **Two routes, kept apart from the start.** The *open* route takes only what is in the public domain or dedicated to it (CC0), names its source, records why its licence is believed, and says enough about itself to be useful. The *private* route takes everything else: your takes and their ratings, your plugins' sound, anything with an unclear or copyleft licence. The open check runs again at every export.
- **What it gathers.** Takes from `~/Music/MTILT/Takes` (with the Take Player's ratings and tags), patches and clips from the suite library, folders you bring (a sidecar JSON says the licence), Wikimedia Commons files marked public domain or CC0, and probes: a set of notes played to a synth (Clair offline, or any synth on the Mac from the page through WebMIDI and an audio input) with each note's sound kept beside its MIDI.
- **What it learns.** A study, with a small neural network inside it that fills in the colour between the notes heard: each harmonic's level, the noise under them, the envelope, how much brighter the sound gets as it gets louder, how the colour fades, the attack's own colour and noise, vibrato, scoop, glide, inharmonicity. Zones per note heard, so a low note can differ from a high one.
- **What a study plays.** Attack (soft to loud), legato glide without a new attack, release and staccato, swell on breath or expression, vibrato on the mod wheel. Six controls move it from what was learned: brightness, breath, attack, release, vibrato, stretch.
- **What it teaches.** Every study comes with sentences that pair what was heard with a sound design lesson and a way to try it on any synth, and with a coarse Clair patch, so the sound also plays in every piece that speaks Clair.
- **What the models get.** `exports/<route>/synth-notes.jsonl` (per note: pitch, velocity, articulation, and 100 frames a second of harmonics and noise), `symbolic.jsonl` (MIDI, scores and takes for the lines model), and a `DATACARD.md`.

## Why studies, and not a black box

Commercial tools that "learn an instrument" mostly train a neural network to produce audio. That works, and it hides everything a musicker could learn from it. MTILT's stance (experience first, explanation on request, nothing graded) asks for something else: a sound described in terms a musicker can see and change, played back by a voice that uses those same terms.

Harmonics plus noise is that description. It is what analysis-synthesis has used since Risset's trumpet studies in the 1960s and Serra's spectral modelling, and it is also what DDSP (Engel and others, 2020) has a neural network predict instead of raw audio. So the study is the explainable first layer, and the exported note features are the training set for a neural second layer that would predict the same readable numbers (a small model conditioned on pitch, velocity, articulation and expression), played by the same voice. Whatever it learns could still be drawn as bars, bands and envelopes.

## The shape model: filling in between the notes heard

A study keeps one harmonic shape per note it heard and blends the two nearest for a note in between. The shape model (`articulate.js`, `net.js`) is a small neural network, 3,848 numbers in a 5 → 40 → 40 → 48 layout, that learns the colour from every moment of every note at once. Its five inputs are where a note is: its pitch, its velocity, how long it has sounded, how far under its peak it has fallen, and whether it was slurred into. Its 48 outputs are the level of each of the 40 harmonics and the 8 noise bands. It trains in a second or two in Node or the page, with no library and no GPU, and the voice asks it for the colour every 64 samples. The envelope stays the study's, explicit and editable; the network only decides the colour. `useShape = false` (the page's checkbox, `play --zones`) plays the study's zones instead.

The fair test (`fillInCheck`) hides every note at one pitch, learns from the rest, and compares both answers for the hidden notes, on the harmonics within 50 dB of the strongest, with the overall level lined up so only the shape counts. On Clair's four probed sounds (default probe, C2 to C6):

| Clair sound | Shape model | Study's blend of nearest notes |
|---|---|---|
| Pocket Wire | 0.9 dB off | 1.8 dB off |
| Clearwater | 1.8 dB | 2.4 dB |
| Ice Lantern | 2.3 dB | 4.0 dB |
| Air Choir | 2.5 dB | 3.1 dB |

With notes every tritone (C2 to C6), the gap widened: 1.4 against 7.2 dB for Clearwater, 1.6 against 5.5 for Ice Lantern, 2.1 against 3.0 for Air Choir, because the network also follows how a struck note's colour changes as it fades, which a zone's single shape can't. On the notes it did hear, the zones still fit a little closer: the listening check drops by 2 to 6 points with the shape model on (Pocket Wire 93 → 87, Ice Lantern 81 → 78, Air Choir 77 → 75, Clearwater 70 → 68). Both stay in the study, so either can be played.

`fieldwork learn … --check` runs the fair test and stores its result with the shape model (`shape.fillIn`); the page runs it after learning and shows it under "Between the notes it heard", where note, velocity and time sliders draw the network's colour beside the study's blend.

## The open route's rules

An entry may teach the open model only when all of these hold (`openCheck` in `catalogue.js`):

1. It was gathered on the open route and isn't marked local only.
2. Its licence is `CC0-1.0`, `PDM-1.0` (Public Domain Mark) or `public-domain`. CC BY, CC BY-SA, GPL and unknown licences go private.
3. It names a source, and a page or a note shows why the licence is believed.
4. It says something about itself: an instrument, a note, a piece, a patch, a synth or a description.
5. A take also needs its musicker's explicit `consent.open: true`. Takes are private by default.

When an open copy and a private copy of the same file meet, the entry becomes private: a private finding never loosens, and an open finding never opens a private one. The data card lists every open-route entry it left out and why.

Clair is CC0, so what it plays may travel the open route. A synth whose licence says nothing about its output stays private, even if you made the patch.

## Ratings

Ratings are on one thing each: `overall`, `sound`, `playing`, `fit` and `labels`. A sound rated 5 for its sound and 2 for its labels still teaches sound well. When a model learns, an entry counts about 0.2× at one star, 1× at three and 2.2× at five (`weightOf`). The Take Player's star rating comes in as `overall`. On the page, "How close does it sound?" rates the study's fit and "How much do you like the sound?" its sound.

## What it learned on the first run

Fieldwork probed four of Clair's sounds offline (C2 to C6 at three velocities, staccato, a slurred line, a swell) and learned a study from each. The listening check renders the same notes through the study and compares the two sounds (0 to 100, colour and level differences in dB):

| Clair sound | Heard as | Listening check |
|---|---|---|
| Pocket Wire | struck | 93 |
| Ice Lantern | struck | 81 |
| Air Choir | sustained, odd harmonics 24 dB over the even ones | 77 |
| Clearwater | struck, upper harmonics fading faster | 70 |

The colour comes out within a dB or less on all four; the level over time is what is still off (Clair's own delay network and tremolo aren't part of a study). Two of the studies are in `packages/fieldwork/examples/` and open from the page's "Try a sample study".

## Open material from the web

`packages/fieldwork/sources/open-sources.json` lists the sources whose licence file has been read, with where and what it says. Each item gathered from one carries that evidence, the source's credit, and the file's place in it.

| Source | Licence (read 2026-12-23) | What it gives |
|---|---|---|
| [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) | CC0 1.0 (LICENSE). The Readme asks, as a courtesy, for credit and that the samples not be sold as they are. | orchestral instruments, several playing styles, two to four loudness layers |
| [VCSL](https://github.com/sgossner/VCSL) | CC0 1.0 (LICENSE and README) | a wider sample library: winds, harmonicas, keyboards, folk and world instruments, percussion |
| [AKWF](https://github.com/KristofferKarlAxelEkstrand/AKWF-FREE) | CC0 1.0 (LICENSE.md) | single-cycle waveforms; only the `AKWF` folder, since the `AKWF--…` folders are named after other synths and their origin isn't stated |
| [Growlybass](https://github.com/sfzinstruments/karoryfer.growlybass), [Fashionbass](https://github.com/sfzinstruments/karoryfer.fashionbass), [Swagbass](https://github.com/sfzinstruments/karoryfer.swagbass) (Karoryfer Samples) | CC0 1.0 (LICENSE; the readme still has the older 2014 "royalty-free" line) | three electric basses recorded direct: a Squier Jazz with roundwounds, and two basses tuned in fifths (one down to F♯0, one with old flatwounds); several loudness layers, round robins, release noises |

**Test material for the whole suite** is listed in `packages/fieldwork/sources/test-corpus.json`: these notes, small CC0 score files kept in `test-corpus/` (Mutopia editions, licences read per piece), the OpenScore String Quartets (CC0, not read yet), and public-domain recordings on Wikimedia Commons (quartets, a saxophone sextet, choirs, an 1894 solo voice), each with where its licence was read. `node tools/test-corpus.mjs list` shows them, `fetch <id>` brings one down (Commons only from a Mac), and what was left out is listed with why.

`fieldwork fetch <source> --list` shows a source's folders without downloading its sounds; `fieldwork fetch <source> [folder…]` brings down those folders (or the source's suggested ones) and gathers them. The instrument and playing style come from the folder names, the loudness layer (`_v3`, `_vl2`) becomes a velocity guess (softest layer 40, loudest 120, marked as a guess) and the round robin is kept. Release samples are gathered but left out of learning.

**Note names are checked by ear.** These libraries mostly name middle C as C3, so a file named A3 sounds at A4 (440 Hz), but VSCO's solo violin names it C4. Fetch listens to three files per folder and moves the names by whole octaves only when the pitch heard agrees; each item keeps the name it was given and says how it was moved.

What came of it on the first fetch (338 files: 5 VSCO folders, 2 VCSL folders, 5 AKWF families), learned with the shape model and its fill-in test:

| Study | Notes heard | Listening check | Fill-in: model vs zone blend |
|---|---|---|---|
| VSCO Flute (sustain, no vibrato) | 21, C4 to C7 | 75 | 4.9 vs 4.5 dB |
| VSCO Clarinet (long sustain) | 34, D3 to D6 | 81 | 6.7 vs 6.6 dB |
| VSCO Oboe (sustain) | 20, B♭3 to F6 | 66 | 7.3 vs 6.3 dB |
| VSCO Trumpet (sustain) | 20, F3 to C6 | 74 | 5.3 vs 5.4 dB |
| VSCO Solo Violin (arco, vibrato) | 113, G3 to C7 | 64 | 5.1 vs 6.6 dB |
| VCSL Tenor Saxophone (no vibrato) | 54, A♭2 to E6 | 63 | 5.2 vs 5.2 dB |
| VCSL Alto Recorder (sustain) | 14, F4 to E6 | 23 | 6.4 vs 6.9 dB |

The recorder's low check is its level over time (38 dB off), not its colour (0.1 dB): its notes fade in a way the study's envelope doesn't follow yet. The violin is where the shape model helps most, since its 30 long vibrato recordings break into many notes to learn from. An AKWF single cycle learns as a held note at its own pitch (D2 for 600 samples at 44.1 kHz), which turns each waveform into a short sound-design lesson.

On these recordings the shape model and the zone blend mostly come out about even on notes they never heard (the violin aside), unlike on Clair's probes, where the model won. These libraries sample every third or fourth semitone at two or three loudness layers, so hiding one pitch leaves a wide gap, and real players add vibrato and breath that a five-input model can't separate from colour. What helps next: more notes per instrument (VCSL and VSCO's other folders), and training one network across instruments.

Elsewhere, by hand or from a Mac: Wikimedia Commons (`gather commons`), Musopen and IMSLP recordings marked public domain, Internet Archive items marked CC0 or with the Public Domain Mark, and PDMX scores through `tools/scores`. Freesound's CC0 sounds need an account and an API key. NSynth (CC BY) and the University of Iowa samples (no public-domain statement) stay off the open route.

## Trying it

From the repository's top folder:

```sh
node packages/fieldwork/src/cli.js probe clair
node packages/fieldwork/src/cli.js learn "air choir"
node packages/fieldwork/src/cli.js play ~/Music/MTILT/Fieldwork/studies/open/clair-air-choir-probe.study.json --out ~/Desktop/air-choir.wav
node packages/fieldwork/src/cli.js study path/to/a-sample.wav --demo ~/Desktop/sample-demo.wav
node packages/fieldwork/src/cli.js sources
node packages/fieldwork/src/cli.js fetch vsco2ce
node packages/fieldwork/src/cli.js learn flute sustain --name "VSCO Flute" --check
node packages/fieldwork/src/cli.js gather takes
node packages/fieldwork/src/cli.js export private
```

The page: `python3 tools/serve.py`, then `http://localhost:8000/apps/fieldwork/` in Brave (WebMIDI and the audio worklet need Chromium).

## The page, in the suite's frame

Since December 27 (integration week, branch `ux/fieldwork-lab`) the page sits in the suite's frame (`packages/ui/components/plugin-frame.js`, `docs/UX_MODEL.md`), on the site and in the plugin alike:

- **It opens on a solo violin** (Alex's answer E16, Dec 27): the sample study is *VSCO Solo Violin* (`packages/fieldwork/examples/vsco-solo-violin.study.json`, learned from 30 of VSCO 2 Community Edition's CC0 *Arco Vib* recordings, 113 notes from G3 to C7; it replaced *Clair, Air Choir*), with **Slur** on (`SAMPLE_SETTINGS`), so the phrase slurs its scale into a long note where the learned vibrato (5.4 Hz, 12 cents) shows. *Where it comes from* gives its route (open), what it was learned from and whom it credits (the study's `credits`: Versilian Studios, Sam Gossner and Simon Dalzell, Elan Hickler). The plugin carries the same study, built into its page.
- **The head** names the open study ("VSCO Solo Violin · 113 notes · G3–C7", with a dot while it has changes not kept or exported), a chooser of the studies opened or learned in this visit, and **Open…** for a study file. A file of another kind says what it is and changes nothing; a Menagerie sound offers to open in the Sound lab instead.
- **The status row** says only what the page can tell: on the site, *Input · Sample study* (or Study file, Audio files, Microphone · device while a probe records) and *Output · This browser*; in the plugin and the app, *Input · Host MIDI* and *Output · Host audio*.
- **A field notebook** (the design language, Dec 27): the study is in the middle, where it comes from (route, recordings, listening check, credits) always beside it, and on a wide screen the studies opened here on the other side. On a phone the same parts follow each other, and the head's chooser stands in for the list. Every control is the suite's own part (`packages/ui/components`), over the page's native fields, which keep their ids and values (`form-fields.js`).
- **Hear it**: the suite's transport over a strip: *A phrase*, *Its articulations*, *As Clair*, and, only while the recordings it was learned from are here, *The source* and *The study on its notes* (to compare). Space plays and pauses. Reverse turns the notes around (each still starts with its attack; a slur stays between the same two notes, a swell runs backwards), ping-pong goes there and back; a recording is played backwards. Without a source, the page says "This study has no source recording here" and offers the articulations.
- **Where it was heard**: a tick for each note it learned from, at its pitch, and the same notes as equal buttons in pitch order with a bar for how loud each was. One press plays the note and shows its **sound portrait** (its harmonics and noise, Fieldwork's own drawing, now drawn at the size it is shown). The shape model's explorer is under it.
- **Play the study**: two ribbons, an octave each, around the note it heard most, holding all twelve notes until the set pill says otherwise. The voice bends every note together by up to two semitones, so one note alone bends as it glides; further than that, or with others held, it slurs into the next note. The computer's keyboard and MIDI play it too, and meters show breath, expression, vibrato, slide and bend while they are sent. The drawn piano is gone.
- **Shape it**: the six controls, always in view; the middle is "as heard", and Backspace or the control's menu goes back there.
- **Tabs** for the work on a study: *What it heard* (the words, and the two star scales, each a named group; closeness is asked only when a source is here), *Bring a sound* (where it comes from first, with the route it will take, then files, the sample study, Start over, and the probe folded away with a one-note input check and a level meter before the full sweep), *Sound lab*, and *Keep* (the route again, what travels, exports and the library).
- **Start over asks twice** (Alex's answer E17): the first press arms it, the button reads *Press again to start over* and the foot says so once; it disarms by itself after four seconds (`START_OVER_ARMED_MS`) or when focus leaves it. The second press clears the study and what it was learned from, and the foot offers the sample study again.
- **Keep** is the word for anything kept (Alex, Dec 27): *Keep the study in the suite library* (in the plugin and the app); *Export the study* writes a file.
- **Continue with…**: *Play this study in Menagerie* (on the site a copy opens there in a new tab; in the plugin a copy is kept in the suite library, and Menagerie offers it when it next opens) and *Export the study*.
- **What arrives** (`packages/ui/handoff.js`): a study opens, with "From Menagerie: …" at the top; a Menagerie sound opens the Sound lab with it as the parent ("From Menagerie: Nylon pluck · Breed from it"); a recording from Trace offers to learn a study from it.

## Sound lab

Morph and breed make new sounds out of old ones, which is study work, so Breed and "make sounds from a recording" moved here from Menagerie's tabs (Menagerie keeps playing, and the performance side of a morph). The backend is Menagerie's package, imported, not copied: `apps/fieldwork/lab.mjs` uses `packages/menagerie` (`match.js`, `evolve.js`, `preset.js`, `words.js`), and everything it makes is an ordinary Menagerie preset.

- **Make sounds from a recording.** An audio file (one note, held, works best), its note (or left to be guessed), the effort (quick, good, thorough) and the claim: "This recording is public domain or CC0", its source and why you believe it. The route it will take shows beside the claim; without a reason it stays private. Every engine is tried, the closest four settle longer, and the results come back as cards, closest first. The matching runs in a worker (`apps/fieldwork/work.js`), as Menagerie's does: the site bundles it beside the page (`scripts/sync-apps.mjs`), the plugin carries it as text (`WebUI/build.mjs`, `window.__FIELDWORK_WORK__`).
- **Match this study on the engines.** The open study is the target: played on Menagerie's *study* engine with its six controls, at three notes and two loudnesses (`targetsFromPreset`), then matched the same way. Its sources and route travel with the results.
- **Breed a family.** From one sound: the open study (as a *study* engine sound, its six controls as settings and the study beside it), a sound handed over from Menagerie or opened as a file, or any card. Six members; rate each one to five stars (a named group of buttons per card); **Next generation** keeps the two you liked most and breeds the rest from the ratings (Fieldwork's weights: about 0.2× at one star, 1× at three, 2.2× at five). **Keep the family** saves every member together (a shared `family` facet).
- **Every result can** be heard (on the site), **Continue with Menagerie** (a `menagerie-preset` handoff, or a file in the plugin), **Save as a file**, and **Save in your library**: in the plugin and the app the suite library folder, on the site this browser's storage where Menagerie's page keeps its own sounds, so it appears under Menagerie's "Yours". A member bred from the study can also be **applied to the study** (Undo in the foot), which is how it is heard in the plugin.
- **Hearing results.** On the site, a second processor in `worklet.js` plays Menagerie presets through Menagerie's expressive player. In the plugin and the app, Fieldwork's C++ voice plays studies only, so the lab says plainly that its sounds can't be heard there; saving, handing over and applying still work.
- **Provenance.** A preset made from a private recording, or bred with a private parent, stays private (`inherit` in `preset.js`); the route is on every card and in every confirmation.

## As a plugin and an app

`plugins/fieldwork-dpf` is Fieldwork as an instrument (AU `aumu` `Fldw`, CLAP `com.enkerli.fieldwork`) and a standalone app, on the Take Player's DPF route: LV2, CLAP, VST3 and a JACK app on Linux, CLAP, VST3 and an app on Windows, AU, CLAP, VST3 and Fieldwork.app on the Mac (Apple Silicon), an AUv3 in an app on the iPad. The page is this one, built into one file, with the shell's dialogs for files and buttons that keep a study, or a Sound lab sound, in the suite library. The study plays in C++ (`packages/fieldwork/cpp/FieldworkVoice.hpp`), which `cpp/native.test.js` checks against voice.js sample for sample (within 1e-4 of the peak). The study and its settings are the plugin's state, so a project opens with its sound. Probing a synth stays in the browser page, which has WebMIDI. Its README says what's built where and what isn't tried yet; enkerli-juce's installers take its CI builds once they are on main.

The icon is `packages/ui/icons/fieldwork.svg`: one sound gathered into two routes, a teal path to an open ring (the open model) and an ink path to a closed box (your own). Alex picked it from three drafts on Dec 23.

## Files

| File | What |
|---|---|
| `analyze.js` | Listening: level, YIN pitch, 40 harmonics and eight noise bands every 5 ms; finding notes, legato moves and new attacks |
| `study.js` | A study from listened recordings: zones, envelope, brightness against loudness, vibrato, scoop, glide, inharmonicity |
| `voice.js` | The voice that plays a study (harmonics plus noise, every articulation), offline or in an AudioWorklet; the articulation demo |
| `words.js` | A study in words (sound design lessons) and as a Clair patch |
| `compare.js` | The listening check |
| `catalogue.js` | Entries, the two routes, ratings, merging, the data card |
| `probe-plan.js`, `probe.js` | The probe plan; playing it through Clair offline |
| `learn.js` | Studies from probes; note features for a synth model; a study as a suite library item |
| `net.js`, `articulate.js` | A small network written out in full; the shape model, its fair test against the study's blend |
| `node.js`, `cli.js` | Gathering from folders, takes, the library and Commons; learning, exporting; the `fieldwork` command |

A study saved into the suite library is a `patch` item of format `fieldwork-study`, app `fieldwork` (LIBRARY_SPEC §4), CC0 when every source is open and `NOASSERTION` with `localOnly` otherwise.

## A note on the noise level

The noise bands are measured from the spectrum bins left after the harmonics are taken out. With the page's Hann window and its scaling (a sine of amplitude A peaks at A), white noise of variance σ² gives each bin a mean square of 6σ²/N, so a band's RMS is √(Σ bin² / 3), scaled up for the bins the harmonics took. The voice measures each of its band filters on white noise once, so a band asked for −30 dB gives −30 dB.

## Not done yet

- **Commons from the cloud.** The Commons gatherer is written and its parsing is tested, but the cloud can't reach Commons. On the Mac it runs as written.
- **More from the shape model.** It learns from one study's sources at a time. Next: train it on a whole exported set (`synth-notes.jsonl`) with the synth or instrument as an input, so one network holds several sounds and can move between them.
- **Attack transients.** A hammer or a pluck is noise bands plus an attack colour here; a short sampled residual would be closer.
- **Takes as MIDI-to-sound pairs.** Takes with both `take.mid` and a `main` audio lane are gathered; pairing their notes with their sound for the private synth model is next.
- **Polyphonic sources.** A study listens for one note at a time; chords and pads confuse it.
