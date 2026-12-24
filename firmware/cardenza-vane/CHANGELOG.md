# Changelog

`203cli publish` takes a version's release notes from its `## <version>` entry here.

## 0.1.1

- USB audio: the Cardenza shows up on the computer as an audio device. Record what it plays straight into a DAW, and play the computer's sound through its speaker.

## 0.1.0

The first version.

- WindCore, Vane's wind instrument model: a reed on a conical bore, a mouthpiece, tone holes, a mouth that shapes
  vowels and a body, with breath, tonguing and slurs. In float on the ESP32-S3, within a few cents and about a
  decibel of Vane's own.
- Six sounds: WindCore's own, Vane's Attack, Chiffy, Talking Horn (breath opens the mouth) and Sine to Brass (breath
  brightens the bell), and a dry one. Vane's room around them.
- One note at a time on the keys' isomorphic grid: a second key slurs to its note, letting it go slurs back, a
  note after silence is tongued. Four breath levels and a swell.
- Every one of WindCore's 27 controls on the keys, with the sound's own value a key away.
- USB MIDI in: notes, a breath controller (CC 2, CC 11 or pressure, MPE's too), pitch bend, program change.
