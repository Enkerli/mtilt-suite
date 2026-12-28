# Digital frugality (sobriété numérique)

The suite's models are small on purpose. A musicker should be able to train one on the computer they already have,
read what it holds, carry it to an iPad, a Raspberry Pi or a board, and play it without a network. This page lists
every learned model the suite has, measured by `tools/frugality.mjs`, against one budget.

## The budget

A model that ships with the suite holds at most 250,000 numbers and 1.5 MB on disk; it trains in 30 minutes
or less on a laptop's processor, with no graphics card; it answers a note in a few milliseconds on an iPad or a
Raspberry Pi; and it learned only from material whose licence lets the model be shared, or it stays private.

The numbers and the size are checked by the tests (`node tools/frugality.mjs --check`). Training time is declared
with each model, from its own trainer's notes. Speed on a device is a promise to keep, and is not measured yet.

## The models

<!-- frugality:table -->
| Model | Where | Numbers | On disk | Learned from | Training | Runs on | Budget |
|---|---|---:|---:|---|---|---|---|
| Lines from public-domain scores | GloriArp, Take from | 207,815 | 1.11 MB | PDMX scores by composers who died by 1950 and traditional tunes (CC BY 4.0), OpenScore Lieder and Mutopia (CC0); a private form adds folk collections | best after about 2 minutes on a Mac's processor; stops by itself (20-minute cap) | browser and plugin pages (TypeScript) | within (not shipped) |
| Drum grooves | GloriArp | 79,899 | 435 KB | Groove MIDI Dataset (CC BY 4.0), 887 grooves | 8 minutes at most on a laptop's processor | browser and plugin pages | within |
| Trace's candidate judge | Trace, ensemble tracking | 573 | 5 KB | 142 CC0 Mutopia pieces rendered with CC0 samples | seconds to a minute (train-round.mjs keeps it only if the score rises) | browser, plugin, command line | within |
| Fieldwork's shape model | Fieldwork, each sound study | 3,848 | 31 KB | each study's own recordings (open or private route, kept with the study) | 40 passes, seconds | browser, plugin; C++ on the boards | within |
| Learn once: a groove | Pocket.pd, Together.html | 277 | 1 KB | your own drum loop (the example: the kit's authored fixture) | under a second | Pd vanilla and plugdata (iPad too), any browser, a MIDI file | within |
| Learn once: a breath voice | Breath.pd, Together.html | 108 | 1 KB | one render of the WindCore probe (the example: a synthetic reed) | a few seconds | Pd vanilla and plugdata (iPad too), any browser | within |
<!-- /frugality:table -->

Not in the table, because they hold counts rather than learned weights: GloriArp's cells and what followed what,
ProgGenie's chord-change counts, the taste that Chords for a melody learns from picks, and Consort's roles, which are
rules written as data. Each is a few kilobytes and is read as it is.

## What the budget asks of new work

- **More data, same size.** Widening the PDMX filter adds lines to learn from, not numbers to the model. The
  score-lines trainer already stops once held-out lines stop improving.
- **Learn once, play locally.** Fit on whichever computer is at hand, then carry tables small enough to read in Pd
  ([LEARN_ONCE.md](LEARN_ONCE.md)). The groove and the breath voice are a few hundred numbers each.
- **A rule before a network.** A role as code ([ROLES.md](ROLES.md), "Roles as code") or a counted table is often
  enough, and a musicker can change it with one number.
- **Near the edge:** the score-lines model, at 192 units, is about 208,000 numbers and 1.1 MB as JSON. A larger one
  would need a reason, and a smaller one is worth trying first.

To add a model, add a row to `MODELS` in `tools/frugality.mjs` and regenerate the table:
`node tools/frugality.mjs --markdown`, pasted between the markers above. The tests fail when the table and the
models disagree.
