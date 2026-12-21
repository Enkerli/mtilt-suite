# The local model: what published work offers, and what fits the suite

*Written 2026-12-20, after Alex asked to build the local model "from insight shared online about musicking
models". Every source below was read for this page (the page itself, not a search snippet), on the day. Where
a page did not state a licence, this page says so rather than guess. Builds on
[LOCAL_MODEL_START.md](LOCAL_MODEL_START.md) and [DESCRIPTORS.md](DESCRIPTORS.md), which named some of these
from memory.*

## In short

- **The strongest lesson for the suite is an order of work, not a model:** train on what the suite's own
  engines make for themselves, guess in one step, then refine against the musicker's material and ear. It
  recurs in sound matching (Yee-King 2018; Masuda and Saito 2021, 2023; FlowSynth), in performance models
  (GrooVAE's "inverse transformations") and in personal adaptation (MIDI-RWKV's state tuning).
- **Measures have to be checked before they steer.** Two recent studies find that which distance works depends
  on the synthesizer, and that a cheap check (concordance: does the measure rank patches in the right order?)
  predicts which will train well. That is exactly what went wrong with the first patch fit.
- **Comparisons work, and they are personal.** Large studies (MusicRL) get about 60% agreement between people;
  small personal ones (SocialEQ, Sequential Gallery, Wekinator) reach useful results in 5 to 40 answers when
  the questions are chosen well and repeats measure the ear's own consistency.
- **Built today** (Vane branch `local-model/from-research`): a check of which measure points toward the right
  WindCore patch, and a guesser trained on WindCore's own renders whose checked shortlist the search can start
  from. On a patch WindCore can make, the shortlist beats 20 generations of search with a twelfth of the
  renders (3.05 against 3.52 dB) and gets closer with every batch of lessons; on Alex's Dio Smoothie take the
  gain is small (12.2 to 11.3 dB). The check found that brightness, noise and tilt lose their way when the take
  rings on in a room, while shape and attack hold. Results in
  [the Vane note](https://github.com/Enkerli/Vane/blob/local-model/from-research/docs/guess-and-concordance.md).

## Three recommendations, in order of how clearly they should be heard

1. **Guess, then refine, for patches (built).** A network trained on WindCore's own renders guesses a patch from
   a take's sound; match.py's search and the steer page start from that guess, not from the default. Checked
   with concordance first, so the search's measure is one that points the right way, with and without a room
   ringing on in the take. Heard so far: clear on a patch WindCore can make, small on Alex's take, where the
   next gain is lessons drawn around kept and factory patches rather than at random.
2. **A personal layer, and richer teachers, for lines.** MIDI-RWKV tunes only a model's starting state on a
   musicker's material, in about four minutes on a CPU, and listeners preferred it to the base model and to
   LoRA. The line model is a GRU: its starting state is the same kind of personal layer, small enough to keep
   per profile beside the takes. For harmonic language and rhythm, the Weimar Jazz Database (456 transcribed
   solos with beats, chords and per-note loudness and pitch modulation, ODbL) is the richest open teacher found,
   mostly wind players; the Groove MIDI Dataset (CC BY 4.0) is the open teacher for feel in drums (Serpe,
   GloriArp). The database's host is not reachable from this cloud session, so the converter waits for a
   download on the Mac.
3. **Fewer, better questions, for words and patches.** Sequential Gallery reached satisfying settings of 10 to
   12 controls in about five rounds of picking from a grid; SocialEQ learns a word from 40 ratings with 15 of
   them repeats that measure the rater's own consistency. For the suite: a grid over the two or three controls
   concordance says a measure can hear, and repeated questions in `ask.py` so a word knows how sure its answers
   are.

## Sources, by direction

### Learning from a musicker's choices

| Source | What it offers | Fit for the suite | Code and data |
|---|---|---|---|
| [MusicRL](https://arxiv.org/html/2402.04229v1) (Cideron et al., Google DeepMind, 2024) | 300,000 pairwise preferences from users of a text-to-music app; a Bradley-Terry reward model reaches about 60% accuracy; fine-tuning on it wins 74% of listening comparisons against the base model. Personalisation is named as future work, on "smaller, but highly relevant" data | Confirms comparisons as the signal, and how noisy a crowd is. The MTILT version is the narrow one they leave open: one musicker's comparisons, one musicker's reward. Not the method (RL on a large audio model) | Not released |
| [Sequential Line Search](https://koyama.xyz/project/sequential_line_search/) (Koyama et al., SIGGRAPH 2017) | Bayesian optimisation where each question is a single slider through the design space; a Gaussian process with a Bradley-Terry-Luce likelihood; results settle in 4 to 5 rounds for 6 photo controls, tested up to 20 | A one-slider question is easier to answer than ranking four. A slider through WindCore's controls, chosen where the model is least sure | Code linked from the page; its licence is not stated there |
| [Sequential Gallery](https://www.koyama.xyz/project/sequential_gallery/download/author-version.pdf) (Koyama, Sato, Goto, 2020) | The same idea with a 2D grid: pick the best tile, the grid zooms in; in a small study five of six people were satisfied within 15 rounds (mean 5.4) with 10 to 12 controls. The authors warn that Bayesian optimisation weakens beyond about 20 controls | The steer page's four candidates become a 3x3 grid over two directions that matter. WindCore has 27 controls, so pick the directions first (concordance's "who hears what" says which) | Not released at writing |
| [The Machine Learning Algorithm as Creative Musical Tool](https://arxiv.org/pdf/1611.00379) (Fiebrink and Caramiaux, 2016), on Wekinator | Small training sets made by the musician, retraining in seconds, training data as design material, models judged by playing them; cross-validation is a poor guide to subjective quality | The stance of every chooser in the suite. Keep retraining under a few seconds; let the musicker add, remove and re-mark examples | Wekinator is free software; licence not checked here |

### Words for sounds and lines

| Source | What it offers | Fit | Code and data |
|---|---|---|---|
| [SocialEQ](https://interactiveaudiolab.github.io/assets/papers/cartwright_pardo_collintel_2014.pdf) (Cartwright and Pardo, 2014) | A word learned from 40 rated examples, 15 of them repeats; each person's concept is weighted by how consistent their repeats were; 388 English and 384 Spanish words from 676 people, some shared across languages ("warm" near "profundo") | `ask.py` can repeat a few questions to measure the ear's consistency and weight a word by it; a word stays personal, and shared meaning shows up as overlap between musickers, not a definition | Data collected online; licence not checked |
| [Zacharakis, Pastiadis and Reiss, 2014](https://joshreiss.github.io/documents/2014/Zacharakis%20Pastiadis%20Reiss%20-%20Music%20Perception.pdf) | Three dimensions of timbre words, luminance, texture and mass, shared by English and Greek listeners with differences ("sharp" sits with "brilliant" in English, "harsh" in Greek); texture follows the energy of upper partials, mass follows inharmonicity and centroid movement | Where to start "glassy" for a patch: the features that already exist (centre, tilt, flatness) plus centroid movement and inharmonicity | Paper only |
| [Metaphors We Listen With](https://comma.eecs.qmul.ac.uk/projects/timbre_metaphors/) (Queen Mary, 2021 to now) | Sound designers programming FM sounds from words: five dimensions (sharpness, mass, clarity, percussiveness, rawness); "thickness" was made mostly with envelopes; experts and novices rate words consistently | Words for patches can live in envelopes and movement, not only spectra: listen.py's attack and note-level movement belong in the patch word features | No released ratings found |
| [Audio Commons timbral models](https://pypi.org/project/timbral_models/) (University of Surrey) | Hardness, depth, brightness, roughness, warmth, sharpness, boominess (regressions on listener ratings) and a reverberant or not classifier | Ready-made, local features to seed patch words and Cushion's reverb words ("woody"), beside listen.py | Apache 2.0 |

### A synth that adapts a patch to a recording

| Source | What it offers | Fit | Code and data |
|---|---|---|---|
| [Yee-King, Fedden and d'Inverno, 2018](https://eprints-gro.gold.ac.uk/22516/1/myk_lf_vsti_programming.pdf) | Programming Dexed (a DX7) from a sound: a bidirectional LSTM trained on 60,000 self-rendered random presets matched about as well as a hill climber that ran for hours, and answers in near real time | The guesser built today, at WindCore's scale: self-rendered lessons, one-step guess | Framework on Zenodo; licence not checked |
| [Masuda and Saito, 2021 and 2023](https://hyakuchiki.github.io/SSSSM-DDSP/), as summarised in the [DDSP review](https://www.frontiersin.org/journals/signal-processing/articles/10.3389/frsip.2023.1284100/pdf) (Hayes et al., 2023) | A parameter loss on synthetic pairs first, a spectral loss on real sounds after; a spectral loss alone trained poorly for a subtractive synth | Guess (a parameter loss on WindCore's pairs) then refine (match.py's search on the take) is that order, without needing a differentiable WindCore | Code linked from the project page; licence not stated there |
| [Evaluating Sound Similarity Metrics for Differentiable, Iterative Sound-Matching](https://arxiv.org/abs/2506.22628) (2025) | 16 synth and loss pairs, 300 trials each: "loss function performance is highly dependent on the synthesizer"; parameter error, spectral distance and listening only moderately agree | No measure can be trusted on WindCore without checking it on WindCore | Not checked |
| [Rethinking Magnitude Compression in Spectral Losses](https://arxiv.org/pdf/2610.22962) (2026) | Concordance: how often a loss ranks candidates in the right order of distance from the answer; it predicted the best loss on all three systems tested; the common linear plus log hybrid was never best | `concordance.py`, built today: which measure to trust, near and far, and what each one hears | Not checked |
| [FlowSynth](https://acids.ircam.fr/flowsynth) (Esling et al., IRCAM, 2020) | A learned, invertible map between a space of sounds and a synth's parameters: macro controls, semantic directions, parameters from audio, voice control | The next step after the guesser: a small space of WindCore patches whose directions can carry words ("glassier") and follow a voice, which Vane's VoiceTracker already reads | Code linked from the page; licence not stated there |
| [MIDI-DDSP](https://ar5iv.labs.arxiv.org/html/2112.09312) (Wu et al., 2022) | Note-level expression read from audio: volume, volume fluctuation, where the peak falls, vibrato, brightness, attack noise; learned from 13 string and wind instruments (URMP) | Those note-level numbers are in `sound_profile.py`, so the guesser hears how a note moves, not only its average spectrum ("spectrum movement", as Alex put it). Later, the line model can write them as per-note targets for Vane | [Code](https://github.com/magenta/midi-ddsp); licence not checked here |

### Expressive lines, harmony and rhythm

| Source | What it offers | Fit | Code and data |
|---|---|---|---|
| [Notochord](https://github.com/Intelligent-Instruments-Lab/notochord) (Shepardson et al.) | A real-time MIDI performance model; any part of an event can be fixed and the rest filled in; fine-tuning with the recurrent core frozen | The line model is already Notochord-sized. Worth borrowing: fixing part of a note (its pitch from a qurve, its timing from a played rhythm) and letting the model fill the rest | MIT |
| [Anticipatory Music Transformer](https://crfm.stanford.edu/2023/06/16/anticipatory-music-transformer.html) (Thickstun et al., 2023) | Infilling from the past and some known future notes; accompaniment from a melody; 128M to 360M parameters on Lakh MIDI | Too big to run inside a plugin, but its idea (knowing what comes next) is what the line model's next-chord input does. As an offline teacher, mind its caveat that Lakh MIDI's copyright status may be narrower than its CC BY 4.0 licence | Apache 2.0 (code and weights) |
| [MIDI-RWKV](https://arxiv.org/html/2506.13001v2) (2025) | A 35M model; state tuning (only the starting state is trained) on 99 songs in about 4 minutes, CPU possible; listeners (28) preferred it to the base model and to LoRA | The personal layer for the line model: tune only the GRU's starting state on a musicker's marked takes, one small file per profile | Released with the paper; licence not named |
| [GrooVAE](https://ar5iv.labs.arxiv.org/html/1905.06118) (Gillick et al., 2019) | Learning by undoing a simplification: quantized drums in, microtiming and velocity out; listeners could not reliably tell its humanised grooves from real ones | Serpe's feel layer and GloriArp's push: quantize the musicker's own takes to make the pairs, learn to put the feel back | [Groove MIDI Dataset](https://magenta.tensorflow.org/datasets/groove): CC BY 4.0 (13.6 hours, 10 drummers) |
| [Weimar Jazz Database](https://jazzomat.hfm-weimar.de/download/download.html) (Jazzomat project) | 456 transcribed solos: notes with beats, chords, loudness and pitch modulation per note; mostly saxophone and trumpet | The richest open teacher for harmonic language over changes and for swing, from wind players. Not reachable from this cloud session; download on the Mac | Database: ODbL. The MIDI zip's licence is not stated |

### Interplay between a musicker and the code

| Source | What it offers | Fit | Code and data |
|---|---|---|---|
| [The Continuator](https://csl.sony.fr/wp-content/uploads/2002/09/pachet-02f.pdf) (Pachet, 2002) | Learns the player's style as they play: phrases cut at pauses, a variable-order Markov tree, falling back to coarser descriptions when it has no match, biased toward what was just played; players called it "a musical amplifying mirror" | The narrow MTILT version of interplay: answer from the musicker's own last phrases, no corpus at all, beside the line model's general knowledge | Paper only |
| [ReaLJam](https://arxiv.org/html/2502.21267v1) (2025) | Live chord accompaniment that plans ahead: chords in a commit window are fixed, later ones may change, and both are shown falling toward a keyboard; it listens for a few bars before joining; pianists wanted control over every setting | Show what the model plans to play before it plays it; listen before joining (the chooser sessions already found that space at the start matters) | Not released |
| [Somax2](https://reach.ircam.fr/index.php/2024/01/27/somax2/) (IRCAM, REACH) | Co-improvisation that recombines a corpus while listening to the musician; several agents can listen to each other | A corpus that is the musicker's own takes; agents that listen to each other mirror the suite's pieces answering one another | Max and Python; licence not stated on the page |

## What did not fit, and why

- **Large text-to-music models and their reward tuning** (MusicRL and the like): the scale, the cloud and the
  goal (finished tracks) are the opposite of the suite's. Kept: comparisons as the signal.
- **Differentiable versions of WindCore**: a big rewrite for a gain the guess-then-refine order gets without it.
- **Lakh MIDI as a teacher**: its licence is CC BY 4.0, but the Anticipatory Music Transformer's authors warn
  its copyright status may be narrower; the suite's own engines and the open sets above come first.

## Built today, and how to hear it

On Vane's `local-model/from-research` branch: `WindCore/tools/concordance.py`, `sound_profile.py` and
`guess.py`, with results and how to run them in
[docs/guess-and-concordance.md](https://github.com/Enkerli/Vane/blob/local-model/from-research/docs/guess-and-concordance.md).
Nothing in them touches the files the line model and patch chooser work lives in; they import match.py and
listen.py as they are.
