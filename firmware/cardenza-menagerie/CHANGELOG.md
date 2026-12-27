# Changelog

`203cli publish` takes a version's release notes from its `## <version>` entry here.

## 0.1.3

- Fixed: the screen and keys could stop answering, with the sound playing on, when a setting changed more than about ten seconds after the one before (with an SD card in, and in the web simulator). The cause is in CardenzaHAL; this version keeps clear of it.

## 0.1.2

- Fixed: in the web simulator the instrument made no sound and seemed frozen (its audio task found no room to start). The audio tasks now start first; a task that cannot start is reported.

## 0.1.1

- USB audio: the Cardenza shows up on the computer as an audio device. Record what it plays straight into a DAW, and play the computer's sound through its speaker. The title line says USB AUDIO while a stream runs.

## 0.1.0

- Fifteen of Menagerie's engines and their presets: subtractive, FM, additive, wavetable, wavesequence, vector, phase distortion, wavefolding, formant, Karplus-Strong, modal, waveguide, PCM, granular and Clair.
- Drift: a held sound wanders around its settings.
- The keys as an isomorphic grid (a semitone to the right, a fourth up a row; z is C3), with octave shift, sustain and four velocities.
- USB MIDI in; CC0 picks the engine, program change the preset.
- Both cores play: six voices for most engines, fewer for the heaviest (wavetable, wavesequence and wavefolding five, Clair four, vector three, additive and granular two).
