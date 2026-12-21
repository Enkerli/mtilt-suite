# Words on what the models learned: cheesy, muddy, meandering, all in

*Plan, 2026-12-21. Alex: "For motif curation and model training, we should probably use some word labels similar
to the ones we were trying to use before. Including neutral and negative labels like 'cheesy', 'muddy', 'childish',
'meandering', 'sombre', 'unsettled', etc. … I could rate some patterns as 'cheesier' than others and use such ratings
to decrease the cheesiness… or go 'all in' and create something really cheesy, so cheesy that it's good. (Besides,
I've noticed that a cheesy melody could serve a cool arrangement and that much of the full context can enhance the
flavour of just about any musicking material.)"*

## In short

- **A word is a direction in what a model has learned**, fitted to Alex's comparisons, not a weighting of measures I
  picked. The first round of words ([DESCRIPTORS.md](DESCRIPTORS.md)) failed because each word could only mean
  something on my feature lists ([LOCAL_MODEL_METHOD.md](LOCAL_MODEL_METHOD.md)). The score line model and the drum
  model now learn from real music, so their inner state holds what real lines and grooves share.
- **Two things per answer: how much, and whether it works.** "So cheesy it's good" is a lot of cheese that works.
  Each word gets an amount (from "cheesier than" comparisons) and, separately, whether that amount works here.
- **A label belongs to a piece in a context.** The same melody over its chords alone, or inside an arrangement, is
  two answers. The context is saved with the answer, and a word can learn that context changes it.
- **Steering runs from less to all in.** One slider per word: less of it, as the model plays, more, and all in
  (past anything rated so far). First by choosing among many candidates, then by nudging each note as it is played.
- **Checked only against Alex's own answers**, on comparisons held back from fitting, against a version built on
  the named measures, and by listening blind to less, as is, more and all in. No scripted raters this time.

## Built: cheesy in GloriArp (2026-12-21)

Alex picked cheesy to start. In GloriArp, with *Lines from public-domain scores* playing, the word box under the
theory sliders has:

- **This line is** *not cheesy*, *a bit*, *very* or *all in*: an amount said of the line playing.
- **Does this much work here?** *No*, *Yes*, *So cheesy it's good*: kept apart from the amount.
- **Most cheesy** and **Least cheesy** on each of the three lines *Offer three* shows: two comparisons each.
- **Steer**, from *less* to *all in*: GloriArp plays 10 lines (20 for all in), reads each in the model's terms,
  and plays the one at the slider's place along the word. The line's record names the word and the place.
- Under them, what the word has learned: how many answers, how many answers held back it guessed right (each left
  out in turn; half is chance), what goes with the word in the analysis, and its guess for the line playing.

The word field takes any word; the suite's list (`words.ts`) offers cheesy, meandering, childish, sombre,
unsettled and the others said of lines, in English or French. Each word keeps its own answers. Answers are word
choices in the suite's choice format, saved with the session and with *Save these choices*, with the line each was
said of, so the word can be fitted again on a newer model.

Code: `packages/learner/src/wordmodel.ts` (reading a line, fitting, held-back check, explaining, picking along
the word), and the score model now reads a line as it plays it (`read: true`), which costs almost nothing. Steering
20 lines of 16 bars takes under a second with a full-size model.

The test in `wordmodel.test.ts` uses a made-up listener (cheesy as "high"), so it proves the plumbing only. Whether
cheesy works is for Alex's answers to show.

## Meandering, and hints (2026-12-21)

Alex: meandering is "probably more about 'leaving and not coming back' than just 'surprising'." So each reading
now also measures leaving and coming back, pass by pass:

- in the model's terms: how near its state comes again to where it has been (four notes back or more), and how
  far its state ends from where it started;
- in the notes: time spent more than a fourth away from the opening register, how far the last note is from the
  first, how many pitches of the first half come back in the second, and how far the line drifts.

A word can be told what it is mostly about (*Mostly about* in GloriArp): *leaving and not coming back*, or *how
surprising it is to the model*. Those measures are pulled toward zero ten times less, so they can carry the word
with fewer answers, as answers about features are worth more than examples (Raghavan, Madani and Jones, 2006).
The answers still decide which way the word goes and how much the rest counts. Meandering starts with Alex's
hint; any word can take one or drop it.

## Grooves (2026-12-21)

Alex asked for groove terms. With *Beats from the Groove dataset* playing (drums mode), GloriArp has the same word
box for grooves: say how much a groove has the word, whether that much works, pick the most and least of three,
and steer from less to all in (10 grooves, 20 for all in).

The drum model reads a groove a sixteenth at a time (`packages/learner/src/drumwords.ts`): the average of its
inner state and its state at the end of each bar, how surprised it was by which pieces played and which didn't,
and the groove's feel as heard, with Feel applied (how early or late the kick, the snare and the hats sit, how much
the timing and the loudness vary, how much louder the beats are), and how busy and syncopated it is.

The terms offered are laid back, pushing, driving, stiff, tight, loose, heavy, light, busy, sparse, swung and
straight, with the suite's words said of grooves (funky, cheesy, unsettled, inspiring, muddy); any other word is
welcome. *Mostly about* can point a word at its feel, at how busy it is, or at how surprising it is to the model;
none is set in advance, since which a term is about is for Alex to say. Groove answers are kept apart from line
answers, even for the same word.

## What a word is made of

For each line (or groove), three things the model already computes:

1. **Its learned state.** The score model's GRU reads the line note by note; the average of its state over the
   line, and its state at the end, describe the line in the model's own terms (192 numbers). The drum model does
   the same per bar.
2. **How surprising it is to the model**, note by note: the bits per interval the composer test now reports, as a
   curve. Very low surprise throughout may go with "cheesy" or "childish"; high surprise that never settles may go
   with "meandering" or "unsettled". These are guesses for Alex's answers to confirm or not, not definitions.
3. **The analysis GloriArp already shows** (density, leaps and returns, syncopation, chord tones, motifs). It is
   kept for explaining a word ("cheesier lines here tend to land on chord tones on the beat"), never for fitting it.

A word's score is a weighted sum over (1) and (2), pulled toward zero so that a few answers make no strong
claims, fitted by Bradley-Terry to "which is more X" answers, as in the first round. The difference is what it is
fitted on.

## The answers

| Question | Saved as | Teaches |
|---|---|---|
| Which is cheesier? (two, or the most of three) | a comparison, with both items and the context | the amount |
| Is this cheesy? Not at all / a bit / very / all in | a rating | the amount, and where "all in" sits |
| Does it work, this cheesy, here? | yes / no / so much it's good | whether that amount works in that context |
| "Too many leaps", "less like a nursery rhyme" | a remark in Alex's words, kept as written | a hint to check against later answers, and a new question to ask |

The ecosystem task makes Take Player the place to label library items, and defines the label format in the
library (branch `ecosystem/map`). This side reads labels from there and needs, per answer: the item or items,
the word, the kind of answer above, the context (the item alone over its chords, with a groove, in an arrangement,
named by library item), when, and who. Answers stay private to the musicker, like the rest of their library.

A word's definition in the glossary can then carry its examples: the items Alex rated most and least cheesy, and
the ones that were "so cheesy it's good".

## Steering

- **Choosing among candidates** (works now, on both models): play many lines or grooves, score each for the word,
  and offer the ones at the slider's place. "All in" offers ones beyond the highest Alex has rated, and says so.
- **Nudging each note** (next): because the score is a weighted sum over the model's state, each candidate next
  note can be scored by how it moves the line along the word, and the sampler leans that way, as the theory nudges
  do now. That reaches "all in" without generating hundreds of lines.
- **Tuning the model** (later): when there are enough answers, tune the model itself toward Alex's keeps, skips and
  word answers (preference tuning, as NotaGen does after its pretraining), always checked against the composer test
  so it doesn't forget real music.

## Checks

- **Held-back answers:** fit on most of Alex's comparisons, predict the rest. Report against chance and against the
  same fit on the named analysis, so we learn whether the model's state actually carries the word.
- **Listening blind:** for one word, four lines over the same chords (less, as played, more, all in) in a shuffled
  order; Alex orders them. If his order matches the slider's, the word works; if not, his order becomes answers.
- **One word at a time, properly**, before the next. The first round's breadth (a new word every hour) meant no
  word was ever heard enough.

## Words to start with

| Word | Where | Notes |
|---|---|---|
| cheesy | melody lines | Alex's own example, with both directions; amount and whether it works are clearly separate |
| meandering | melody lines | likely tied to surprise that never returns; a good test of (2) |
| unsettled, sombre | melody and bass | likely tied to mode and to how lines end, so context matters |
| childish | melody lines | may sit close to cheesy; held-back answers will tell whether they differ |
| muddy | bass and arrangements | mostly about register and spacing in the arrangement, so it waits for arrangement context |
| (Alex's words) | grooves | the drum model gives the same three things per bar |
