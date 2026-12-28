# Trace

December 23, 2026 · merged to main (PR 199), newer work on branch `trace/roundtrip` · package `packages/trace`

## In short

Trace turns a recording of one melodic line into a continuous pitch curve: one point every 4 ms, in hertz,
never rounded to a scale. Every scoop, glide, vibrato, fall and slow drift a musicker plays stays in the
curve, to a fraction of a cent. It exports the curve as CSV and JSON (the curve as it is), as an MPE MIDI file
that plays it back on Vane, Clair, Menagerie or any MPE synth (a note where the line steps, bends carrying
every cent), and as an SVG drawing. In the plug-in and the app, *Keep as a take* puts the line in the suite's
takes, where the Take Player plays it into a host.

It also traces every voice of a small ensemble (`trace voices`) and names its chords with each voice's
pitch in cents; it can be corrected, and learns settings from corrections and from material whose answer is
known.

```sh
node packages/trace/src/cli.js take.wav --preset voice   # writes take.trace.csv, .json, .mid, .svg
node packages/trace/src/cli.js demo trace-demo           # the benchmark's lines as WAVs, with their true curves
node packages/trace/tools/compare.mjs                    # the benchmark (needs librosa for the pYIN column)
node packages/trace/tools/roundtrip.mjs                  # trace, play the MIDI on suite synths, trace again, compare
node packages/trace/src/cli.js voices quartet.wav --voices 4   # every voice, and the chords with their voicings
node packages/trace/src/cli.js train folder/ --middle-c C3 --out tenor.json   # learn settings from named notes
```

Presets set the range searched: `any` (28 to 2100 Hz, the default), `voice` (60 to 1400), `bass` (28 to 600),
`sax` (50 to 1300), `lead` (40 to 2600). `--fmin` and `--fmax` set it by hand. A narrower range is faster and
makes octave mistakes rarer.

## How it listens

Three passes, all plain JavaScript with no library. Since 2026-12-27 they live in the suite's one pitch package,
`packages/pitch` (`src/track.js`, `src/viterbi.js`, `src/dsp.js`), which Fieldwork listens with too; Trace's
`src/track.js` and `src/dsp.js` pass them on:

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

Real electric basses, CC0 since 2026-12-23 ([Growlybass, Swagbass, Fashionbass](../packages/fieldwork/sources/test-corpus.json),
Karoryfer Samples), first round robin, forte (`named-notes.mjs --any-case --only _f_rr1`):

| Recordings | Files | Median pitch against the sounding note | Frames within a quarter tone |
|---|---|---|---|
| Growlybass, Squier Jazz, roundwounds, E1 to E♭4 | 14 | −0.4 cents | 100% |
| Swagbass, old flatwounds, A0 to F♯4 | 20 | 4.0 cents | 95.8% |
| Fashionbass, tuned in fifths down to F♯0, neck pickup | 19 | 2.3 cents | 75.2% |

Growlybass and Swagbass name their notes an octave above what sounds (`--middle-c C5`); Fieldwork's fetch
moves them by ear. The misses are octaves on the lowest notes: Fashionbass's A0 and F♯0 (27.5 and 23 Hz, under
the bass range's floor of 28 Hz), its A♭1, D1, D2 and F2, and Swagbass's fretted A2 late in the note, where the
fundamental fades under the second harmonic. Four of these notes (the first 0.9 s) are kept in the test corpus
and tested (`src/real.test.js`).

### Real part-writing (CC0 scores)

`tools/score-bench.mjs` takes the CC0 scores of the test corpus (Mutopia editions rendered to MIDI; licences
read per piece), sings each voice with a known pitch curve (`bench.fromScore`) and traces them together. Unlike
the benchmark's progressions, these have the voices crossing, doubling, resting, moving in passing notes and
suspensions. First 12 seconds of each:

| Score | Parts | Voices, lowest first (within 50 · 10 cents) | Chord names | Voicings |
|---|---|---|---|---|
| Tallis, If ye love me | 4 | 99 · 82, 70 · 46, 50 · 37, 42 · 30 | 70% | 7% |
| Bach, O Haupt voll Blut und Wunden | 4 | 98 · 89, 86 · 79, 77 · 58, 86 · 65 | 90% | 59% |
| Bach, BWV 269 | 4 | 90 · 80, 84 · 78, 82 · 65, 83 · 71 | 86% | 70% |
| Bach, BWV 347 | 4 | 90 · 81, 69 · 58, 72 · 54, 85 · 78 | 78% | 51% |
| Gibbons, The Silver Swan | 5 | 59 · 52, 48 · 39, 32 · 16, 30 · 25, 51 · 41 | 47% | 17% |
| Morley, O Mistress Mine (sung line over a plucked keyboard part, mono tracker) | 1 | 99 · 87 (alone 100 · 100) | | |

"Chord names" is the share of time Trace's name for the chord is the score's; "voicings", the share where
every pitch is the score's to the nearest semitone. With drums under them (`--drums 0.6`) the chorales drop to
54 to 86 within 50 per voice and 55 to 67% of chord names, and the five-part Gibbons falls apart (0 to 50).
Played as reeds (`--kind sax`) the chorales stay about the same; Tallis's upper voices fall to 42 and 33.

What that says: the bass is found nearly always; in the chorales, inner and upper voices are mostly right, and
chord names hold three times out of four or better. Tallis is harder than Bach because his alto and soprano
sit within a few notes of each other and cross, and the voices are kept in register order. Five voices from
real writing are where the sax section was: about half. Score in hand, these are the cases to work on.

### Real instruments, and a judge trained on open scores

`src/sampled.js` plays score lines on real recorded instruments, VCSL's CC0 notes: a Steinway B, a tenor
saxophone and a saxello. Each recorded note is traced alone first (the mono tracker is within a cent or two
on such notes), so its own pitch curve, vibrato and drift included, is the truth; a score's note is played
from the nearest recorded note, resampled by the small ratio between them, and its truth is that note's curve
times the same ratio. The sound is a real reed's and a real piano's strings, inharmonicity and all.

`tools/poly-eval.mjs` scores the ensemble tracker on 20 pieces of material, each voice against its truth:
the corpus's five CC0 scores (four SATB, Gibbons's five parts) sung by the synthetic choir, on the Steinway
and on the saxophones; rich piano chords, four and five notes; a five-part sax soli; and the benchmark's
quartet and sax section. `--record` keeps the scores in `packages/trace/eval/poly-scores.json` and adds a line
to `eval/history.jsonl`; `poly-eval.test.js` fails if the quick items (material in the repository) drop more
than 5 points below what was recorded.

What it showed: the lines found hold the right pitches 70 to 96% of the time, but voices were handed the
wrong ones, mostly a reed's leftover harmonics (three and five times a lower voice's pitch) above the real
top voice. Rules that set those aside also set aside a choir's real twelfths, so each candidate is now judged
by a small network (`src/candmodel.js`, 30 numbers per pitch per moment, one hidden layer) trained by
`tools/train-cands.mjs` on 111 other CC0 Mutopia pieces, each sung, played on the Steinway and on the saxes
(about a million examples; the evaluation's pieces left out). Held-out accuracy 85%.

| Over the 20 pieces | Within 50 cents | Within 10 cents | Weakest voice | Chord names | Voicings |
|---|---|---|---|---|---|
| Rules only | 58% | 45% | 45% | 57% | 30% |
| With the trained judge | 63% | 49% | 48% | 69% | 34% |

Where it helped most: chorales on real saxophones (O Haupt 43 to 70% within 50, Tallis 46 to 73, chord names
52–58 to 88%), the chorales on the Steinway (58–66 to 71–73), BWV 269 sung (85 to 92, every chord named).
Where it lost: held block chords, the five-note piano chords (42 to 31) and the five-part sax soli (18 to
15), which the training music, all moving counterpoint, didn't have. The same instruments' timbres are in
training and evaluation (different music), so the numbers say more about part-writing than about new
instruments.

Run it: `node tools/test-corpus.mjs fetch mutopia-cc0`, VCSL from Fieldwork's fetch (or `VCSL_DIR`), then
`node packages/trace/tools/poly-eval.mjs` (about 8 minutes), `train-cands.mjs collect --pieces 120` and
`train-cands.mjs train` to train again.

### Training rounds

One command runs a whole round, on any machine with Node and git (no GPU, no cloud service):

```sh
node packages/trace/tools/train-round.mjs --pieces 40 --jobs 4 --commit
```

It fetches what it needs if it isn't there (the Mutopia CC0 scores; VCSL's CC0 notes, as a sparse clone of
only the folders used, into `build/vcsl`), plays `--pieces` more CC0 pieces not played before, five ways each
(sung, Steinway, saxophones, and the piece's own chords held on the Steinway and the saxes), `--jobs` at a time,
trains a new judge on everything gathered so far (`build/trace-cands/`, kept between rounds), scores it on the
20 evaluation pieces and keeps it only if it does better: the mean of within 50 cents, within 10, chord names
and voicings rises, and within 50 cents doesn't fall. A kept judge replaces `src/models/cands.js` and the
recorded scores; `--commit` commits them on the branch checked out, `--push` pushes too. Every round, kept or
not, is a line in `build/trace-rounds/rounds.jsonl` and a `report.md` in its own folder. Exit code 0 kept, 3
not better, 1 failed. A round of 40 pieces takes about half an hour on four cores; the folder grows by about
5 MB per 40 pieces.

On a machine kept for it, from cron: a checkout outside a folder macOS protects (such as Documents), on a branch
of its own (`git switch -C trace/rounds origin/main`, then `git push -u origin trace/rounds` once), with
git able to push for `--push`:

```sh
# every Sunday at 3:00; cron doesn't know where node is, so its full path is written in
( crontab -l 2>/dev/null; echo "0 3 * * 0 cd $HOME/mtilt-suite && $(command -v node) packages/trace/tools/train-round.mjs --pieces 40 --jobs 4 --commit --push >> build/trace-rounds/cron.log 2>&1" ) | crontab -
```

### Voices hidden on another voice's harmonics (sung ensembles)

Looking at where the 20-piece test's errors come from: in the choral pieces, a voice sitting an octave, a
twelfth or two octaves above another was lost 52 to 91% of the time (Tallis sung: 91%), and the first search
held it as a line only 4 to 9% of the time. Taking out the lower voice took the upper one with it, and a stray
line a few dozen cents beside a real voice took its place (85% of Tallis's frames had one).

Two separation-style answers were tried (`src/separate.js`):

1. **Each voice's own tone colour**, learned over the surrounding second in sixth-octave bands, so only what it
   predicts is taken out of a shared harmonic. No gain: two partials on one frequency beat within a frame, so
   the shared harmonic can come out softer than the lower voice alone, and loudness can't split them. Dropped
   (it's in the branch's history).
2. **Where the shared harmonics sit** (`findHidden`, kept). Two singers never move exactly together: each has
   their own vibrato and drift. A lower voice's free harmonics sit on its series to a fraction of a cent, while
   those an upper voice shares are pulled off it, all the same way. Measured: about 10 cents for the synthetic
   choir (none for the same voice alone), 4 cents on the recorded saxophones (half a cent alone), nothing on the
   piano. Where the pull holds for 80 ms or more, the upper voice is added as a candidate, its pitch read from
   those same harmonics, and the voices are chosen again; a candidate within 80 cents of a stronger one counts
   for little, so strays beside a voice stop taking the hidden voice's place.

It helps singers and hurts block chords (a piano's held chords and the sax soli, where the voices found first
are often wrong and the pull comes from beating instead), so it's a setting, not the default:
`trace voices take.wav --voices 4 --sung`, or `{ preset: "sung" }` in code (`ENSEMBLE_PRESETS`).

`tools/choir-eval.mjs` sings each CC0 score in full, as a trio (lowest three voices) and as a duet (outer
voices), with nothing needed outside the repository:

| Synthetic choir, within 50 · 10 cents | Default | `--sung` |
|---|---|---|
| Full (five scores and the benchmark quartet) | 77 · 64% | 80 · 69% |
| Trios | 82 · 72% | 88 · 80% |
| Duets | 93 · 87% | 95 · 89% |

On the 20-piece test, `--sung` gives within 50 cents 64% (63), within 10 51% (49), chord names 69% (70) and
voicings 43% (35). Sung: Tallis 62 to 69 (voicings 0 to 47%), Gibbons 48 to 59, BWV 347 80 to 86 (voicings 60 to
90%); O Haupt and BWV 269 dip 2 points. Saxes: BWV 347 73 to 80, Tallis 70 to 65. Block chords: five-note piano
chords 40 to 31, sax soli 21 to 17. The synthetic choir's vibratos are independent by design; a real choir's
should be too, but no recording with per-singer pitch has been tried yet.

### Real singing with a known curve (to run on a Mac)

`tools/voice-eval.mjs` scores Trace on two openly licensed sets that carry a pitch curve per singer. They live on
Zenodo, which the cloud setup can't reach, so they are fetched and scored on a Mac, and only the scores come
back (`eval/voice-scores.json`, `eval/voice-history.jsonl`); the recordings stay in `build/voice-data`:

- **vocadito** (CC BY 4.0, 58.5 MB): 40 solo excerpts, 29 singers, seven languages; the curve is pYIN's, corrected
  by hand in Tony.
- **Choral Singing Dataset** (CC BY-NC 4.0, 1.1 GB): three a cappella pieces, 16 singers (four per part), each on
  their own microphone with their own curve. Each singer is a solo test; one singer from each part, mixed, is a
  real vocal quartet with a known curve per voice, traced with the default settings and with `sung`.

```
node packages/trace/tools/voice-eval.mjs fetch            # both sets, checked against Zenodo's md5
node packages/trace/tools/voice-eval.mjs list             # what was found
node packages/trace/tools/voice-eval.mjs run --record     # Markdown tables; scores written to eval/
```

Scores are on the reference's own frames (as mir_eval does): within 50, 10 and 5 cents, octave errors, voicing,
and for quartets, beside each voice's own score, how often some traced voice holds each sung pitch (a voice
handed the wrong line, told apart from a pitch never found). Fieldwork's YIN runs beside Trace as a floor, and
librosa's pYIN with `--pyin`; both references start from pYIN, which gives it a head start.

First run, 28 December 2026 (Alex's Mac; quartets on each piece's first 30 seconds):

| Test | Trace, within 50 · 10 cents | Median error | Voicing recall · false alarm | Fieldwork YIN, within 50 · 10 |
|---|---|---|---|---|
| Solo singers (vocadito, 40) | 97.8 · 84.3 | 2.7 cents | 98.7 · 22.0 | 88.7 · 54.6 |
| Choir singers alone (48) | 98.6 · 90.5 | 1.6 cents | 99.7 · 12.9 | 94.1 · 74.8 |

| Real quartets (12) | Each voice, within 50 · 10 | Bass · tenor · alto · soprano | Any voice holds the pitch | Traced pitches that are sung |
|---|---|---|---|---|
| Default | 70.4 · 50.8 | 74 · 71 · 70 · 67 | 77.5 | 78.6 |
| `sung` | 73.5 · 53.1 | 76 · 77 · 75 · 66 | 80.0 | 72.1 |

What it says:

- **Solo pitch holds up**: octave errors are 0.2% or less and the median error is under 3 cents. Within 10 cents
  is lower than on synthetic lines (84 to 91% against 96 to 99.5); the references are pYIN's curves, so part of
  that gap may be the reference's own smoothing rather than Trace's error (not yet told apart: `--pyin` would show it).
- **Voicing is the solo weakness**: Trace keeps sounding where the singer has stopped (breaths, consonants, the
  ends of notes) on 22% of vocadito's silent frames. The choir singers' 13% is partly the other singers heard on
  their microphones.
- **One choir track disagrees with its reference** (Niño Dios, tenor 3: 71% within 50 for Trace, 68% for YIN, while
  every other singer is at 97 to 99%): most likely the reference, not the tracker.
- **Quartets**: real singers land near the synthetic choir within 50 cents (70 to 74 against 77 to 80) and lower
  within 10 (51 to 53 against 64 to 69). About 7 points are pitches found but handed to the wrong voice; the rest
  are never found. The soprano is weakest. Niño Dios is hardest (55 to 64 per voice; the other two pieces 70 to
  88). `sung` helps the tenor and alto (+5 to +6) but keeps voices sounding through a singer's rests: per-voice false
  alarms rise from about 20% to 45%, and the share of traced pitches that are sung falls from 79 to 72%.

Other sets looked at and left aside: Dagstuhl ChoirSet (CC BY-NC-SA, 5.1 GB, hand-corrected curves on the larynx
microphones only), Cantoría (CC BY-NC, curves from pYIN and CREPE uncorrected), the Erkomaishvili recordings
(CC BY-NC, host unreachable from the cloud), MIR-1K (no open licence).

Without a known answer, the test corpus lists public-domain recordings to listen to and trace, fetched on a
Mac (`node tools/test-corpus.mjs fetch --mac`): the U.S. Navy Band Sea Chanters singing *Eternal Father* a
cappella (a modern, clean choir), the Peerless and Columbia quartets (1914, 1905), the Six Brown Brothers'
saxophone sextet (1914), the U.S. Army Chorus, and an 1894 solo voice. Your own recordings and your ears are still the real test (see below).

## Choices kept open

- **Ground truth for "the pitch" of a stretched string** is the fundamental, as a tuner reads it.
- **The voicing** follows pYIN's (sticky by design) plus two guards: frames 55 dB under the loudest are
  silent, and stretches shorter than 20 ms or with a median voicing probability under 0.1 are dropped.
- **MIDI** is MPE (member channels 2 to 16, announced at the start, each bending ±48 semitones, so 0.6-cent
  steps): a channel per note, so notes can overlap and voices can share a file. A note starts where the line
  steps (its typical place over the next moment differs from the last, on two time scales, so vibrato never
  counts and a trill does) or re-attacks (a quick climb of 8 dB from a dip); scoops, glides, falls and vibrato
  stay bends. `--one-channel` writes the older form (one channel, the bend range from `--bend`).

## Playing it on a synth

The MIDI file is the suite's notes (`src/notes.js`: key, bend curve, pressure from the level), written as MPE
(`toMpe`). Read back, it reproduces the traced curve within a cent. Vane and Clair read MPE already;
Menagerie now does too (its host keeps each channel's bend range, bend and pressure, page and C++ alike), and
its borrowed Clair voice, which had bent as if ±2 so wider bends wrapped, now bends ±48.

The roundtrip (`tools/roundtrip.mjs`) traces a line, writes its MPE file, plays the file on Menagerie's engines
and on Clair offline (the plugins' own code), traces what they play, and compares the two curves:

| Line | Menagerie FM | Menagerie Subtractive | Menagerie Formant | Clair (MPE) |
|---|---|---|---|---|
| voice | 96.0 · 99.8 · 0.9 | 95.8 · 99.9 · 1.4 | 94.4 · 100.0 · 2.2 | 80.3 · 99.1 · 4.0 |
| bass | 93.1 · 98.9 · 0.5 | 94.1 · 99.4 · 1.2 | 96.8 · 99.4 · 1.4 | 85.2 · 96.8 · 2.2 |
| sax | 93.5 · 99.9 · 0.6 | 92.5 · 99.8 · 1.2 | 91.0 · 99.3 · 2.1 | 79.2 · 97.6 · 3.6 |
| synth lead (saw) | 86.0 · 95.5 · 1.2 | 85.1 · 95.4 · 1.8 | 79.9 · 94.8 · 3.1 | 64.5 · 92.7 · 5.0 |

Each cell: within 10 cents · within 50 cents · median cents, where both curves sound (the second trace missed
under 2.5% of the first's frames). What's lost is mostly the synth's: Clair smooths pitch moves (its own
glide), so a trill loses detail; Subtractive's default adds a sub-octave, which the trace rightly follows, so
the roundtrip turns it off. Vane is a JUCE plug-in and isn't in the roundtrip; playing the file on it is a step
to try in a host.

## Noisier material

`noisyScenes()` puts drums under a line (a kit as loud as the sax, a kick under every bass phrase, a lead in a
room), has a second singer join a sung line softly for two notes, or adds hiss. YIN alone did worst where a
second sound shares the line's moment: its best period is then neither sound's (two voices a third apart repeat
together only at a common low pitch, about two octaves and a third down). So the tracker now also listens to
the spectrum (`src/salience.js`): each pitch is scored by the harmonics it explains, after Klapuri (2006), on a
whitened spectrum; YIN's candidates are reweighted by it and it carries half the pitch evidence. Clean lines are
unchanged (the benchmark above is with it).

| Noisier scene | Trace | YIN alone |
|---|---|---|
| Saxophone over drums (drums as loud as the sax) | 88.6 · 79.2 · 1.0 | 64.8 · 63.4 · 0.8 |
| Electric bass over drums (the kick under every phrase) | 61.9 · 41.8 · 8.1 | 61.5 · 41.7 · 7.9 |
| Synth lead over drums, in a room | 90.4 · 72.2 · 4.6 | 75.1 · 65.3 · 4.0 |
| Solo voice, a second voice joining softly for two notes | 81.6 · 63.8 · 0.6 | 59.0 · 58.3 · 0.6 |
| Solo voice, hiss 15 dB under it | 99.7 · 99.2 · 0.6 | 99.7 · 99.2 · 0.6 |

(Within 50 · within 10 · median cents.) A bass under a kick drum is still weak: the kick is a low pitched thump
in the bass's own range. Separating harmonic from percussive sound first (median filtering) was tried and
dropped: it gained 5 points there and cost clean leads as much.

## Several voices, one line at a time

`src/ensemble.js` (the default of `trace voices` now; `--frames` keeps the first way, below) works over the
whole recording at once:

1. A harmonic salience map over time (Klapuri's weights, on a whitened spectrum, harmonics counted up to 5 kHz
   so a low voice gets credit as far up as a high one) is searched for the most present continuous line: a
   Viterbi path that pays for every cent it moves, so it follows one voice through vibrato and glides.
2. That line's harmonics are taken out of every frame, each down to what its neighbours say is its own, as wide
   as vibrato spreads a high harmonic. Then the next line, held away from lines already found, two more lines
   than voices asked for.
3. Voices are kept in register order through the lines found (the first way's assignment); a line at a whole
   multiple of a stronger one at the same moment (a leftover harmonic, or a real doubling) counts for less.
4. Each voice is refined from its own harmonics, leaving out those another voice shares.

| Ensemble | Lowest | | | | Highest |
|---|---|---|---|---|---|
| Chorale, four parts (was 88 · 38 · 51 · 55) | 97 · 89 | 100 · 95 | 91 · 77 | 83 · 68 | |
| Close-harmony quartet (Cmaj7 Am9 Dm7 G13 Cmaj9 A♭7♯11 C6/9) | 98 · 87 | 97 · 80 | 76 · 69 | 72 · 66 | |
| Same quartet over drums | 84 · 79 | 82 · 69 | 74 · 67 | 86 · 78 | |
| Sax section, five parts (Dm9 G13 Cmaj9 A7♭9 D♭9♯11 C6/9) | 48 · 44 | 67 · 49 | 16 · 1 | 26 · 6 | 41 · 39 |

Each cell: within 50 · within 10 cents, per voice. Duets and trios: 98 to 100 within 50, 86 to 95 within 10.
Sung quartets are usable; the five saxes, bright reeds packed into an octave and a half, are not yet: the bass
is found, but leftover harmonics take the inner voices' places.

## Chords and voicings

`src/chords.js` cuts the voices where any of them starts a note and reads each stretch as a chord: each voice's
pitch (the median of the stretch's middle), lowest first, with its cents from equal temperament; a name from
the pitch classes (triads to thirteenths and altered dominants, a fifth or a ninth allowed missing, rootless,
slash over another bass); and each voice's interval above the root in cents, with the simple ratio it's nearest
when within 12 cents. `trace voices` prints them and writes `.chords.csv`:

```
0.00–0.96  C         C3 −1¢ · G3 +2¢ (3/2 +1) · E4 −4¢ (5/4 +11) · C5 −1¢ (1/1)
3.26–4.03  G         G2 −4¢ · G3 −2¢ (1/1 +1) · D4 −1¢ (3/2) · B4 +0¢
```

The names are right where the voices are: 5 of 7 in the close-harmony quartet, where the two misses come from
a voice traced wrong, not from the naming.

## The page

*27 December 2026, branch `ux/trace-editor` (integration week; docs/UX_MODEL.md).* The page (apps/trace) opens as a
plugin in the suite's frame, the same on the site, in the plug-in and in the app:

- **Head**: Trace's icon and name, the open line ("Saxophone test line · 4.3 s · 3 phrases", a dot once it has
  corrections), the source chooser (*Open a recording…*, *Test line*, and in the plug-in *Record the track*) and
  *Continue with…*. **Status row**: on the site *Input · the file or test line*, *Output · this browser*; in the
  plug-in *Input · the track* (with how many seconds it holds), then *Level*, a meter of what reaches the plug-in
  (the RMS as a bar, the peak as a tick and in words, "clip" at 0 dBFS; measured by `core/TraceCore.hpp` on the
  audio thread and sent at most 20 times a second while it moves), *Output · passes audio through*, *Clock · host*.
  The site opens files and test lines only, so it has no input to meter.
- **After a trace** (in the suite's design language since 27 December 2026): first **hearing** it, with the suite's
  transport (reverse, ping-pong and forward, over the recording and the line alike; the lit direction plays and
  pauses, Space does too, Shift-Space starts over), *Recording / Trace / Both* (which opens on what the musicker
  chose last, kept in the browser and, in the plug-in, with the host's project), *Only the passage*, *Loop*, and
  what was found ("3 phrases · from D4 to A5"). Then **the line**, in Trace's colour, with its readout and the view
  buttons in a bar above it; the **phrases**, each a button on a strip where it falls in the line (press one to make
  it the passage without correcting anything, press it again to hear it; Left and Right go from one to the next); and
  **Correct a passage**, beside the line on a wide screen.
- **Choosing a passage without dragging**: the curve's cursor owns its focus. Left and Right move it by a
  hundredth of the view, rounded to 1, 2 or 5 (Shift: a tenth), so the steps follow the zoom: 50 ms with a 4 s line
  in view, 10 ms with 1 s, never under 1 ms; the curve's help says the step in use. + and − zoom at the cursor,
  Home and End go to the ends, Enter reads the time, hertz and pitch out once, `[` and `]` set
  the start and end. The passage is also a slider with two ends, each with a value field in seconds and
  steppers, and *Start at the cursor* and *End at the cursor* do the same; so do two single taps on the curve, or a drag with Shift or *Drag to mark*. The ends can meet and never
  cross, and the page explains the 20 ms minimum (shorter marks are taken as stray taps).
- **Correcting**: an octave lower or higher, nothing sounds, something sounds, or *This pitch* typed as hertz or
  a note with cents ("A4 −15"). *Hear the change* loops the passage with 0.3 s either side and lets you switch
  *Recording / Before / After* at the same place; *Apply to this line* keeps it, *Cancel* or Escape drops it;
  *Undo* (or Ctrl/Cmd-Z) puts the line back and keeps the zoom. *Drag to mark* goes back off after Apply or
  Undo unless pinned. *Learn settings for future lines* is separate, and names the settings in use.
- **What it heard**, read against *Lines behind it*. By default it is **the set's pitch classes**: Trace has no key or scale
  of its own, so the set is the pitch classes the line dwells on (each voiced frame counts for its nearest
  equal-tempered class; a class holding at least 3% of the voiced time is in, so a passing glide or grace note is
  not), listed from the one it dwells on most. There is a line behind the curve for every pitch in view:
  solid for the set, dashed for the rest, the most-dwelt one heavier; the cursor reads the nearest note of the set and the cents from it; the words say how often the line
  sits within 10 cents of one (a reading, not a grade). The set is a button that names it
  and opens the pitch-class ring, to choose another, and the musicker can go back with *From the line*; a new line brings its own set. The other references:
  all twelve semitones (equal temperament), cents above a drone, or none. A test line's true pitch is drawn wide
  and dashed, and labelled.
- **Tracking settings** (what it is, the range in hertz, *Trace again*, learned settings) sit in a disclosure after the
  result. **Export** (MIDI, CSV, JSON, SVG, *Keep as a take* in the plug-in) and *Continue with…* (*Play this line
  in Menagerie*, *Practise these bars in Practice*, as MPE MIDI) use the range chosen in the strip: the whole
  line, or the passage cut to start at 0 s. Each confirms in the frame's foot with the file and its kind; in
  the plug-in, *Continue with…* keeps a copy in the suite library, which the other piece offers when it next opens
  (docs/UX_MODEL.md, "Carrying a thing to another piece").

Tests: apps/trace/page.test.js (the audit's release test by keys and taps), apps/trace/editor.test.js,
plugins/trace-dpf/page/page.test.mjs (the page in the plug-in).

## Corrections and learning

- **Fixing a trace** (`src/hints.js`): mark a stretch and say what the line does there: a pitch, an octave lower
  or higher, nothing sounding, something sounding. The line is traced again with its evidence bent to that, so
  the fix joins the rest smoothly and the pitch inside it is still measured from the sound. On the sung line
  with a second voice, two pitch hints take YIN alone from 59 to 95% within 50 cents. The page and the plug-in
  have it: choose a passage (see *The page*), say what it is there, preview, then *Apply to this line*.
- **Profiles** (`src/learn.js`): a small JSON of settings for one kind of source, which anyone can read.
  *From material whose answer is known*, `trace train` tries the settings that matter (salience share, the
  threshold prior, the refinement's harmonics, the voicing guards), one at a time, keeping what traces the
  examples best: the benchmark, the noisier scenes, and folders of notes named by pitch, such as VCSL and VSCO
  2 CE (CC0). On eight VCSL tenor notes, the sax line and the sax over drums it moved two settings and gained a
  little (0.914 to 0.920), as expected where it is already near the top. *From corrections*, `trace learn` (and
  *Learn settings for future lines* on the page) moves one setting a step per kind of fix, writing each lesson in words:
  an octave fixed narrows the range, a stretch marked silent makes voicing stricter, a pitch moved a few
  semitones (another voice taken for the line) gives the spectrum more weight.

## Next

1. **Five voices and inner voices**: common fate (partials of one voice move together; two voices' vibratos
   differ) as the grouping cue, which is what the sax section needs. `--sung` uses it for voices hidden on
   another's harmonics; block chords still need something else (they have no vibrato to go by).
2. **Your recordings**: a real voice, an electric bass, a quartet; your fixes on them are the first training
   material that isn't synthesised or a single note.
3. **Recordings with per-singer pitch** (Dagstuhl ChoirSet, CC BY 4.0) to measure the ensemble tracker on real
   choirs, and possibly a learned salience trained only on open material.
4. **Chords on the page** and in the plug-in (the CLI has them).

## Licences

The package is CC0, written here with no outside code. The benchmark is synthesised, so it carries no
licence question. pYIN is a published method; librosa (ISC) is only used, optionally, to compare.
Recordings used for tests stay outside the repository, except four short CC0 bass notes and six small CC0 score files in the test corpus (`packages/fieldwork/sources/test-corpus/`).

## Several voices, the first way (frame by frame)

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

What came next is in *Several voices, one line at a time*, above. The first way's own next steps were:

1. **Common fate.** Partials of one voice move together (vibrato, scoops, level), and two voices' vibratos
   differ. Following each partial's frequency over time, then grouping partials that move together, is the
   cue that separates doublings; it is how listeners do it.
2. **Shorter windows for high voices**, so their vibrato keeps its detail, and the monophonic refinement run on
   each voice once the others are cancelled.
3. **Recordings with per-singer pitch**: Dagstuhl ChoirSet (CC BY 4.0) has each singer's own microphone and
   pitch curve; the Choral Singing Dataset (CC BY-NC-SA, so private use only) has the same for a choir. A
   learned salience stage (Cuesta and Gómez, 2018 to 2022) is the state of the art for choirs; trained only on
   synthesised and openly licensed material it could stay on the open route.
