# Descriptors: words the model learns from a musicker's answers

*Written 2026-12-20, after Alex asked whether the model could learn what words like funky (a bassline),
glassy (a patch), smooth (a voice-led arrangement), woody (a reverb), spicy (chords), richer (a tuning),
surprising (a phrase), inspiring (a bassline) or cinematic (an arrangement) mean, through practice and
interactions: "Which of these is funkier?", "Are these chords spicy?", "What makes this arrangement
cinematic?" Builds on [LOCAL_MODEL_START.md](LOCAL_MODEL_START.md) and the choosers in `tools/lines`
and Vane's `WindCore/tools`.*

> **2026-12-20, later:** Alex found that none of this sounds right yet: the words attach to the wrong features.
> Why, and the method proposed instead, are in [LOCAL_MODEL_METHOD.md](LOCAL_MODEL_METHOD.md). The scripted-listener
> numbers below test the machinery only.

## In short

- **Yes, and the first piece works.** A word becomes a score over named features of the thing, fitted to
  the musicker's answers to small questions. On bass lines from the line model, a scripted rater with a
  hidden idea of "funky" was matched 64% of the time after 5 answers, 80% after 20 and 89% after 60, and
  the word's weights named what the rater meant (syncopation, octave jumps, sixteenths, rests, fewer triplets).
- **The questions are the interface.** Which of two is more X; which of four is the most X; is this one X.
  Each answer is saved, refits the word, and the next question is asked where the word is least sure.
- **"What makes it X?" has an answer** because the features have names: the ones that weigh most, and which
  way. The musicker can read it, disagree, and answer more.
- **Words steer the choosers.** A word taught in `ask.py` can pick which lines the lines chooser plays (the
  ones it scores highest), so "more funky" becomes a direction to explore, while the musicker's ranking
  remains what the model learns from.
- **A word is personal and contextual.** Each word is a private file of answers, per musicker, and can be
  kept per register or style: funky in a bassline and funky in comping need not mean the same.

## What a descriptor is here

A word and a score: how much of that word something has, as one musicker hears it. Not a label from a
dictionary, not a consensus: a record of answers and the simplest score that agrees with them.

| Question | What it teaches | How it is fitted |
|---|---|---|
| Which is more X? (two) | A is more X than B | Bradley-Terry: the chance A wins is the logistic of score(A) - score(B) |
| Which is the most X? (four) | the pick beats each of the other three | three pairs, as above |
| Is this X? (one) | above or below the word's own threshold | logistic on the same score, plus a threshold |
| About the same / can't say | kept, not yet used | a later model can learn ties and uncertainty from them |
| "Show me the most X" | the word's own picks, judged yes or no | its mistakes become the most useful answers |

The score is a weighted sum of standardized features, with a pull toward zero so that a handful of answers
can't make strong claims. Which pair to ask next: two things whose scores are close (the word can't tell them
apart yet) and whose features differ a lot (the answer will say something).

## What each domain can be described by

The same learner works wherever there are named features. Built for lines; the others reuse what exists.

| Domain | Words Alex named | Features that already exist |
|---|---|---|
| Lines and basslines | funky, surprising, inspiring | `tools/lines/measures.py` and `describe.py`: syncopation, sixteenths, offbeats, triplets, rests, short notes, repeats, leaps, octave jumps, range, register, chord tones on strong beats, tensions, resolutions. "Surprising" can also be checked against the line model's own surprise (bits per note) |
| Patches | glassy | Built in Vane (`WindCore/tools/words.py`, `teach.py`): fifteen named features of a patch heard on one phrase, from upper partials and breath noise to attack, wavering and ring |
| Reverb (Cushion) | woody | decay by band, early against late energy, brightness of the tail (to measure from Cushion's renders) |
| Chords | spicy | Built: `tools/lines/chordwords.py`, sixteen named features of a voiced progression (added and altered tensions, half-step clashes, close seconds, tritones, roughness, notes and roots outside the key, root moves, voice movement, spread, chord kinds) |
| Arrangements | smooth | Built: `tools/lines/arrwords.py`, sixteen named features of how the parts move (steps, holds, leaps, bass movement, contrary motion, parallel fifths, crossings, spacing, roughness...). Cinematic will need orchestration features (register, doubling, swells) |
| Tuning | richer | Built: `tools/lines/tunewords.py`, twelve named features (purity of the intervals, beating, thirds and fifths against pure, 7/4 sevenths, drift, retuning, chorus, stretched octaves, and two about the chords themselves) |

## Where it fits the suite

- **The asking page**: `tools/lines/ask.py`. Type a word, pick bass or melody, answer. It shows what the word
  means so far, how often it agrees with your answers when each is left out, and its own picks to judge.
- **The choosers**: the lines chooser takes `words=` and can aim at a taught word. The patch chooser can do
  the same once the patch domain has its word files.
- **The choice record**: every answer goes to `choices.jsonl` with the word, the question, what was offered
  and the answer. In `packages/learner/src/choice.ts` terms it is a new dimension (`descriptor`) with a
  `compare` signal; adding them there is the next step, so ProgGenie, Consort and the Take Player can ask too.
- **The library**: a word file is a natural library item (`kind: descriptor`, private, `localOnly`): the
  answers, the features they were about, the weights. It travels to the iPad like a take, and is withdrawn
  by deleting answers.

## Beyond named features

Named features are the honest start, because they can be read. They will miss things (a timbre, a feel no
measure captures). Two next steps, in order:

1. **Features the model learns.** The line model's own state at the end of a line (128 numbers) carries what
   it noticed. Fitted beside the named features, it can catch what they miss, at the price of being harder to
   explain; the named weights stay as the readable part.
2. **Words that change what the model writes.** Today a word chooses among lines the model already wrote. A
   word given as an input, trained from the lines it scores high and low (or by preference learning, as the
   chooser does), would let "a bit funkier" change the writing itself.

## Prior work (named from memory, not re-read for this page)

- Semantic audio descriptors gathered from users of audio plugins with the settings they used (the SAFE
  project, Queen Mary), and studies of timbre semantics that find a few underlying dimensions (often
  described as luminance, texture and mass): words do carry shared structure, and also personal variation.
- Pairwise comparison models (Bradley-Terry, Thurstone) and active selection of comparisons, the same idea
  that reward models for language models are built on: comparisons are easier and more consistent to give
  than ratings.
- Interactive machine learning in music (Wekinator, Co-Explorer): the training set is the design, and the
  musicker learns their own vocabulary while teaching it.

## The MTILT angle

Naming what one hears is part of learning music, and it is personal: the same word means different things
to different musickers, and that is not a mistake to correct. The model shows back what a word seems to mean
from someone's answers ("so far, funky means more syncopation and octave jumps, fewer triplets"), worded as
what they chose, never as a grade. The musicker can agree, disagree or refine, and in doing so sharpens their
own ear and vocabulary (experience before explanation; the descriptor is negotiated, not given).

## First result (2026-12-20)

240 bass lines written by the line model over ProgGenie progressions at 100 bpm. A scripted rater answered
"which is funkier?" from a hidden rule (more syncopation, sixteenths, octave jumps, short notes, rests,
repeated notes and chord tones, fewer triplets), with its own inconsistency (a logistic ear, not a perfect
one). Agreement with the rule on 2,000 pairs never asked, mean of eight runs:

| answers | 5 | 10 | 20 | 30 | 40 | 60 |
|---|---|---|---|---|---|---|
| pairs chosen where the word is least sure | 64% | 71% | 80% | 84% | 86% | 89% |
| pairs chosen at random | 62% | 70% | 76% | 78% | 84% | 88% |

After 60 answers the word's weights matched the hidden rule's at a correlation of 0.85, and its top
features read: more syncopation, more octave jumps, more sixteenths, more chord tones on strong beats, more
rests, fewer triplets. A real ear will be less tidy than a rule; the same numbers on the page (agreement when
each answer is left out) will say how tidy.

## Patches: glassy (2026-12-20, later)

Built in Vane, branch `local-model/patch-toward-take`: `WindCore/tools/words.py` (the features and the word),
`teach.py` (the asking page, port 8768) and a "Lean toward a word" control in `steer.py`. Details and tables in
Vane's `docs/patch-toward-take.md`. With a scripted listener whose hidden idea of glassy was more upper partials
and purity, less breath noise and wavering, a quicker attack:

- agreement with the hidden idea: 79% after 10 answers, 85% after 20, 91% after 60;
- a search on the learned word found a patch the hidden idea rates glassier than all 240 it was asked about;
- leaning toward the word while fitting a take kept the fit closer to the take than the start (0.72 of the way
  back) while turning it glassy (2.0 on the hidden idea, against -0.9 without the lean).

## Chords: spicy (2026-12-20, later)

`tools/lines/chords.mjs` writes four-chord progressions with ProgGenie (some with Consort's chord colours:
substitutes, constant structure, augmented passing chords, modal colour...). `chordwords.py` plays each one
plain, as written, or with tensions added (ninths, elevenths, thirteenths, altered on dominants), voices it (a
bass and close upper voices moving to the nearest notes), sounds it with a soft electric-piano-like tone made in
Python, and measures sixteen named features. The asking page has "chords" beside bass lines and melodies, and a
"Make a progression more spicy" question: the same chords as written beside the version the word scores highest.

A scripted listener with a hidden idea of spicy (altered tensions, half-step clashes, notes outside the key,
added tones, roughness, unexpected root moves, fewer moves by fifths) on 240 progressions, mean of eight runs:

| answers | 5 | 10 | 20 | 30 | 40 | 60 |
|---|---|---|---|---|---|---|
| pairs chosen where the word is least sure | 85% | 88% | 91% | 92% | 94% | 95% |
| pairs chosen at random | 85% | 86% | 89% | 91% | 91% | 92% |

It starts high because the pool runs from plain triads to thirteenth chords, so "more notes" alone gets most
pairs right; the questions where it is least sure are what teach it the rest. After 40 answers it named notes
outside the key, added tones, altered tensions, roughness and unexpected root moves (weights matched the hidden
idea's at 0.84). Made more spicy by the word, 30 of 30 progressions came out spicier than as written, by the hidden
idea. Number of notes and closeness of the voicing still go together in this pool (added tones and close seconds
correlate at 0.95), so a word can't yet tell "rich" from "crunchy" well; voicings that spread the same notes would.

## Arrangements: smooth (2026-12-20, later)

`tools/lines/arrangements.mjs` has Consort's arranger set four bars of a melody from the line corpus for a choir
or a sax section, four ways per melody: with its own weights, then with its voice-leading weights pushed toward or
away from smoothness at random. `arrwords.py` reads how the parts move together (sixteen named features) and the
asking page has "arrangements", with "Make an arrangement more smooth": the arranger's own version beside the
version of the same melody the word scores highest.

A scripted listener with a hidden idea of smooth (parts moving by step or holding, few leaps, a quiet bass, few
parallel fifths and crossings, contrary motion, a stepwise melody, less roughness), 400 arrangements, eight runs:

| answers | 5 | 10 | 20 | 30 | 40 | 60 |
|---|---|---|---|---|---|---|
| pairs chosen where the word is least sure | 78% | 83% | 87% | 87% | 89% | 92% |
| pairs chosen at random | 79% | 83% | 87% | 89% | 92% | 92% |

Here asking where the word is least sure did no better than asking at random: the features that carry smoothness
(steps, holds, leaps, distance moved, the biggest moves, the bass) all move together (correlations 0.83 to 0.96),
so there is little to choose between pairs. After 40 answers it named more stepwise parts, fewer leaps, less
movement, a quieter bass and fewer crossings (weights matched the hidden idea's at 0.79). Choosing among the four
versions of each melody, its pick was at least as smooth as the arranger's own in 97 of 100 melodies, and the
smoothest of the four in 87.

## Tuning: richer (2026-12-20, later)

`tools/lines/tunings.mjs` reads each progression of chords.jsonl with the suite's adaptive just intonation
(packages/theory, intonation.ts) in its three settings of the harmonic seventh. `tunewords.py` plays the same
chords, voiced, in one of twelve tunings (equal temperament, those three, five-limit just fixed on the tonic,
Pythagorean, quarter-comma meantone, 19, 22 and 31 equal steps, stretched octaves, a chorus of doubled notes a
few cents apart; any of them can also get the chorus), with float note numbers through chordwords.render, and
measures twelve named features. Two are about the chords (added tones, minor chords), so a word can tell what the
tuning does from what the chords do. The asking page has "tuning", with "Make the tuning more richer": the same
chords in equal temperament beside the tuning the word scores highest, named.

A scripted listener with a hidden idea of richer (purer intervals, less beating, harmonic sevenths, a chorus,
notes retuned from chord to chord, added tones), 240 tuned progressions, eight runs:

| answers | 5 | 10 | 20 | 30 | 40 | 60 |
|---|---|---|---|---|---|---|
| pairs chosen where the word is least sure | 78% | 83% | 88% | 89% | 91% | 94% |
| pairs chosen at random | 74% | 78% | 86% | 88% | 89% | 91% |

After 40 answers it named purer intervals, a chorus, added tones, retuning from chord to chord, harmonic sevenths
and less beating (weights matched the hidden idea's at 0.94). Asked which of the twelve tunings is richest for 30
progressions, it chose the suite's adaptive just intonation 23 times and its dominant-only setting 6 times, close
to the hidden idea's own choices (25 and 4). "Richer" is the most open of the words so far: one musicker may mean
purer, another more beating and shimmer. The weights will show which, and the page says so in plain words.

## Phrases: surprising (2026-12-20, later)

`tools/lines/phrasewords.py` adds six features to the lines' eighteen, five of them read from the line model
itself: how many bits of surprise each next interval and each next rhythm cost it, given everything before (the
average in pitch and in rhythm, the most surprising moment, whether surprise comes late, how uneven it is), and how
often a three-note shape comes back. So "surprising" can mean what the model didn't see coming, and not only big
leaps or notes outside the chord. The asking page has "phrases": the line model writes melodies at temperatures
from 0.5 to 1.9, and "Make a phrase more surprising" writes twelve over the same chords and shape and plays the one
the word scores highest beside a plain one.

A scripted listener with a hidden idea of surprising (the model's surprise in pitch and rhythm, a big peak,
surprise late in the phrase, notes outside, bigger moves), 240 phrases, eight runs:

| answers | 5 | 10 | 20 | 30 | 40 | 60 |
|---|---|---|---|---|---|---|
| pairs chosen where the word is least sure | 82% | 83% | 87% | 89% | 91% | 92% |
| pairs chosen at random | 80% | 83% | 85% | 86% | 87% | 88% |

After 40 answers it named the model's surprise in pitch, the most surprising moment, surprise saved for the end,
notes outside, fewer repeated notes and uneven surprise (weights matched the hidden idea's at 0.70; the peak and the
unevenness move together, at 0.91, so they share the credit). Made more surprising by the word, all 20 phrases came
out more surprising than a plain one over the same chords, by the hidden idea. The model's surprise is only as good
as what it has heard: as it learns from more marked takes, what surprises it will shift, and so will the word.

## Bass lines: inspiring, and the words brought together (2026-12-20, later)

**Inspiring.** `tools/lines/groovewords.py` adds six groove features to the phrase features: a riff that comes
back from bar to bar, a twist in its last bar, approach notes into the chord changes, roots on the changes, a steady
drive and room left. A scripted listener with a hidden idea of inspiring (riff, twist, approach notes, syncopation,
room, some surprise, octave jumps, few triplets), 240 bass lines, eight runs:

| answers | 5 | 10 | 20 | 30 | 40 | 60 |
|---|---|---|---|---|---|---|
| pairs chosen where the word is least sure | 57% | 63% | 72% | 76% | 78% | 82% |
| pairs chosen at random | 62% | 65% | 70% | 77% | 78% | 81% |

The slowest word yet: thirty features, and the line model rarely writes a real riff (its bass lines repeat a bar's
shape about a tenth of the time), so the features that would carry "inspiring" barely vary in what it hears. After 40
answers it still found riff and twist first (weights matched the hidden idea's at 0.62), and "Make a bass line more
inspiring" beat a plain one in 20 of 20. A riff writer (a bar, repeated with variations) would give it more to hear.

**Together.** Alex: "And let's bring these together." What changed:

- **One page for every word.** `ask.py` now covers bass lines, melodies, chords, arrangements, tuning and Vane's
  patches (through Vane's `WindCore/tools/words.py`, from the `vane=` folder), with the same questions everywhere
  and "Make it more <word>" for each.
- **One vocabulary for lines.** Bass lines and melodies share every feature (the lines' own, the model's surprise,
  groove) and one folder of words, so funky, surprising and inspiring can all be taught on either and compared.
  The separate "phrases" choice is gone: melodies are phrases. Words taught on the earlier version of the page
  (before the features were shared) start again; their old files stay where they were.
- **Your words.** One list of every word taught, in every domain, with how many answers and what each means so far.
- **Mix words.** Two or more words of one domain at once: the page plays the new ones they agree on most (each
  word's score standardized, summed), and the lines chooser can aim at two words together. A mix answer is kept in
  the choice record and not fitted, since it says which item came closest to both, not what either word means.
- **Shared files.** Words are plain files in one folder (`build/lines/words/<domain>/`), each marked with its
  domain; Vane's steer.py reads patch words from there.

## The riff writer (2026-12-20, later)

`tools/lines/riffs.py` builds bass lines the way many bass players do: the line model writes a riff (one or two
bars, over the first chord), and the riff is played again over the rest of the progression, moved to each chord's
root, with variations (a note moved to another chord tone, dropped or doubled by a ghost note), approach notes into
the changes, chord-tone fitting on strong beats and a run into the next downbeat at the end. How much of each is
drawn at random. Half the bass lines on the Teach a word page now come from it, "Make a bass line more inspiring"
chooses among six model lines and six riffs, and the lines chooser has a "Riffs" switch (every other line a riff):
ranking riffs there teaches the line model to riff too.

With riffs in the pool, the riff measure varies twice as much (its spread went from 0.11 to 0.22) and the same
scripted listener's "inspiring" was learned faster:

| answers | 5 | 10 | 20 | 30 | 40 | 60 |
|---|---|---|---|---|---|---|
| model lines only (before) | 57% | 63% | 72% | 76% | 78% | 82% |
| half riffs | 66% | 71% | 76% | 79% | 82% | 86% |

After 40 answers it named a twist at the end, a riff that comes back, approach notes, chord tones on strong beats,
the model's surprise in pitch and octave jumps.
