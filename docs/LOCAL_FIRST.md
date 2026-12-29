# Local first: MTILT with as little model usage as possible

*Plan, 2026-12-24. Asked for by Alex as « sobriété numérique »: do as much as possible on the Mac, use large
language models as little as possible, and make the development itself learnable. "Checked" below means run or
read on Alex's Mac that day. Everything else is taken from the suite's own documents. Alex's decisions of the same day are in §9.*

## In short

- **MTILT already runs without a language model.** No code in this repo calls one. The dependence is in
  *development*: who writes, looks up, ports and tunes.
- **Training is already local and small.** The line models train in 9 to 14 minutes on the M1. The first 90 seconds
  give about 92% of the gain.
- **The biggest saving is in long sessions.** Rereading context outweighs writing by about 385 to 1 (§1).
- **What makes Alex independent is opening the engines' choices**: roles, costs, feels and training recipes as files
  and sliders, with the result heard and seen at once. Roles are most of the way there and show the pattern.
- **The first lessons can use what exists.** `packages/fieldwork/src/net.js` is a whole neural network, written out
  in plain JavaScript, that trains in a second or two in a page.

## 1. Where the model usage goes

Checked: token counts from the Claude Code sessions stored on this Mac for the coding folders, July to December 2026.
They include some projects outside MTILT, and leave out sessions run elsewhere.

| | |
|---|---|
| Model turns | about 15,800 |
| Text written by the model | 14 million tokens |
| Context reread along the way | 5,390 million tokens, about 340,000 a turn |
| Commands that only read or searched files | about 7,500, the largest group |
| One-off Python scripts | about 3,400, most of them never kept |

So the order of savings is:

1. **Short sessions, one job each.** This changes no code and saves the most.
2. **Lookups by command, not by conversation.**
3. **Keep the scripts.** A check written twice belongs in `tools/`.
4. **Fewer jobs that need a model at all** (§3 onward).

## 2. What already runs offline, without a model

| Piece | State |
|---|---|
| The test suite | Checked, no network: 4,129 tests pass in 67 s **with Node 22**. It doesn't start with the Mac's Node 20.15 (§6) |
| Training line models, open and private | Checked: `tools/scores/train.py`; the corpora are already in `build/scores` |
| Lines from marked takes, the chooser, Teach a word | `tools/lines` (`demo.py`, `steer_lines.py`, `ask.py`); needs the Vane checkout for sound |
| Drum grooves | The trained model ships. Retraining needs one download (the corpus isn't in `build/`) |
| Sound studies | `packages/fieldwork`: listen, learn, play, export, in Node or the page |
| GloriArp style models from your clips | `tools/build-all-models.sh`, `msuite style learn` |
| Taste learned from picks | Consort, ProgGenie and GloriArp choice records |
| The web apps | `python3 tools/serve.py`. Checked: no published app's `index.html` loads anything from another site |
| The command line | `msuite`: chords, rhythms, progressions, arranging, sound; `--explain` and `--trace` say why |
| The site's text | `docs/site.md`, then `npm run build-site` |
| Comparing by ear | `tools/listen` |
| Installing built plugins | `mac-install` and `ipad-install` in enkerli-juce |

**What still needs the network:** `npm install`, git submodules, corpora, GitHub (Windows and Linux builds,
publishing), and clean builds of six DPF plugin targets. Those fetch `clap-wrapper` from its moving `next` branch, so a
clean build can also change without anyone changing MTILT.

## 3. What could be converted

Size follows PLAN_2027 §1: by what the work touches.

| Today, often done with a model | Instead | Work needed | Size |
|---|---|---|---|
| "Is everything all right?" | `npm run doctor`: Node version, built packages, copies in step, disk space, corpora, models | One script joining checks that mostly exist | Small |
| "Where is…, what does… do?" | [INVENTORY](INVENTORY.md), plus `msuite where <word>` over docs and exports | A plain text index | Small |
| Starting and comparing trainings | A recipe file and one command (§4) | Built: `tools/training` | Done |
| A new **role** for a part | A JSON file | The validator exists (`readRole`). Missing: an Import button, a folder to read from | Small |
| New **feels** and **sections** | Same pattern as roles | Schema, validator, move the tables out of `perform.ts` and `section.ts` | Medium |
| Tuning how Consort chooses | Sliders over named costs, saved as a taste file | `TECH_COST` in `search.ts` becomes data; `--model taste.json` already loads learned weights | Medium |
| **Spices** and melody habits | Their numbers as data | The technique behind each spice stays code | Medium |
| A new curation **word** | Already local: Teach a word | None | Done |
| Porting tables to C++ | Generate them, as `packages/codegen` and the ProgGenie tables do | One generator per engine | Medium |
| Porting *algorithms* to C++ or a device | Still skilled work; the test vectors say when it is right | None that removes it | Limit |

**File format.** Stay with JSON: the library, schemas and validators already use it. Give every file an `about` and a
`source` in plain words, as roles have. Errors name the field, as `readRole` does. Every file can be opened by the page
that uses it, and every page can save one.

**Rule for deciding.** Open a setting when its effect can be heard or seen straight away. A file with 200 unexplained
numbers is no more independent than code.

## 4. Training the two models

### Now

The [training kit](../tools/training/README.md) trains both from recipe files, on the Mac or the mini PC, offline:

```sh
python tools/training/kit.py train open-lines quick
python tools/training/kit.py train open-lines
python tools/training/kit.py train private-lines
python tools/training/kit.py runs
```

The open model learns from public-domain material only (OpenScore Lieder and Mutopia's CC0 pieces, 3,661 lines). The
private one learns from anything (9,833 lines), and both list every piece they learned from.

These figures come from the earlier open model, which also had PDMX:

| Checked | Bits per interval (lower is better) |
|---|---|
| Counting patterns, no neural network | 3.147 |
| With PDMX, after 90 seconds | 2.167 |
| With PDMX, full run of 14 minutes (Dec 20) | 2.087 |

The first public-domain-only run, 90 seconds, reached 2.323 against 3.374 for pattern counting. It was tested on
other lines, so it doesn't compare with the table.

Work with 90-second runs, and do a full run only for a model you mean to keep. Leave the device setting alone: the
M1's GPU did 2,423 steps in 90 seconds and its processor 1,869.

### Missing pieces

1. **A mark on takes.** 7 phrases are marked for learning, in a text file. None of the 19 takes in
   `~/Music/MTILT/Takes` has a mark, and the take schema has no field for one. Add `learn` (off by default) and a
   switch in the Take Player. The private model grows from this more than from any code.
2. **A trainer for Fieldwork's exports.** Fieldwork can write `synth-notes.jsonl` and `symbolic.jsonl`, but nothing
   trains on them yet.
3. **More public-domain material.** Leaving PDMX out costs the open model its largest source. John Chambers' ABC
   transcriptions of old printed collections are the next candidate: PLAN_2027 §3.1.1 lists them as unrestricted, to be
   checked book by book, and `abcread.py` already reads ABC.

### Not worth it for now

- **The 20-million-parameter student and its teacher** ([MTILT_MODEL_PLAN](MTILT_MODEL_PLAN.md)). They wait for about
  three hours of recorded exchanges. The present networks are about 1 MB and already beat pattern counting.
- **A local language model for coding.** Ollama is installed with no models. With 16 GB of memory and 15 GB of free
  disk, only small ones fit, and scripts answer the frequent questions with less energy. It is worth one trial on a
  real, small job once the disk has room.

## 5. Making the development learnable

Bret Victor's *Learnable Programming* (2012) asks an environment to let people **read the vocabulary, follow the flow,
see the state, create by reacting** and **create by abstracting**. Live reloading alone isn't enough.

| Principle | MTILT already has | To add |
|---|---|---|
| Read the vocabulary | `about` on roles and spices; the glossary | Point at any setting and get its words, unit and a sound |
| Follow the flow | Traces with the technique, the runner-up and what decided | Step through an arrangement, note by note |
| See the state | The trace, as a log | Every candidate drawn on the staff, with its costs as bars |
| Create by reacting | Consort's versions, the choosers | Change a cost and hear the same phrase, before and after |
| Create by abstracting | Roles, recipes | Begin with one fixed example, turn one number into a slider, then name it and save it as a file |

### The lessons

Each is one offline page with something to hear, the real code beside it, and one change to make. They follow
[TRAINING_PLAN](TRAINING_PLAN.md): do it first, explain it after. Nothing is scored.

1. **Write a role.** Change `E(3,8)` in a bass role and hear it. Then save the file: that is a contribution to MTILT.
2. **Why that note?** One chord change in Consort, all candidates visible, costs on sliders.
3. **Watch a network learn.** `net.js` learns one sound while the page draws its weights, its error and its guess, and
   plays it. A time slider goes back through the training.
4. **What the line model expects.** At each note, the probabilities for the next interval; pick another and carry on.
5. **Open or private.** Add or remove a corpus, train for 90 seconds, listen to both and read where each came from.
6. **Teach it a word.** Teach a word, with what the word now means shown as named features.
7. **Prove a change.** Break one rule, watch a test vector fail, and fix it.
8. **From TypeScript to C++.** One small function in both, side by side, on the same vectors.

Lessons 1 to 3 come first: their engines exist and run in a page. Lesson 2 is also the "how Consort thinks" explainer
that PLAN_2027 wants for January, so it isn't extra work.

## 6. Order of work

**Step 0. Make the ground solid.**

- Install a current Node. The tests were checked with 22.24:

  ```sh
  brew install node@22
  echo 'export PATH="/opt/homebrew/opt/node@22/bin:$PATH"' >> ~/.zshrc
  exec zsh
  cd /Users/alex/Documents/Coding/mtilt-suite && npm test
  ```

- Expect four failures: the `SuiteLibrary.hpp` copies in midicurator-plugin, progression-studio-plugin and
  rnd-companion differ from this repo's, and DrawnQurve's is missing. `tools/library-copies.test.mjs` gives the copy
  commands. Two more files couldn't run in the restricted shell used for this check (`bridge.test.ts` needs a local
  port, `csp.test.mjs` timed out), so their state is unknown.
- Pin `clap-wrapper` to a commit in the six places that ask for `next`.
- Free some disk: 15 GB is left, 99% used. `build/pdmx` (2.3 GB) is needed only to extract the scores again; training
  reads the 22 MB file made from it.

**Step 1. Doctor and recipes.** The recipes are built (`tools/training`). Next: `npm run doctor`, and the `learn` mark on
takes.
*Done when* Alex retrains both models and compares them with the last ones without opening a session.

**Step 2. Open Consort.** Role files with an Import button, then the costs as data with sliders.
*Done when* Alex adds a role and a taste by ear, with no code.

**Step 3. Lessons 1 to 3.** *Done when* someone other than Alex gets through lesson 1 unaided.

**Step 4. A month mostly without a model.** Write down each time one was needed and why. That list, not this document,
decides what to convert next.

Steps 1 to 3 involve writing code. If a model helps, give each item its own short session with a one-page brief.
A role file, a recipe or a lesson's text is good work to do by hand.

## 7. When a model is still used

- One job per session, stated with the files involved and how to tell it is done. Then close it.
- Ask for a tool, a test or a file format, not for the answer to a question that will come back.
- Try `npm run doctor`, the inventory and a text search first.
- Use a smaller model for mechanical work.
- End with a commit and, if needed, a brief in `docs/handoff/`. Don't keep a session open as a memory.
- Prefer finishing over adding: each new plugin or firmware is one more thing to keep building.

## 8. Limits

- **Some work stays skilled:** new algorithms, C++ and firmware performance, plugin hosts, signing. Tests can say when
  it is right, but they don't write it.
- **Opening settings has a cost.** Each file format needs a version, a validator and care for old files.
- **More choices can make a tool harder.** Defaults must stay good for people who never open a file.
- **The private model is limited by takes,** not by computing.
- **Ears and people don't convert.** Listening remains the bottleneck PLAN_2027 describes, and it uses no model.

## 9. Decided (Alex, 2026-12-24)

1. **The open model learns from public-domain material only, for now.** CC0 counts, as a dedication to the public
   domain. CC BY doesn't, so PDMX is private. So is any retraining on the Groove MIDI Dataset: the drum model that
   ships with the suite keeps its credit and stays apart from the open model.
   *Changed 2026-12-28, Alex: "Keep PDMX, credited". The open line model takes CC BY 4.0 material with a credit, so
   PDMX teaches it and a shared model credits PDMX. It is the `accepts` list of `tools/scores/clearances.json`.*
   *Changed again 2026-12-29, Alex: "The content should be Public Domain, which is the case with PDMX." Licensed
   content stays out; a CC licence on a collection of public-domain works is followed with a TASL credit at the root,
   "not in the model itself or in its outputs". So the open model takes public-domain and CC0 music only, PDMX's kept
   scores among it, and is itself CC0, crediting PDMX where it is shared. Nothing it learned from had to go.*
2. **The private model can learn from anything, and must trace its sources.** The way from private to open is to clear
   material, piece by piece if needed, and train again. A private model is never relabelled
   ([how](../tools/training/README.md#from-private-to-open)).
3. **Consort is the first engine to open.**
4. **Alex tests the lessons first,** then looks for other people once there are results.
5. **Most training will run on a mini PC,** a small Bosgame with Ubuntu Studio. Neither it nor the Mac is at hand yet, so work until then is preparation.
