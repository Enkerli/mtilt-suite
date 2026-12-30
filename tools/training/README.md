# The training kit

Trains MTILT's two line models from recipes, on a computer of your own. Once it is set up it needs no network and no
language model.

| Model | Learns from | Goes where |
|---|---|---|
| **Open lines** | What `tools/scores/clearances.json` clears: public-domain and CC0 music only. Today that is PDMX's kept scores, OpenScore Lieder and the Mutopia Project's CC0 pieces | May be shared as CC0, crediting its sources where it is shared |
| **Private lines** | Anything gathered: those, O'Neill's and Nottingham | Stays on your computers |

The open model takes public-domain and CC0 music only: the `accepts` list at the top of `clearances.json`. Licensed
music, CC BY included, trains only the private model. A collection of public-domain music can carry a licence of its
own: PDMX's music is public domain or CC0, and the dataset is CC BY 4.0. That licence is the source's `collection`
entry, with a TASL credit (title, author, source, licence). A shared open model is CC0 and gives that credit where it
is shared (its page, README or card), not in its weights or in what it plays. Every open source carries a credit there, Lieder and
Mutopia included, even where its licence asks for none.

Every run lists each piece it learned from, with its licence. Material that doesn't say where it comes from stops the
training.

## Set up the mini PC, once

For Ubuntu Studio on a small machine. It needs about 2 GB of disk, 1 GB of free memory while training and, for this
part only, the network. It downloads the training tools alone, not the whole suite.

```sh
sudo apt install git python3-venv
git clone --depth 1 --filter=blob:none --sparse https://github.com/Enkerli/mtilt-suite ~/mtilt-suite
cd ~/mtilt-suite
git sparse-checkout set tools/scores tools/training
python3 -m venv ~/mtilt-venv
source ~/mtilt-venv/bin/activate
pip install numpy torch --index-url https://download.pytorch.org/whl/cpu --extra-index-url https://pypi.org/simple
```

This takes main, where the kit has lived since `models/open-private-split` was merged (2026-12-29). This PyTorch uses the processor, which is enough: held to
two processor threads, the M1 did as well in 90 seconds (2.324) as with its GPU (2.323).

**The material** travels as one file of about 9 MB, `mtilt-training-material.zip`. On the Mac it is in
`/Users/alex/Documents/Coding/mtilt-suite/build/scores/`. It includes private material, so carry it on a USB key or
over your own network. Then, on the mini PC:

```sh
python tools/training/kit.py unpack path/to/mtilt-training-material.zip
python tools/training/kit.py check
```

`check` ends with "ready", or says what is missing.

## Train

In a new terminal, first:

```sh
cd ~/mtilt-suite && source ~/mtilt-venv/bin/activate
```

Then:

```sh
python tools/training/kit.py train open-lines quick
python tools/training/kit.py train open-lines
python tools/training/kit.py train private-lines
python tools/training/kit.py runs
```

Start with `quick`, 90 seconds. A full run stops by itself once it no longer improves, or after three hours. The M1
needed 9 to 14 minutes; the mini PC's time isn't known yet, and `runs` will show it.

**On a small machine**
- Don't train while recording or playing: both want the processor. `nice -n 19` in front of the command lets everything
  else go first.
- For a lighter model, set `hidden` to 96 in a copy of the recipe. In 90 seconds it reached 2.352 against 2.324, in a
  file less than half the size.

In `runs`, a lower number in the **model** column is better, and it should be well under **patterns**, which is simple
counting. Two runs compare fairly only when their **patterns** numbers match: they were then tested on the same lines.
So the open and private models can't be ranked by these numbers. Your ears decide that.

## Where did it learn that?

```sh
python tools/training/kit.py sources <run>
python tools/training/kit.py sources <run> hensel
```

The list names what taught the model. It can't say which piece led to one note in a line the model plays.

## From private to open

A private model never becomes open. What it learned can't be taken back out of it, and neither can what a model learns
from its output. So an open version is **trained again, from the part of the material that is cleared**.

```sh
python tools/training/kit.py opening <run>
```

This shows how much of the run is cleared and, for the rest, what blocks it and the ways out. For each block, choose one:

1. **Replace it.** Find the same music in a public-domain or CC0 edition. This is often the quickest.
2. **Ask.** Whoever holds the rights can dedicate it to CC0. Keep their answer.
3. **Clear one piece.** Its own page may show CC0 or the Public Domain Mark. For a take: everyone heard in it agrees to
   CC0, and the tune is their own or in the public domain.
4. **Leave it out.** The private model keeps it.

What you clear goes in `tools/scores/clearances.json`, a whole source or a single piece:

```json
{ "source": "takes", "src": "the name that kit.py sources shows", "licence": "CC0-1.0",
  "evidence": "I play alone in it, and the tune is mine", "by": "Alex", "on": "2027-01-10" }
```

A missing or misspelled field stops the training. That file is public, so name a private piece there only once it may be
known. Then:

```sh
python tools/training/kit.py opening <run> recipe
python tools/training/kit.py train private-lines-open
```

Before sharing the result:

- `kit.py sources <run>` lists only what you expect.
- Compare it by ear with the private model, on the same chords. If too much is missing, clear more material.
- Share `model.json` and `model.sources.jsonl` together, so anyone can check.

This shows where the material came from. It isn't legal advice.

## Teaching the open model from a private one

Alex chose teaching by ranking (2026-12-28): the open model writes the lines, a private model only scores them, and
the best-scored lines teach the next open model. No note comes from the private model, only its taste.

```sh
python tools/training/kit.py rank <private run> <open run>
```

The open run writes four lines over the chords of each cleared piece, and the private run keeps the one that surprises it
least. `folk=1` has the private model listen as if to folk tunes, which is the main thing it knows that the open one
doesn't. It writes `ranked-<private run>.jsonl` and the recipe `open-lines-ranked` (open-lines plus that file), and
prints how much the kept lines pleased the private model against all candidates.

The lines stay private until `tools/scores/clearances.json` names the private run under `teachers`, with the evidence.
`rank` prints the entry to fill in. Then `python tools/training/kit.py train open-lines-ranked quick`: the open model
lists the private run among its sources. A taste learned from private material still passes over, so this is a light
grey zone, not a clean one.

Did the taste pass on? Score the plain and the taught open models, and the private teacher, on folk tunes:

```sh
python tools/training/kit.py score <open run> <taught open run> <private run>
```

It tests all of them on the same `folk.jsonl` lines, leaving out any line one of them trained on (for the private model
that leaves the ones it held out). A taught model under the plain one there learned something only the private side
heard.

`kit.py teach` (the private model playing lines itself, with a guard against copying) is kept for the record.
`clearances.json` allows teaching by ranking only, so its lines can't reach the open model.

## On the Mac, beside other work

Run the kit from a worktree of its own, so another task switching the suite folder's branch can't pull the files out
from under a run. The material and the runs can stay in the suite folder:

```sh
cd /Users/alex/Documents/Coding/mtilt-suite
git fetch origin
git worktree add --detach ../mtilt-suite-models origin/main 2>/dev/null || true
cd ../mtilt-suite-models && git checkout -q --detach origin/main
export MTILT_MATERIAL=/Users/alex/Documents/Coding/mtilt-suite/build/scores
export MTILT_RUNS=/Users/alex/Documents/Coding/mtilt-suite/build/training
py=/Users/alex/Documents/Coding/mtilt-suite/build/lines-venv/bin/python
$py tools/training/kit.py check
```

## Hear it

Copy the run's `model.json` to the Mac, then:

```sh
cd /Users/alex/Documents/Coding/mtilt-suite
git fetch origin
git worktree add --detach ../mtilt-suite-models origin/main 2>/dev/null || true
cd ../mtilt-suite-models && git checkout -q --detach origin/main
python3 tools/scores/install.py path/to/model.json name="Open lines, January"
```

GloriArp lists it under *Lines from public-domain scores*.

## Try an idea

Copy a recipe in `recipes/`, give it a new file name, change **one** thing, and train it `quick`:

| Setting | What it does |
|---|---|
| `material` | Which files it learns from. Remove `lieder.jsonl` and it no longer hears any songs |
| `hidden` | The size of its memory. Try 64, then 256, and compare the time as well as the result |
| `seed` | The luck of the draw. Two seeds show how much of a difference is only chance |
| `minutes`, `patience` | How long it may run, and how many steps without progress before it stops |
| `open` | `true` learns only from cleared material, whatever `material` says |

Keep `about` and `source` true: they are for whoever reads the recipe next, you included.

## Add material

A file of lines, one JSON object per line, in the shape `tools/scores/extract.py` describes. Each needs `source` (the
collection) and `src` (the piece); add `licence`, `title` and `composer` when known. Name the file in a recipe's
`material`. A new source is private until `tools/scores/clearances.json` lists it. The kit can't read takes yet: they need a
converter to this shape first.
