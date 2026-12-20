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

## Running it

Needs Node (for the corpus, with the suite's packages built) and Python with torch, numpy and mido; audio
needs a Vane checkout (`vane=`) for WindCore.

```sh
npm run build-packages
node tools/lines/corpus.mjs build/lines/corpus.jsonl count=3000
python3 tools/lines/demo.py corpus=build/lines/corpus.jsonl vane=../Vane out=build/lines/demo patch=<controls.json>
```

`patch=` takes the `fitted.controls.json` that `WindCore/tools/match.py` writes (Vane branch
`local-model/patch-toward-take`); without it WindCore plays its default patch. `qurve=` adds a DrawnQurve
library item (`payload.values`) as one more shape. `epochs=` (generator stage, 4) and `tune=` (most tuning
epochs, 20) set how long each stage trains. About five minutes on four CPU cores.

Outputs in `out=`: `log.txt`, `results.json`, three curves (`curve-*.svg`), `lines-generators.pt` and
`lines-tuned.pt` (the models; private, like the takes they learned from), and `lines/` with each shape at each
stage as `.mid` (breath on CC2) and `.wav`.
