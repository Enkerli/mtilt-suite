# The training kit

Trains MTILT's two line models from recipes, on a computer of your own. Once it is set up it needs no network and no
language model.

| Model | Learns from | Goes where |
|---|---|---|
| **Open lines** | Public-domain material only: OpenScore Lieder and the Mutopia Project's CC0 pieces | May be shared |
| **Private lines** | Anything gathered: those two, PDMX, O'Neill's and Nottingham | Stays on your computers |

Every run lists each piece it learned from, with its licence. Material that doesn't say where it comes from stops the
training.

## Set up the mini PC, once

It needs git, Python 3.10 or newer, about 5 GB free and, for this part only, the network.

**Linux** (on Ubuntu or Debian, first `sudo apt install git python3-venv`):

```sh
git clone --depth 1 -b training/kit https://github.com/Enkerli/mtilt-suite ~/mtilt-suite
cd ~/mtilt-suite
python3 -m venv ~/mtilt-venv
~/mtilt-venv/bin/pip install numpy torch --index-url https://download.pytorch.org/whl/cpu --extra-index-url https://pypi.org/simple
source ~/mtilt-venv/bin/activate
```

**Windows** (PowerShell):

```powershell
git clone --depth 1 -b training/kit https://github.com/Enkerli/mtilt-suite $HOME\mtilt-suite
cd $HOME\mtilt-suite
py -m venv $HOME\mtilt-venv
& $HOME\mtilt-venv\Scripts\python.exe -m pip install numpy torch
& $HOME\mtilt-venv\Scripts\Activate.ps1
```

Once `training/kit` is merged, leave out `-b training/kit`. These lines install PyTorch for the processor. With an NVIDIA
card, take the install line from pytorch.org instead; the kit then uses the card by itself.

**The material** travels as one file of about 9 MB, `mtilt-training-material.zip`. On the Mac it is in
`/Users/alex/Documents/Coding/mtilt-suite/build/scores/`. It includes private material, so carry it on a USB key or
over your own network. Then, on the mini PC:

```sh
python tools/training/kit.py unpack path/to/mtilt-training-material.zip
python tools/training/kit.py check
```

`check` ends with "ready", or says what is missing.

## Train

In a new terminal, activate the environment first (the last line of the set-up).

```sh
python tools/training/kit.py train open-lines quick
python tools/training/kit.py train open-lines
python tools/training/kit.py train private-lines
python tools/training/kit.py runs
```

Start with `quick`, 90 seconds. A full run stops by itself once it no longer improves, after 40 minutes at most. If a
run on a slow computer was still improving at 40 minutes, raise `minutes` in its recipe.

In `runs`, a lower number in the **model** column is better, and it should be well under **patterns**, which is simple
counting. Two runs compare fairly only when their **patterns** numbers match: they were then tested on the same lines.
So the open and private models can't be ranked by these numbers. Your ears decide that.

## Where did it learn that?

```sh
python tools/training/kit.py sources <run>
python tools/training/kit.py sources <run> hensel
```

The list names what taught the model. It can't say which piece led to one note in a line the model plays.

## Hear it

Copy the run's `model.json` to the Mac, then:

```sh
cd /Users/alex/Documents/Coding/mtilt-suite
git switch training/kit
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
| `open` | `true` keeps to public-domain sources whatever `material` says |

Keep `about` and `source` true: they are for whoever reads the recipe next, you included.

## Add material

A file of lines, one JSON object per line, in the shape `tools/scores/extract.py` describes. Each needs `source` (the
collection) and `src` (the piece); add `licence`, `title` and `composer` when known. Name the file in a recipe's
`material`. A new source is private until it is added to `OPEN_SOURCES` in `tools/scores/train.py`, which takes public
domain and CC0 only.
