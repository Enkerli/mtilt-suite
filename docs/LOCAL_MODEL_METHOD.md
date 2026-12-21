# The local model: a method, from the research

*Written 2026-12-20, after Alex listened to what the local model makes: "So far, nothing produced is getting
close to something satisfying. The interpretations mostly sound wrong as they focus on the wrong features of these
lines (except for fewer repeated notes: there should likely be way fewer of those, throughout). We should go back
to lessons from the literature, taking a more appropriate direction toward a methodology." Builds on
[LOCAL_MODEL_RESEARCH.md](LOCAL_MODEL_RESEARCH.md) (branch `local-model/from-research`), which this page reads
again with that verdict in mind. Sources marked "read" were opened for this page on the day.*

## In short

- **The material was wrong before any learning started.** The line model learned mostly from the suite's own
  rule-based generators (ProgGenie's chords, Consort's melodies), so it learned their habits. Repeated notes are
  the clearest case: 14% of the corpus's moves, and a clipping bug made 45% of low bass lines the same note again.
- **The words could only mean what I had chosen to measure.** Every word was a weighting of feature lists I wrote.
  When the right feature was missing, a word attached itself to whatever happened to vary with your answers.
- **The tests checked the plumbing, not the music.** The scripted listeners were written in the same features the
  words were built from, so they were always learnable. High agreement said nothing about how it sounds.
- **The questions were too narrow.** Pick A or B. "Fewer repeated notes" was a different kind of answer, about a
  feature rather than an example, and it was the one thing that rang true. Published work says that kind of answer
  is worth more than many comparisons.
- **Fixed today:** far fewer repeated notes everywhere (below). Nothing else should be built until you pick a
  direction.

## Why it fell short, one cause at a time

1. **Teachers.** About 3,000 generated lines against six marked takes: the takes could tune the model, not change
   what it had learned a line is. For patches, training on WindCore's own renders made sense, because each render
   comes with its answer (the patch that made it). For lines there is no such answer, only a style, and a rule
   engine's style is not a player's.
2. **Features chosen in advance.** Studies of timbre words find shared dimensions (luminance, texture, mass, in
   Zacharakis and colleagues) and real personal differences (SocialEQ). Neither supports starting from my list. The
   2025 survey of evaluation in generative music calls for "perceptual studies of specific descriptors" before
   trusting them (read).
3. **Circular checks.** A word fitted to a rule written in its own features will always seem to work. Measures
   that also serve as targets get gamed: the same survey names Goodhart's law (read).
4. **Only examples, never reasons.** In Stumpf and colleagues' study of email sorting, people given free-form
   feedback suggested new features and reweighted old ones; critiques like "like this, but less violent" were
   kept by 79% of MovieLens users who tried them (both summarised by Amershi and colleagues, 2014, read). Raghavan,
   Madani and Jones (2006) found that answers about features improve a learner beyond answers about examples, and
   take less time to give (read).
5. **No listening protocol.** Nothing was compared blind, against real music or against the version before.
   Objective numbers "complement listening studies", and first-person accounts count as evidence (2025 survey,
   read).
6. **Breadth over depth.** A new word each round meant no word was ever listened to properly. The AI Song Contest
   teams (Huang and colleagues, 2020) found that tools work when they are decomposable, steerable, interpretable and
   adaptive, and that model availability too often decided what got made (read).

## What published work does instead

- **Learns lines from playing, not from rules.** Filosax: 48 jazz tracks, five saxophonists, per-note onset,
  pitch, loudness, pitch and spectral curves, vibrato rate and extent, and chords (read; research use only,
  access requested on Zenodo, terms signed by the user). The Weimar Jazz Database (456 solos, ODbL) and the Groove
  MIDI Dataset (CC BY 4.0), in the research digest. A personal layer then adapts to one musicker (MIDI-RWKV's state
  tuning, in the digest).
- **Lets the musicker answer in their own terms.** Feature feedback (Raghavan and colleagues), critiques ("like
  this, but less"), suggested features (Stumpf), undo and model history (CueFlik), questions asked only when the
  person allows (Cakmak and Thomaz): all in Amershi and colleagues (read). Wekinator's stance, in the digest:
  small sets the musician makes, retraining in seconds, models judged by playing them.
- **Uses learned representations, with small personal layers on top.** MERT (95 million or 330 million parameters,
  self-supervised on music audio) is used frozen, with a simple model trained on top, and is strongest on local
  timbre, pitch and beat (read; the weights' licence is not stated on the paper's page). LAION-CLAP places sounds
  and text in one space for describing audio, trained mostly on general sounds rather than music (read; the
  weights' licence is not stated). Either could stand under a word instead of my feature lists, after a check that
  it hears what you hear.
- **Treats decoding as part of the model.** Holtzman and colleagues show that how a model is sampled decides much
  of whether output is "bland and strangely repetitive", with the same model; nucleus sampling cuts the unreliable
  tail (read). Some of the repetition here was decoding, not learning.
- **Evaluates in two steps.** First a cheap check that generated lines have the same distributions as a reference
  set, measure by measure (Yang and Lerch, 2020: overlap of within-set and between-set distances, read), then
  listening by the people the tool is for.

## Fixed today: repeated notes

| | before | after |
|---|---|---|
| bass lines written by the line model | 45% of moves repeat the note | 3% |
| melodies written by the line model | 8.6% | 2.4% |
| riffs | 25% | 8% |
| the corpus the line model learns from (Consort's melodies) | 14% | 2.7% |

Writing now costs a repeated pitch two logits (four right after a repeat), and never draws a move out of range;
the old clip at MIDI 36 was turning low bass lines into one note. The riff writer's ghost notes and chord-tone
fitting no longer repeat the last note. The corpus asks Consort's melody generator for fewer repeats (its scoring
weight for repeats, raised from 0.05 to 1.0 for this corpus only; Consort itself is unchanged). The line model
must be trained again on the new corpus for the last row to count.

## Three directions

Each can stand alone; they also fit together, C first.

### A. Learn lines from players

Train the line model on real wind playing (Filosax's five saxophonists, the Weimar Jazz Database's solos), then
your marked takes as a personal layer, with the sampling fixed. Check the result against the reference set
measure by measure before anyone listens, then listen blind: real line, model line, model line before the change.

From you: a request for Filosax on Zenodo (its terms are research use only, signed by you: your call); the Weimar
Jazz Database downloaded on the Mac (its host is not reachable from here); a few more marked takes; two short
listening sessions.

### B. Words in your terms

Each answer gets an optional "why" in your words. We go through those reasons together and code them into
features (a qualitative coding pass, as in field research), so the feature lists come from your vocabulary, not
mine. Statements like "fewer repeated notes" become rules the generators follow. Under the words, a learned
representation (MERT for sounds, the line model trained in A for lines) replaces my lists, after a check that it
hears what you hear.

From you: reasons at a few answers per session; one session to code them; a yes to download a pretrained model
(its licence to be checked first).

### C. A listening protocol first

Before more training, a page for blind comparisons: each change heard against the version before and against a
reference, in random order, with some pairs repeated to see how steady the ear is (as SocialEQ does), and a box
for first-person notes. Nothing counts as better until it wins there. It becomes the gate for A and B.

From you: about fifteen minutes per change you want judged.

**Chosen and built (2026-12-20):** `tools/listen/` ([README](../tools/listen/README.md)). The first session
compares lines before and after the repeated-notes fix, with your marked takes as real playing; melodies only are
heard against the takes, since those are wind lines.

## Next: tested techniques inside the suite

After the first listening, Alex found that Consort writes more interesting lines than the line model, that the
model stood apart from the suite, and that blind comparison didn't help. So the line model is set aside, and
the work starts from techniques sequencer players already trust, built from the suite's pieces, with the
musicker's choices learned on top of them.

**Chosen and built (2026-12-20): the mutating loop in GloriArp** ([GLORIARP.md](GLORIARP.md#the-mutating-loop)).
Serpe's rhythm, GloriArp's chord tones as functions, the chords GloriArp plays over (ProgGenie's through the
chord channel), and one Change knob from repeat to new. Holds, Change settings and kept takes are choice
records, so a later step can learn which amounts of change, which rhythms and which held loops you keep.

Still open: steps with chances and conditions (Elektron's trigs), and arpeggio orders over chord tones.

## Learning from real music: public-domain scores

The loop holds nothing for a model to learn, so the model now learns from real lines. Alex chose PDMX's
public-domain scores (over 250,000, CC BY 4.0), kept to composers who died in 1950 or earlier and traditional tunes.

**Built (2026-12-20):** [tools/scores](../tools/scores/README.md). A small GRU learns, note by note, when the
next note comes, the interval to it given the chord where it lands, and how long it sounds, with melody or bass,
major or minor, busy and wide as settings. It trains on the Mac, goes to the suite library, and plays in GloriArp
("Lines from public-domain scores"). The trainer reports, on lines it never saw, how often it guesses the next
step against always guessing the commonest one, and its repeated-note and chord-tone rates against the real lines.

First run on Alex's Mac (Dec 20): on held-out lines it guessed when the next note comes 78% of the time
(30% always guessing the commonest), the interval 54% (17%) and the length 91% (82%); its lines repeat a note 1%
of the time, against 19% in the real ones, with about as many chord tones (80% and 81%).

**Folk tunes added (Dec 21):** the Nottingham Music Database and O'Neill's, read from ABC, train the same model
marked as folk, and GloriArp blends from the scores to the folk tunes.

**Open licence (Dec 21):** `train.py open=1` trains only on PDMX, so a model can be shared (crediting PDMX, CC BY
4.0); the folk collections stay in a private model.

**Side by side, analysis and theory (Dec 21):** GloriArp shows each line's analysis, offers three lines side by
side (or three morphs between two kept lines), and leans toward principles of melodic motion as gentle nudges.
Picking one of three is recorded with all three and their numbers.

**Songs and a fairer test (Dec 21):** `lieder.py` adds OpenScore Lieder (CC0; 1,255 songs, the sung line and
the piano bass), open model included. `evaluate.py` holds out whole composers, five groups in turn, and reports bits
per interval (lower is better). On the songs alone (336,865 held-out intervals, three minutes of training per fold
in the cloud): the model 2.39, pattern counting over the intervals before (a variable-order Markov model, as in
IDyOM) 3.67, each part's interval frequencies 3.86. The model also hears rhythm and chord, which the baselines
don't, so part of the gap is the chord. The folds agree within 0.13 bits, so no one group of composers carries it. On Alex's Mac with everything open (PDMX, the songs and the
traditional tunes; 1,478,569 held-out intervals, open=1): the model 2.17, pattern counting 3.36, frequencies 3.92,
the model ahead in all five folds (2.04 to 2.25). The retrained models: open 54% on intervals against 18% by chance,
private (with folk) 55% against 16%.

**Drums (Dec 21):** [tools/drums](../tools/drums/README.md) trains a whole-kit model on the Groove MIDI Dataset
(CC BY 4.0), with style, fills and busyness as settings. On held-out grooves, hits and silences cost 0.17 a cell
against 0.29 guessing from each piece's rate at each step (hit F1 0.72); its own grooves have 15.7 hits a bar against
17.2, the snare on 2 and 4 35% of the time against 42%. The model is shareable and comes with the suite.

Next: tune it toward Alex's keeps and skips (preference tuning, as NotaGen does after pretraining), judged on a
fixed set of prompts.

## What stays and what goes

- **Stays:** the choice records, the Teach a word page as an interface, the choosers, the riff writer, and the
  patch work (where self-rendered training does have answers).
- **Paused:** new words and new generators, until a direction is chosen. The scripted-listener numbers in
  [DESCRIPTORS.md](DESCRIPTORS.md) test the machinery only, and should not be read as quality.
