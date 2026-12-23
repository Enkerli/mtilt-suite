# Trace

December 23, 2026 · branch `trace/first-line` · package `packages/trace` · working name

## In short

Trace turns a recording of one melodic line into a continuous pitch curve: one point every 4 ms, in hertz,
never rounded to a scale. Every scoop, glide, vibrato, fall and slow drift a musicker plays stays in the
curve, to a fraction of a cent. It exports the curve as CSV and JSON (the curve as it is), as a MIDI file that
plays it back (one note per phrase, with pitch bend carrying every cent), and as an SVG drawing.

This is the first, monophonic step. The goal is polyphonic: tracing each line of a vocal ensemble separately
(see *Next: several voices* below).

```sh
node packages/trace/src/cli.js take.wav --preset voice   # writes take.trace.csv, .json, .mid, .svg
node packages/trace/src/cli.js demo trace-demo           # the benchmark's lines as WAVs, with their true curves
node packages/trace/tools/compare.mjs                    # the benchmark (needs librosa for the pYIN column)
```

Presets set the range searched: `any` (28 to 2100 Hz, the default), `voice` (60 to 1400), `bass` (28 to 600),
`sax` (50 to 1300), `lead` (40 to 2600). `--fmin` and `--fmax` set it by hand. A narrower range is faster and
makes octave mistakes rarer.

## How it listens

Three passes, all plain JavaScript with no library (`src/track.js`, `src/viterbi.js`, `src/dsp.js`):

1. **Candidates** (probabilistic YIN, after Mauch and Dixon's pYIN, 2014). Every hop, YIN's normalised
   difference (de Cheveigné and Kawahara, 2002) is read at 100 thresholds, each weighted by a beta
   distribution, so a frame gets a few candidate periods, each with a probability, instead of one hard answer.
2. **The line.** A hidden Markov model over pitch bins 10 cents apart, voiced or silent, decoded by Viterbi:
   a line can only move so fast (40 octaves a second) and tends to stay sounding or silent, so the decoder
   picks the path through the candidates that sounds most like one musicker. The bins only steer the choice:
   each frame keeps its own candidate's exact period, never a bin's centre.
3. **Refinement.** YIN's window has to hold the lowest period allowed, which smears a fast vibrato on a high
   note. So each voiced frame is measured again over three of its own periods, centred on the frame, with the
   window low-passed both ways (nothing moves in time) to keep about six harmonics, and the period is read
   between samples from a parabola. The low-pass matters for strings: a bass string's upper partials are
   stretched sharp, and without it they pulled the curve 6 to 8 cents sharp.

The refinement is what makes the difference at the level of cents: on the test lines it took the share of
frames within 10 cents from 69 to 87% (pYIN alone) to 96 to 99.5%.

## How well it does

### Test lines with a known answer

`src/bench.js` synthesises six phrases from pitch curves written down first, so the right answer is known at
every frame: a voice through moving formants (a, i, o) with scoops, glides, a vibrato that fades in and a
fall; an electric bass (plucked, stretched partials, a sharp attack on each note, a slide), the same bass with
a weak fundamental; a saxophone (bright reed, breath noise, scoops, a 400-cent fall); a synth lead as a
seven-voice detuned saw and as a square (portamento, wide fast vibrato, a trill, a two-octave jump). Each is
scored clean, with white noise at 20 and 10 dB, and in a small room.

| Scene | Condition | Trace | librosa pYIN | Fieldwork YIN | Trace voicing (recall / false alarm) |
|---|---|---|---|---|---|
| voice | clean | 99.7 · 99.5 · 0.2 | 100.0 · 98.7 · 2.6 | 93.9 · 61.6 · 6.2 | 99.7 / 6.5 |
| voice | noise 20 dB | 99.7 · 99.4 · 0.4 | 100.0 · 98.6 · 2.7 | 93.5 · 60.9 · 6.3 | 99.7 / 5.0 |
| voice | noise 10 dB | 99.6 · 99.1 · 1.0 | 99.6 · 97.1 · 2.9 | 77.0 · 51.1 · 5.6 | 99.7 / 1.4 |
| voice | room | 98.1 · 84.8 · 3.4 | 98.8 · 87.3 · 3.8 | 89.7 · 55.9 · 7.4 | 99.4 / 99.3 |
| bass | clean | 98.6 · 95.6 · 1.7 | 97.2 · 57.1 · 9.8 | 93.9 · 70.1 · 6.5 | 99.1 / 10.4 |
| bass | noise 20 dB | 98.6 · 95.7 · 1.7 | 97.2 · 54.0 · 9.9 | 93.7 · 64.4 · 8.1 | 99.1 / 13.0 |
| bass | noise 10 dB | 98.6 · 95.8 · 1.8 | 93.6 · 14.5 · 20.0 | 77.8 · 7.3 · 20.1 | 99.1 / 10.4 |
| bass | room | 97.8 · 91.9 · 1.8 | 97.6 · 53.2 · 9.9 | 92.6 · 63.6 · 8.2 | 98.2 / 96.1 |
| bass-weak | clean | 98.4 · 96.0 · 1.8 | 97.2 · 60.3 · 9.6 | 93.8 · 68.6 · 6.7 | 98.6 / 5.2 |
| bass-weak | noise 20 dB | 98.4 · 96.0 · 1.8 | 97.1 · 58.0 · 9.7 | 93.4 · 65.9 · 7.8 | 98.6 / 5.2 |
| bass-weak | noise 10 dB | 98.4 · 96.0 · 1.9 | 93.3 · 21.5 · 15.7 | 70.6 · 10.9 · 15.8 | 98.6 / 3.9 |
| bass-weak | room | 97.8 · 93.1 · 2.0 | 97.4 · 53.1 · 9.9 | 91.8 · 60.3 · 8.5 | 98.0 / 94.8 |
| sax | clean | 99.7 · 99.5 · 0.1 | 99.3 · 94.9 · 3.3 | 86.8 · 76.5 · 1.4 | 99.7 / 8.1 |
| sax | noise 20 dB | 99.6 · 99.4 · 0.3 | 99.3 · 94.9 · 3.3 | 85.9 · 75.9 · 1.4 | 99.6 / 7.2 |
| sax | noise 10 dB | 99.4 · 98.7 · 0.7 | 99.3 · 95.3 · 3.3 | 75.6 · 70.6 · 1.1 | 99.5 / 1.8 |
| sax | room | 98.9 · 95.2 · 1.7 | 98.0 · 94.7 · 3.3 | 83.2 · 72.5 · 1.7 | 99.6 / 70.3 |
| lead-saw | clean | 99.0 · 98.4 · 1.9 | 94.9 · 71.7 · 1.7 | 84.0 · 62.3 · 2.2 | 100.0 / 11.2 |
| lead-saw | noise 20 dB | 98.9 · 98.1 · 2.0 | 95.6 · 72.6 · 1.9 | 83.6 · 61.9 · 2.2 | 100.0 / 10.2 |
| lead-saw | noise 10 dB | 98.6 · 96.3 · 2.5 | 95.3 · 71.3 · 3.8 | 50.0 · 34.9 · 4.1 | 100.0 / 5.1 |
| lead-saw | room | 91.0 · 71.5 · 4.7 | 89.9 · 64.4 · 1.8 | 74.1 · 53.4 · 2.7 | 96.3 / 99.0 |
| lead-square | clean | 99.0 · 98.7 · 0.1 | 96.6 · 71.7 · 1.3 | 84.9 · 61.7 · 3.2 | 100.0 / 11.2 |
| lead-square | noise 20 dB | 99.0 · 98.5 · 0.5 | 97.5 · 72.3 · 1.6 | 84.7 · 61.6 · 3.2 | 100.0 / 10.2 |
| lead-square | noise 10 dB | 98.8 · 98.3 · 1.7 | 96.8 · 70.7 · 4.2 | 81.7 · 59.5 · 1.7 | 99.8 / 2.0 |
| lead-square | room | 98.0 · 80.1 · 3.4 | 96.1 · 69.3 · 2.0 | 83.3 · 59.8 · 3.4 | 99.4 / 85.7 |

Each cell: share of voiced frames within 50 cents · within 10 cents · median error in cents.

What the table says:

- **Trace keeps the fine detail.** Within 10 cents it stays at 96 to 99.5% everywhere except the room, against
  54 to 99% for librosa's pYIN and 7 to 76% for Fieldwork's YIN. Its median error is under 2 cents in every
  clean and noisy case.
- **Bass is where it gains most**: pYIN's median error on the bass is 10 to 20 cents (the stretched partials
  and the long window), Trace's is under 2.
- **A room is the hard case for everyone.** The reverberation of the note before overlaps the next one, and
  the detuned saw in a room drops to 71% within 10 cents. Close-miked recordings will do better.
- **"False alarm" here is mostly the release and the room's tail**: Trace keeps tracing a note while it
  rings, a few frames past where the test calls it silent. Where noise alone was traced as a note, a
  stretch's median voicing probability now drops it.
- The trills and glides of the synth lead, and an octave in 100 ms, are followed within 25 cents.

### Real recordings (CC0)

From VCSL (Versilian Community Sample Library, CC0), fetched for the test and not committed:

| Recordings | Files | Median pitch against the named note | Frames within a quarter tone of the named note | Vibrato found |
|---|---|---|---|---|
| Tenor saxophone, non-vibrato | 46 | 0.0 cents | 98.4% (sax preset), 99.7% (any) | none |
| Tenor saxophone, vibrato | 19 | 1.9 cents | 99.4% | about 5 Hz, ±8 to ±15 cents |

Agreement with librosa's pYIN on the same frames: a median of 2.5 to 4.5 cents apart, with pYIN putting 84 to
100% of its frames near the named note (it wanders more at attacks and releases). The Đàn tranh (zither) with
pressed vibrato comes out as bends above the plucked note, as it is played. Its glissando does not: several
strings ring together, which is polyphony, and the tracker answers with their common period an octave or more
down. A whistle siren is traced as long as it is louder than the room.

### What it hasn't heard yet

No real solo voice and no real electric bass: VCSL and VSCO 2 CE have neither, and no recording with a known
pitch curve was within reach here. Those need your recordings and your ears (see below).

## Choices kept open

- **Ground truth for "the pitch" of a stretched string** is the fundamental, as a tuner reads it.
- **The voicing** follows pYIN's (sticky by design) plus two guards: frames 55 dB under the loudest are
  silent, and stretches shorter than 20 ms or with a median voicing probability under 0.1 are dropped.
- **MIDI**: one note per phrase, re-struck only where the line moves further than the bend range (±12
  semitones by default, `--bend`), set by RPN 0 at the start, so 0.3-cent steps. A synth that ignores RPN 0
  plays it with its own bend range.

## Licences

The package is CC0, written here with no outside code. The benchmark is synthesised, so it carries no
licence question. pYIN is a published method; librosa (ISC) is only used, optionally, to compare.
Recordings used for tests stay outside the repository.

## Several voices: a first experiment

The goal is tracing each line of a vocal ensemble separately. A first DSP version is in `src/poly.js`
(`trace voices take.wav --voices 3`, which writes a CSV with a column per voice and a MIDI file with a channel
per voice, lowest first):

1. **Several pitches per frame.** A 90 ms spectrum, compressed, is searched for the fundamental whose
   harmonics add up to the most, with Klapuri's weights (2006) so a fundamental gets credit for all its
   harmonics; that voice's harmonics are taken out, each down to what its neighbouring harmonics say it should
   be (the rest belongs to someone else), and the search runs again.
2. **Voices through them.** With the number of voices given and the voices kept in register order, a Viterbi
   search picks which candidate each voice takes, frame by frame, paying for jumps.
3. **Each voice's pitch.** The harmonics no other voice shares are read between bins and divided by their
   number; their weighted median is the voice's pitch.

On a synthesised chorale (`choir()` in the benchmark: each voice its own vowel, vibrato and scoops, so each
true curve is known):

| Ensemble | Lowest voice | Middle voices | Highest voice |
|---|---|---|---|
| Duet (bass, soprano) | 97.6 · 93.6 · 2.2 | | 99.6 · 72.8 · 5.4 |
| Trio (bass, alto, soprano) | 96.5 · 93.0 · 2.4 | alto 96.5 · 62.6 · 6.2 | 88.6 · 62.4 · 6.7 |
| Four parts | 87.7 · 65.9 · 4.7 | tenor 37.6 · 33.2, alto 51.0 · 23.1 | 55.4 · 31.2 · 24.3 |

Each cell: share of the voice's frames within 50 cents · within 10 cents · median error in cents.

What that says:

- **Two and three voices are already usable**, within 50 cents 89 to 100% of the time. The upper voices lose
  fine detail (62 to 73% within 10 cents): a 90 ms window smooths a fast vibrato, and their harmonics meet the
  lower voices' more often.
- **Four parts fail where the tenor doubles the bass.** In this chorale the tenor sits an octave or a twelfth
  above the bass in five chords of six, so every tenor harmonic is also a bass harmonic. The search finds a
  pitch near the tenor's only 43% of the time, and the voice order then shifts the tenor onto the alto. A
  harmonic model alone cannot separate exact doublings.
- It runs at about a third of real time here, and the page doesn't offer it yet.

Next, in order:

1. **Common fate.** Partials of one voice move together (vibrato, scoops, level), and two voices' vibratos
   differ. Following each partial's frequency over time, then grouping partials that move together, is the
   cue that separates doublings; it is how listeners do it.
2. **Shorter windows for high voices**, so their vibrato keeps its detail, and the monophonic refinement run on
   each voice once the others are cancelled.
3. **Recordings with per-singer pitch**: Dagstuhl ChoirSet (CC BY 4.0) has each singer's own microphone and
   pitch curve; the Choral Singing Dataset (CC BY-NC-SA, so private use only) has the same for a choir. A
   learned salience stage (Cuesta and Gómez, 2018 to 2022) is the state of the art for choirs; trained only on
   synthesised and openly licensed material it could stay on the open route.
