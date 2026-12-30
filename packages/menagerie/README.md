# Menagerie (`@enkerli/menagerie`)

A multi-engine synth whose presets are modelled from open and private recordings, and that morph and evolve. CC0.

| File | What |
|---|---|
| `src/dsp.js` | envelopes, the TPT filter, band-limited oscillators, delay lines, wavetables built by inverse FFT |
| `src/engine.js` | the voice contract, parameters and their 0–1 places, the host (poly or mono legato), offline rendering |
| `src/engines/` | seventeen engines: subtractive, FM, additive, wavetable, wavesequence, vector, phase distortion, wavefolding, formant, Karplus-Strong, modal, waveguide wind, PCM, granular, Clair, a Fieldwork study, WindCore (Vane's wind model, `packages/windcore`) |
| `src/features.js` | listening with the note known; colour per part of the note, its movement, level, noise, stretch |
| `src/match.js` | targets from recordings, studies or presets; the search per engine; the concordance check |
| `src/preset.js` | presets with sources, route (open or private), lineage, fit, loudness trim; library items (`kind: preset`; older `patch` items still read) |
| `src/morph.js` | glides, blends, bridges across engines, the live morph player |
| `src/evolve.js` | mutation, crossover, next generation from stars, drift |
| `src/words.js` | a preset in plain words |
| `src/player.js` | the expressive player: MPE, breath, legato and glide, the pedal, a tuning (`cpp/MenageriePlayer.hpp` the same in C++) |
| `src/play.js` | how a preset plays (voices, mode, glide, what expression does) and the controller's settings, with defaults per engine and preset |
| `src/tunings.js` | built-in tunings and Scala files as 128 pitches |
| `src/sounds.js` | the sounds as a musicker chooses them: function (bass, lead, keys, pad…) and kind, whether breath plays them, each engine's main controls (the plugin's macros), the first sound, a study as a sound |
| `src/takes.js` | recorded takes: a MIDI file read with every controller, thinned, and a cursor that keeps a take's place when the sound changes |
| `src/cli.js` | `menagerie engines · render · match · morph · evolve · drift · sampler · check` |

The page is `apps/menagerie`; patterns that morph and evolve are in `packages/learner/src/patternmorph.ts`. The whole picture, what was tried and what's next: [docs/MENAGERIE.md](../../docs/MENAGERIE.md).
