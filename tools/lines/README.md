# The line model (first slice)

A small model that writes expressive lines, one note at a time: a drawn shape (a DrawnQurve qurve, or one of
the shapes in `demo.py`), the chords if there are any, and the last notes and breath go in; the next note's
interval, rhythm, articulation and breath come out. Track 3 of [LOCAL_MODEL_START.md](../../docs/LOCAL_MODEL_START.md).

| File | What it does |
|---|---|
| `corpus.mjs` | Writes the generator material: ProgGenie's engine makes 8-bar progressions, Consort's melody generator makes a line over each, with its rhythm style, density, range and variety drawn at random |
| `linemodel.py` | The model: features, the network (one GRU layer of 128, about 110,000 numbers), training, measuring, writing a line, MIDI out |
| `demo.py` | Trains in stages (untrained, generators, then marked takes), measures each on takes it did not train on, and writes lines at each stage as MIDI and as WindCore audio |
| `marked.txt` | The takes Alex marked for learning. Only takes listed here teach the model |
| `measures.py` | Harmony and rhythm in a line as plain numbers: chord tones on strong beats, tensions, notes that resolve by step, syncopation, triplets, variety, density |
| `steer_lines.py` | The chooser: a page on your own computer where you rank four lines a round and the model learns from your order |
| `describe.py` | Words learned from answers: a word as a score over named features of a line, fitted to comparisons ([DESCRIPTORS.md](../../docs/DESCRIPTORS.md)) |
| `ask.py` | The Teach a word page, one for every word: bass lines, melodies, chords, arrangements, tuning and Vane's patches; which is more, the most, is this one, show me, make it more, mix words, and your words in one list |
| `arrangements.mjs`, `arrwords.py` | Arrangement words (smooth, open, busy): four bars set by Consort's arranger for a choir or a sax section, four ways per melody, with sixteen named features of how the parts move together |
| `riffs.py` | The riff writer: a bar or two written by the line model, played again over the chords with variations, approach notes, chord-tone fitting and a twist at the end |
| `groovewords.py` | Bass lines and melodies, all thirty features: the lines' own, the model's surprise, and groove (riff, twist, approach notes, roots on the changes, drive, room) |
| `phrasewords.py` | Phrase words (surprising, predictable): the lines' features plus six about surprise, read from the line model itself (bits per note, in pitch and rhythm) |
| `tunings.mjs`, `tunewords.py` | Tuning words (richer, sweeter): the same progressions in twelve tunings, the suite's adaptive just intonation (packages/theory) among them, with twelve named features |
| `chords.mjs`, `chordwords.py` | Chord words (spicy, smooth, dark): four-chord progressions from ProgGenie and Consort's colours, seasoned plain, as written or with tensions, voiced and sounded, with sixteen named features |

## First results (2026-12-20)

3,000 generator lines (77,081 notes) and the seven marked takes (234 notes). Each take held out in turn;
how long to tune was chosen on the other six only.

| | interval, bits per note | rhythm, bits per note | breath error |
|---|---|---|---|
| Untrained | 4.67 | 3.26 | |
| Generators only | 6.59 | 3.44 | |
| Generators, then the marked takes | **3.41** | **2.51** | 0.163 |
| The marked takes alone | 3.64 | 2.71 | 0.156 |
| Always the average breath | | | 0.177 |

Training on the takes makes the played note 2.4 times likelier for pitch and 1.7 times for rhythm than
guessing. The generators alone are confidently wrong about wind playing (Consort's lines move mostly by
step; the takes run and leap), but starting from them still beats the takes alone. Breath is learned only a
little (8% closer than the average breath): 234 notes are few for it.

## Harmony and rhythm (2026-12-20, later)

Alex asked for harmonic language and rhythmic sophistication. The model now reads, at each note, the chord
sounding and the next one (with how soon it comes), and, when the line has a pulse, where the note falls in
the beat and the bar; with a pulse it writes its rhythm in beats (sixteenths, triplets, dotted values) from a
head of its own. Retrained the same way (each marked take held out in turn):

| | interval, bits per note | rhythm, bits per note | breath error |
|---|---|---|---|
| Untrained | 4.71 | 3.30 | |
| Generators, then the marked takes | 3.77 | **2.45** | **0.153** |
| The marked takes alone | 3.63 | 2.70 | 0.157 |
| Always the average breath | | | 0.177 |

On generator lines it never trained on, over their chords: 1.73 bits for the interval and 1.76 for rhythm in
beats, from 4.7 and 3.3 untrained. Lines it writes over ProgGenie progressions at 100 bpm (40 progressions,
the same shape):

| | chord tones on strong beats | tensions | other notes | resolve by step | syncopation | triplets |
|---|---|---|---|---|---|---|
| Consort's own lines | 90% | 22% | 2% | 63% | 19% | 4% |
| Untrained | 34% | 48% | 15% | 9% | 58% | 14% |
| After the generators | 73% | 31% | 5% | 45% | 25% | 5% |
| After the marked takes | 66% | 32% | 4% | 49% | 25% | 9% |

So it has learned the generators' harmonic language, and the limit is now theirs: Consort's lines are mostly
chord tones and plain rhythms. Richer harmony and rhythm need richer teachers (GloriArp's cells, Alex's own
takes over chords, open corpora once their licences are checked) and the chooser, where a ranking can pull
the model past what the generators know.

## The chooser

`steer_lines.py` serves a page on this computer only. Each round the model writes twelve lines over the drawn
shape and, if asked, a progression from the corpus at a tempo; four are shown, as a piano roll with the
shape, beats, chord symbols and breath, and as audio through WindCore. Rank them; every pair in your order
is a preference, and the model is nudged toward it (direct preference optimization against the model as the
session started, plus a little imitation of the first pick). Two targets, tensions and syncopation, choose
which four of the twelve you hear, without teaching anything by themselves. Everything goes to
`choices.jsonl`; the steered model to `lines-steered.pt`.

A scripted ear that liked tensions and syncopation, 20 rounds, no targets set: the share of tensions in the
lines offered rose from 29% to 46%; syncopation did not move in that time.

## Running it

Needs Node (for the corpus, with the suite's packages built) and Python with torch, numpy and mido; audio
needs a Vane checkout (`vane=`) for WindCore.

```sh
npm run build-packages
node tools/lines/corpus.mjs build/lines/corpus.jsonl count=3000
python3 tools/lines/demo.py corpus=build/lines/corpus.jsonl vane=../Vane out=build/lines/demo patch=<controls.json>
node tools/lines/chords.mjs build/lines/chords.jsonl count=600
node tools/lines/tunings.mjs build/lines/chords.jsonl build/lines/tunings.jsonl
node tools/lines/arrangements.mjs build/lines/corpus.jsonl build/lines/arrangements.jsonl count=400
python3 tools/lines/ask.py model=build/lines/demo/lines-tuned.pt corpus=build/lines/corpus.jsonl vane=../Vane
python3 tools/lines/steer_lines.py model=build/lines/demo/lines-tuned.pt corpus=build/lines/corpus.jsonl words=build/lines/words vane=../Vane patch=<controls.json>
```

`patch=` takes the `fitted.controls.json` that `WindCore/tools/match.py` writes (Vane branch
`local-model/patch-toward-take`); without it WindCore plays its default patch. `qurve=` adds a DrawnQurve
library item (`payload.values`) as one more shape. `epochs=` (generator stage, 4) and `tune=` (most tuning
epochs, 20) set how long each stage trains. About five minutes on four CPU cores.

Outputs in `out=`: `log.txt`, `results.json`, three curves (`curve-*.svg`), `lines-generators.pt` and
`lines-tuned.pt` (the models; private, like the takes they learned from), and `lines/` with each shape at each
stage as `.mid` (breath on CC2) and `.wav`.
