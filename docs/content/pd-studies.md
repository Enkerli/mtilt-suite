# Seven small patches

*[Lire cette page en français](doc.html?p=pd-studies-fr).*

Seven Pd patches, one idea each, that open in [plugdata](https://plugdata.org/) on an iPad, a Mac or a Linux
computer, or in Pd vanilla. Each file stands alone: it needs no connection to the suite, no samples and no
network. Lock the canvas to play, unlock it to change a box, and save a copy of anything you like.

They follow one path, from what makes a timbre to a small band that plays together. Each patch asks for one change
and says what stays fixed, so you can hear exactly what that change does.

## The path

1. **[01 · Family](pd-studies/01-family.pd)** (audio, DSP on). Click a pitch, then switch between A and B while it
   sounds. Only the balance of eight harmonics changes; the pitch, the envelope and the oscillators stay the same.
   That balance is what [Ménagerie](apps/menagerie/) and [Fieldwork](apps/fieldwork/) learn from a sound.
2. **[02 · Two voices](pd-studies/02-two-voices.pd)** (audio). Turn it on, then switch between linked and
   independent. Two tones that move together can be heard as one; a second vibrato tells your ear there are two.
   That ambiguity is what [Trace](apps/trace/) faces with a quartet.
3. **[03 · Destination](pd-studies/03-destination.pd)** (MIDI 1 to 3). Switch between the two routes before you step.
   The rules for the third and for the note that leads in stay fixed; only where the line is going changes. Tap STEP
   no faster than once every 1.2 seconds, or use AUTO.
4. **[04 · Pocket](pd-studies/04-pocket.pd)** (MIDI 10). Change one delay, say the snare by 25 ms, then the same on
   the hat. The pattern and the velocities stay fixed: this is feel, the part of a groove GloriArp keeps from a take.
5. **[05 · Melody](pd-studies/05-melody.pd)** (MIDI 4). Repeat the seed and switch rows. Rows A and C draw from the
   same collection (PCO), A and B from different ones. A pitch written twice gets more chances.
6. **[06 · Follow](pd-studies/06-follow.pd)** (MIDI 1 to 3). Change the four next-chord tickets in one row. Every
   chord's voicing stays fixed; only what follows changes, as in [ProgGenie](apps/proggenie/).
7. **[07 · Together](pd-studies/07-together.pd)** (MIDI 1 to 5 and 10). The band: bass, two guide tones, a lead, the
   bass's pickup and a kit. With the clock off, click RESET (0), SEED (73), then AUTO (1). Replace the minus-one box
   on the right with a plus-one box, reset and reseed: the pickup now reaches the same chord from the other side.

For 07, route channels 1 and 5 to a bass, 2 and 3 to a keys sound, 4 to a lead and 10 to a General MIDI drum kit
(in AUM on an iPad, for instance). One instrument on every channel also shows the logic, though the drums then
play as pitches.

## Your own sound in patch 01

`family.py` turns one steady note into a patch like 01. Render a note from Ménagerie, or record one of your own, as
an uncompressed integer PCM WAV, with reverb, chorus and vibrato off, and a known fundamental. Then, on a computer
with Python 3, for a 220 Hz note at least 520 ms long:

```
python3 family.py note.wav 220 my-family.pd --a 40 --b 420 --window 100
```

Each profile is the balance of the first eight harmonics in a window starting at the given millisecond. Move only
the new `.pd` file to the iPad. Material from private sources stays on your computer; the script keeps no audio.
[Download family.py](pd-studies/family.py).

## What they are, and aren't

The patches use ordinary MIDI notes with whole-number pitches. They don't implement MPE, continuous tuning, voice
separation or the suite's full models: each one isolates a single idea. Their connections and message names were
checked, and the band's MIDI routing was simulated, but they have not yet been played in Pd or plugdata. Try them
at a low monitor level first.

All seven patches and `family.py` are dedicated to the public domain under
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Host applications and source recordings keep their
own terms.

Next steps in the same spirit: [Write a role](apps/write-a-role/) shows any Consort role as Pd, Sonic Pi, MNodes or
Noemi code.
