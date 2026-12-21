# The local model: what each piece teaches, and where it starts

*Written 2026-12-20, after the takes work merged in all six repos. It builds on
[SMALL_LOCAL_MODEL.md](SMALL_LOCAL_MODEL.md) (the small learners and the
December 13 decisions), [MTILT_MODEL_PLAN.md](MTILT_MODEL_PLAN.md) (the model
above them) and [TAKES_NEXT.md](TAKES_NEXT.md) (takes as training material). The
research named here comes from those two plans; no new sources were read for
this page.*

## In short

- **Every piece already leaves material the model can learn from**, as takes,
  qurves and choice records. What each one teaches is different: a sound, a
  shape, a move, a verdict. The table below maps them.
- **The first demo is built and shows a measured gain from training:** Vane's
  WindCore patch moves toward a recorded take, played with the take's own
  notes and breath. On a hidden patch the distance drops 78%, and 70 to 76% on
  phrases the search never heard; on Alex's Dio Smoothie take it drops 23%
  (40% for the overall spectrum), and the patch starts to brighten with breath
  as the take does. Vane branch `local-model/patch-toward-take`, and
  [patch-toward-take.md](https://github.com/Enkerli/Vane/blob/local-model/patch-toward-take/docs/patch-toward-take.md).
- **Three tracks, in order of how soon they can show a gain:** sound (started),
  space and timing in interplay, then expressive lines. Each ends on something
  playable and on a number that has to move.

## What each piece and gesture can teach

| Piece | What it leaves | What the model learns from it | Kind of learner | Material today |
|---|---|---|---|---|
| ProgGenie | Likes, cuts, ratings; progressions played in | Which chord follows, in one style at a time; how far from the obvious answer a musicker likes to go | Counted context, then a next-chord head of the event model | Choice records written; satisfying in one style, so it is a good teacher for that style and a poor one for others |
| Consort, arranging | Version picks; takes of what it played (Keep, 2026-12-20) | Which arrangement move suits which section and mood, so modes stop sounding alike | Preference model over modes, by context | Picks written; few takes yet |
| Consort, melody | More like this / Less like this marks | What a kept line has that a skipped one lacks | Preference over lines; later the first user of the line model | Marks written; the melodies themselves are the weak part |
| Vane, Frankensax | Takes with notes, breath and sound together | How a sound answers breath (the demo); breath-shaped phrasing for lines | Patch fitting now, an inverse model later; phrasing for the line model | Three excerpts in `docs/excerpts`; more in `~/Music/Vane/Takes` |
| DrawnQurve | Qurves in the library (2026-12-20) | Shapes: modulation curves, and contours a line can follow | A contour vocabulary; a qurve as steering input | Shapes saved; a qurve as played inside a take is not built |
| GloriArp | Cells (rhythm, push, velocity, tones as functions); holds, skips, returns | Comping, bass and melody manner, by style | Cell walk today; the event model later | One comping corpus; it grows by learning from what the other pieces play |
| Twirl | Gestures with `you: 1` marking what the musicker did | Playful interaction: what a gesture asks for, and when the musicker takes over from the loops | Gesture to response, by example | Takes keep straight into the library |
| Serpe | UPI patterns, played rhythms, takes of what the engine played | Feel (push and pull per slot); performance moves (which change or layer follows which) | Feel layer; a next-move model over pattern edits | Takes written; the edits between scenes are not logged as moves yet |
| RND Companion | Kept and passed seeds, mutes, its notes and sound | What a musicker keeps of a machine's proposal, and which voice they meant | Preference over seeds and voices | Seeds rated (Like / Pass); takes since the seed changed |
| Cushion | The end of a group take, dry and wet | The whole performance: loudness and density arcs, who answers whom, the room | Ensemble features as context for every other learner | Group takes, first slices on branches |
| Gestures across pieces | Footswitch, breath phrase ends, marks afterwards (Alex, 2026-12-20) | Call and answer: where a turn ends and how the other player comes in | Turn-taking (track 2) | Marking is decided, not built |

Two things hold across the table. A choice is a stronger lesson than a saved
item, as `choice.ts` already weighs them. And only takes Alex marks may teach
the model, with other musickers out until they say yes (TAKES_NEXT, phase 5).

## Research that fits the suite, and what it becomes here

| Direction | What exists | The MTILT version |
|---|---|---|
| A synth that adapts a patch to a recording | Black-box and differentiable sound matching; Vane's own `fit.py` (differential evolution toward measured harmonics) | **Built:** CMA-ES over WindCore's character, Vane's filter and a breath curve, scored on the take played with its own breath, so expression is part of the match. Next: an inverse model trained on pairs WindCore makes for itself, guessing a patch in one step |
| Expressive MIDI lines | Notochord (any part of an event fixed, the rest filled in, a few ms per event); the Anticipatory Music Transformer (infilling); MIDI-RWKV (personal layers by state tuning in minutes) | Line material, not finished music: a contour (a qurve), chords (ProgGenie, harmonize) and a breath shape in; notes with velocity, microtiming and breath out. Distilled from the suite's generators, adapted on marked takes |
| Learning from interplay | jam_bot (3.5 hours of one player's calls and answers, foot switch marked); LK_Jam (phrase-position flags); the 2026 survey: turn-taking in about 5% of live agents | Narrower: learn **when** to answer, **how much** and **where** (onset, density, register, or space), from the musicker's own marked calls and answers, before learning what notes to play. The chooser sessions already showed the stable part is space: no chord at the start or in the tail, answers in the gaps |

## The first demo: patch toward a take

Chosen because it needs one take, runs in two minutes on a Mac, and its gain
can be both measured and heard. It uses the suite's own engine (WindCore), so
the result is a Vane preset, not a separate sound.

| Check | Start | After training |
|---|---|---|
| Hidden patch, distance on the take | 3.27 dB | 0.71 dB |
| Hidden patch, phrases never heard (A, D) | 4.15, 4.19 dB | 1.26, 1.01 dB |
| Dio Smoothie take, distance | 9.98 dB | 7.71 dB |
| Dio Smoothie take, brightness from soft to full breath (take: +14.7 semitones) | -11.0 | +2.8 |
| Dio Smoothie take, Breath to Cutoff (the preset: 0.25) | 0 | 0.26 |

What it shows beyond the numbers: WindCore gets about twice as much louder
from soft to full breath as Dio Smoothie's oscillator patch, even with breath
lifted by a curve. That is a finding about WindCore's breath response, and the
kind of thing the model should keep telling us.

The take used is the Dio Smoothie excerpt already in this repo. No take can be
marked for learning yet, and the fit keeps nothing of the take but the preset
it writes.

## Strategy for the rest

### Track 1. Sound (started today)

1. **Several takes on one sound:** fit two or three takes at once, with one
   held out, so the patch answers breath across a range of playing.
2. **Every Vane engine:** `Tools/PerfRender` plays a .mid through the whole
   processor offline with parameters set on top; as a second renderer for
   `match.py`, it fits Dio Smoothie's own engine (its preset is a known
   answer), Frankensax, and every stage Vane adds.
3. **From a search to a model:** WindCore renders its own pairs (a patch and
   its sound) in milliseconds, so a small inverse model can train on as many as
   it needs, then guess a patch from a recording in one step; the search
   refines the guess. Gain to show: fewer generations to the same distance.
4. **Live:** that inverse model, fed audio descriptors as a musicker plays,
   steers Vane in real time (SMALL_LOCAL_MODEL option 6).

### Track 2. Space and timing in interplay

Learn from marked self-dialogues when the answer comes in, how dense it is,
in which register, and when to leave space. The first user is GloriArp's
Answer, which today answers at breath phrase ends by rule. Gain to show: on
held-out self-dialogues, the model predicts where Alex's own answers start
and how busy they are better than the breath-end rule does. It needs the
call and answer marks (footswitch, breath ends, marks afterwards), and less
material than a note model, since it predicts a handful of numbers per turn.

### Track 3. Expressive lines

A small event model (Notochord-sized, a GRU) taught first by the suite's own
generators (Consort's melodies, GloriArp's cells, ProgGenie's progressions),
then adapted on marked takes with a personal layer per profile. Input: a
contour (a qurve), the chords and a breath shape; output: notes with velocity,
microtiming and breath. First user: Consort's melody, as material it arranges.
Gain to show: held-out likelihood on marked takes, and blind listening against
Consort's current melodies.

**Started 2026-12-20** (Alex chose it after the sound demo, and marked the
Dio Smoothie take and the six WindCore bench phrases): `tools/lines/`. With
each marked take held out in turn, training on the generators and then the
other takes brings the interval down from 4.67 to 3.41 bits per note (-27%)
and the rhythm from 3.26 to 2.51 (-23%); the takes alone reach 3.64 and 2.71,
and the generators alone are worse than guessing (6.59), since Consort's lines
move mostly by step where the takes run and leap. Breath is learned only a
little so far (0.163 against 0.177 for the average breath). Details and how to
run it in [tools/lines/README.md](../tools/lines/README.md).

**Steering and theory, later the same day.** After Alex found the first results
unimpressive and asked for proper tools to steer and judge, the line model got
a chooser (`tools/lines/steer_lines.py`: rank four lines a round, the model
learns from the order) and, at his request, harmony and rhythm: the chords
now and next, a pulse, rhythm in beats, and measures of chord tones, tensions,
resolutions, syncopation and triplets to read, target and rank by. Over
ProgGenie progressions its lines put chord tones on 73% of strong beats
(34% untrained); the generators' plainness is now the limit, which the chooser
and richer teachers are for.

### Under all three

- **The reader**: one script that lists library takes marked for learning and
  turns them into examples (a sound and its breath; a call and its answer; a
  line and its context), each carrying its take's id so withdrawing a take
  rebuilds without it (TAKES_NEXT, phase 5).
- **The mark itself**: `learn` on a take, a stretch or a member, starting at
  `no`. Nothing trains on a take until it is marked, from the moment the mark
  exists.
- **Private by default**: training runs on the Mac; layers are private like
  the takes; nothing is sent to an outside service.
