# Lines from public-domain scores

A small model that learns melody and bass lines from public-domain scores, and
plays them in GloriArp over any chords ("Lines from public-domain scores"
under *Take from*). Chosen 2026-12-20 ([LOCAL_MODEL_METHOD.md](../../docs/LOCAL_MODEL_METHOD.md)).

## The corpus

[PDMX](https://arxiv.org/abs/2409.10831) (Long et al., 2024): over 250,000
MusicXML scores that MuseScore users marked Public Domain or CC0, published on
Zenodo under CC BY 4.0. The mark is each uploader's word, so `composers.py`
keeps a score only when its composer died in 1950 or earlier (out of copyright
in Canada, the EU and most life-plus-70 countries), or it says it is
traditional. It also drops scores whose own file disagrees with their page's
licence, and duplicate arrangements. `build/scores/kept.csv` lists every
score with the reason it was kept or left out.

### Widening it (2026-12-27)

`extract.py` reads only PDMX's **rated** unique arrangements by default (the `subset:rated_deduplicated` column,
about 13,000 scores): on Alex's Mac (Dec 27) that kept 2,898 scores by listed composers. `subset=all` reads every
unique arrangement (`subset:deduplicated`, about 102,000): there the composer rule keeps 13,465 of the 77,354
without a licence conflict (17%), 8,158 marked Public Domain and 5,307 marked CC0. Two opt-in routes add more,
under the same open licence:

- **The uploaders' own pieces** (`extract.py … originals=1`): scores marked CC0 and `is_original`, so dedicated by
  the person who wrote them. 6,749 unique scores on Dec 27. They go in as source `pdmx-own`, credited like PDMX.
  A name that Wikidata knows as a musician who died after 1950, or under which anyone is undated, keeps a score out
  even when it says "original", since that usually means a cover.
- **More composers** (`deaths.py`, then `extract.py … deaths=build/scores/deaths.json`): the composer names the list
  doesn't know are looked up on Wikidata (CC0). A name is kept only when everyone Wikidata has under that exact name,
  as a composer, songwriter or musician, died in 1950 or earlier. Only the names are sent; it says how many scores
  they add.

```
cd /Users/alex/Documents/Coding/mtilt-suite
build/lines-venv/bin/python tools/scores/deaths.py build/pdmx
build/lines-venv/bin/python tools/scores/extract.py build/pdmx subset=all originals=1 deaths=build/scores/deaths.json
build/lines-venv/bin/python tools/scores/train.py open=1 name="Scores, open (PDMX widened, Lieder, Mutopia)"
```

`deaths.py` sends 150 names a query. When Wikidata slows everyone down (one query a minute during its outage
on Dec 27), the 2,752 names take about 20 minutes; it waits by itself, saves after every batch, and a rerun picks
up where it stopped. `extract.py … originals=1` works without `deaths=`, or with whatever `deaths.json` holds so far.

A composer written as "NA", "unknown" or the like names nobody: such a score counts as having no listed composer,
and an uploader's own piece under it is still theirs.

Scores marked with the Public Domain Mark and naming no known composer stay out: that is where arrangements of
songs still under copyright gather.

## What the model learns

Each note, from the notes before it, in three steps (`spec.py`): when the next
note comes, the interval to it given the chord where it lands (seen from the
note before, so it learns moves toward chord tones, not keys), and how much of
the gap the note fills. Each line carries four settings, measured on the line
itself: melody or bass, major or minor, how busy and how wide (each in the
corpus's own thirds). A GRU with three heads; GloriArp runs the same network
in TypeScript (`packages/learner/src/scoremodel.ts`), checked against the
trainer number for number.

Repeated notes are held back when it plays (twice as hard after a repeat), and
`train.py` prints how often its lines repeat a note next to how often the real
ones do.

## On the Mac

Everything runs locally: the download, the training and the model. The
corpus is about 450 MB (the table and the MIDI files; the PDFs and MusicXML
are left out). Paste-ready steps are in the task thread; in short:

```
cd /Users/alex/Documents/Coding/mtilt-suite
git switch local-model/first-gain && git pull
mkdir -p build/pdmx && cd build/pdmx
curl -L -o PDMX.csv "https://zenodo.org/records/15571083/files/PDMX.csv?download=1"
curl -L -o mid.tar.gz "https://zenodo.org/records/15571083/files/mid.tar.gz?download=1"
tar -xzf mid.tar.gz
cd ../..
build/lines-venv/bin/python tools/scores/extract.py build/pdmx
build/lines-venv/bin/python tools/scores/train.py
```

`train.py` puts the model in the suite library
(`~/Library/Application Support/MTILT/Library/items`), where GloriArp lists it.

## Folk tunes

`folk.py` adds folk melodies to the same model, marked as folk, so GloriArp
can lean from the scores to the folk tunes (the *Scores ↔ Folk* slider):

- the [Nottingham Music Database](https://abc.sourceforge.net/NMD/) in ABC
  (about 1,000 tunes, with chord symbols; no licence stated), and
- [O'Neill's Music of Ireland](https://trillian.mit.edu/~jc/music/book/ONeills/_1850/Copyright.html)
  (1850 tunes; the ABC transcriptions are GPL, with credit to the O'Neill's Project's transcribers).

`abcread.py` reads the ABC. Jigs and other tunes in 6/8, 9/8 and 12/8 are read
with the dotted quarter as the beat, so their eighths fall on the beat's
thirds (a 12/8 feel when GloriArp plays them over a 4/4 host); `extract.py`
reads PDMX's compound-time scores the same way. Tunes
without chord symbols get chords from their own melody (major, minor or
dominant 7th, every half bar). The model stays on this computer; sharing one
trained on the GPL transcriptions would need that licence's terms.

```
mkdir -p build/folk/nottingham build/folk/oneills
cd build/folk/nottingham && for f in ashover hpps jigs morris playford reelsa-c reelsd-g reelsh-l reelsm-q reelsr-t reelsu-z slip waltzes xmas; do curl -sf -O "https://abc.sourceforge.net/NMD/nmd/$f.txt"; done
cd ../oneills && curl -s https://trillian.mit.edu/~jc/music/book/ONeills/_1850/F/ | grep -o '[0-9]\{4\}-[0-9]\{4\}_[a-z]*\.abc' | sort -u | while read f; do curl -sf -O "https://trillian.mit.edu/~jc/music/book/ONeills/_1850/F/$f"; done
cd ../../..
build/lines-venv/bin/python tools/scores/folk.py build/folk
build/lines-venv/bin/python tools/scores/train.py
```

`train.py` reads `build/scores/lines.jsonl`, `build/scores/lieder.jsonl` and
`build/scores/folk.jsonl` by default, each when it exists.

## Songs: OpenScore Lieder

`lieder.py` adds the [OpenScore Lieder](https://github.com/OpenScore/Lieder)
corpus (CC0; Gotham and Jonas, *The OpenScore Lieder Corpus*, 2021): about
1,350 songs by about 140 composers of the long nineteenth century, a good share
of them women (Fanny Hensel, Clara Schumann, Augusta Holmès, Josephine Lang,
Pauline Viardot, Lili Boulanger, Cécile Chaminade and many more). The sung line
is the melody, the piano's lowest line the bass, and the chords come from
voice and piano together. Songs are kept when their composer died in 1950 or
earlier, by the corpus's own dates. Being CC0, they go into the open model too.

Only the MusicXML files are needed (about 48 MB, not the 840 MB repository):

```
git clone --depth 1 --filter=blob:none --sparse https://github.com/OpenScore/Lieder build/lieder
git -C build/lieder sparse-checkout set --no-cone '/scores/**/*.mxl' '/data/composers.yaml' '/LICENSE.txt'
build/lines-venv/bin/python tools/scores/lieder.py build/lieder
```

First read (Dec 21): 1,255 songs kept, 2,174 lines (1,255 sung melodies, 919
basses); 185 songs left out for other meters or too few notes, 22 for a
composer who died after 1950.

## The Mutopia Project's CC0 pieces

`mutopia.py` adds the [Mutopia Project](https://github.com/MutopiaProject/MutopiaProject)'s pieces whose own
LilyPond header says CC0-1.0, by composers who died by 1950 (Mutopia's `catalog/composers.scm`): 915 pieces,
mostly Baroque to Romantic instrumental music, as 1,073 MIDI files and 1,487 lines (959 melodies, 528 basses).
Pieces under CC BY or CC BY-SA are left out, since credit or share-alike is a licence term. They are on the open
route, so `train.py open=1` trains on them with the Lieder. PDMX is private since 2026-12-24: the open model takes
public-domain and CC0 material only. The [training kit](../training/README.md) is the simplest way to train either.

The MIDI files are kept in the test corpus (2 MB), so the Mac needs no LilyPond:

```
cd /Users/alex/Documents/Coding/mtilt-suite
node tools/test-corpus.mjs fetch mutopia-cc0
build/lines-venv/bin/python tools/scores/mutopia.py lines build/mutopia
build/lines-venv/bin/python tools/scores/train.py open=1 name="Scores, open (Lieder, Mutopia)"
```

To render them again from Mutopia's sources (Linux; LilyPond's PyPI package has no Apple Silicon build):
`python tools/scores/mutopia.py harvest <clone>` with `LILYPOND` set. It reads every file of a piece first
and leaves out any that calls Scheme reaching outside the score, since LilyPond 2.25 has no safe mode.

## A fairer test: composers it never heard

The held-out lines `train.py` reports on are whole scores held out at random,
so the model may have trained on other pieces by the same composer.
`evaluate.py` holds out whole composers instead: they are dealt by surname
(`person_key` in `composers.py`, so PDMX's "bach", Mutopia's "BachJS" and a
Wikidata "johann sebastian bach" are one composer) into five groups, a model trains on four and is tested on the fifth, five
times over (`train.py holdout=composers:K/5`). It reports bits per interval
(how surprised the model is by each real interval; lower is better) against
two baselines on the same intervals: each part's interval frequencies alone,
and pattern counting over the intervals before (a variable-order Markov model,
up to four intervals back, as in IDyOM's long-term model). The model also
hears the rhythm and the chord, which the baselines don't.

```
build/lines-venv/bin/python tools/scores/evaluate.py open=1
```

It takes five short trainings (`minutes=6` each by default), keeps none of the
models, and saves `build/scores/eval/report.json`.

First run, on the songs alone (Dec 21, three minutes a fold on a CPU, 336,865
held-out intervals): the model 2.39 bits, pattern counting 3.67, frequencies
alone 3.86. Each fold landed between 2.33 and 2.46 for the model.

## Staying on the beat

When the model plays, a note starts on the beat, on a sixteenth or on a
triplet eighth, and within one beat only one of the two, so a line never
drifts off the beat (`spec.onset_allowed`, `onsetAllowed` in GloriArp).

## Without the download

`fixture.py` writes a few made-up two-part pieces in PDMX's shape, to try the
pipeline end to end (they prove the plumbing, never the music):

```
python3 tools/scores/fixture.py build/scores-test/pdmx
python3 tools/scores/extract.py build/scores-test/pdmx out=build/scores-test/lines.jsonl
python3 tools/scores/train.py lines=build/scores-test/lines.jsonl out=build/scores-test/score-lines.json minutes=0.5 hidden=32 install=0
```

The tiny model in `packages/learner/src/fixtures/` was made this way, for the tests.


Training stops by itself once held-out lines stop improving for 3,000 steps
(`patience=`), and keeps the best weights it saw; `minutes=` is only the most
it will run. On Alex's Mac (Dec 20) both models were best after about two
minutes and only got worse after that, so the later 23 minutes were wasted.

## Shape, side by side, morphing

GloriArp shows what each line does (`lineanalysis.ts`), offers three lines
side by side, morphs from one kept line toward another, and leans the model
toward principles of melody (leaps turning back, a phrase arch, chord tones on
the beats, motifs returning) as nudges on its choices (`scoremodel.ts`,
`shape` and `morph`). These are concepts from music theory and music
psychology, not material: nothing is copied from any source.

## Steering, next

In GloriArp, **Keep take** and **Not this one** are choice records: each names
the line by everything that makes it (model, part, seed, length, chords), so
it can be played again and set against the others. *Save these choices* keeps
them in the suite library. With a few dozen, the next step tunes the model
toward what you kept (preference tuning, as in NotaGen's), and a fixed set of
prompts compares the tuned and untuned models.
