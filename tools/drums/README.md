# Drum grooves from the Groove MIDI Dataset

A small model that plays whole-kit grooves in GloriArp's drums mode
("Beats from the Groove dataset"), learned from the
[Groove MIDI Dataset](https://magenta.tensorflow.org/datasets/groove)
(Gillick, Roberts, Engel, Eck and Bamman, 2019; Google LLC, CC BY 4.0):
professional drummers on an electronic kit, with their own timing and loudness.

The trained model is in `models/grooves-gmd.json`, so nothing needs training.
Put it in the suite library (Python 3 only, no PyTorch):

    python3 tools/drums/install.py

## What it learns

A GRU reads a groove a sixteenth at a time. At each step it says, for each of
nine kit pieces (kick, snare, closed hat, open hat, low, mid and high tom,
crash, ride, after Magenta's own mapping), whether it plays, how loud, and how
early or late. The settings ride along at every step: style (the drummers' own
18 labels), whether the bar is a fill, how busy the groove is (the corpus's own
thirds), the position in the bar and the bar in a four-bar phrase. Fills are
placed to end a phrase, which is where GloriArp asks for one.

## Training it again

    curl -LO https://storage.googleapis.com/magentadata/datasets/groove/groove-v1.0.0-midionly.zip
    mkdir -p build/gmd && unzip -q groove-v1.0.0-midionly.zip -d build/gmd
    python3 tools/drums/gmd.py                      # build/drums/grooves.jsonl
    python3 tools/drums/train.py minutes=12 hidden=128

`gmd.py` keeps the 4/4 grooves (1,138 of 1,150) and the dataset's own split.
`train.py` needs PyTorch and NumPy; it stops when held-out grooves stop
improving, prints how it does on them, and puts the model in the suite library
(`install=0` to skip that, `out=` to choose where the file goes).

First run (Dec 21, 3 minutes on a CPU before held-out loss stopped improving):

- hits and silences on held-out grooves cost 0.170 a cell, against 0.287
  guessing from each piece's rate at each step; hit F1 0.72
- real grooves against the model's: hits a bar 17.2 / 15.7; snare on 2 and 4
  42% / 35%; hats or ride on eighths 75% / 82%; kick on the beat 46% / 50%

The model is marked shareable: the dataset is CC BY 4.0, so it can go out
with the credit above.
