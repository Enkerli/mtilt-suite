# A lexicon of musicking terms

*December 21, 2026. Alex: "Let's establish a more extensive learning space for musicking terms. Even if we don't use
them, some of the terms can help us build a deeper understanding of musicking phenomena. […] Let's train the model with
this whole lexicon. Using terms we collate from academic literature as well as from practitioners in the field."*
Builds on [VOCABULARY.md](VOCABULARY.md) (shared axes, taste, the word book) and [WORDS.md](WORDS.md).

## In short

- **164 terms** in `packages/learner/src/lexicon.ts`, each with where it was found, a gloss in our own words, its
  Québec French label (first guesses, to check), what it can be said of, its opposite and near-synonyms, and often a
  starting place on the five shared axes.
- **Five kinds of term**, after Alex's own sorting. The kind says how far to trust a word, and what an answer about it
  can teach.
- **The word model learns from the whole lexicon.** No term starts empty. A term with answers is learned from them. A
  term with none starts from what its relatives have learned (a near-synonym's place, an opposite's turned around),
  else from its place in the lexicon. Answers then take over. In GloriArp, any term can be steered from the start.
- **Concepts, not content.** Only the term and where it was found come from a source; every gloss is ours, so the
  lexicon can be shared openly.

## Five kinds of term

| Kind | What it means | Examples |
|---|---|---|
| On a scale | Easy to place on a scale; hard to say what moves along it | cold to warm, laid back to pushing, busy to sparse |
| Defined, heard differently | A common definition, and people still hear it differently (Reymore and colleagues found the same timbre word shifts with instrument and register) | bright, hollow, raspy, smooth |
| Technical | Needs technical or theoretical knowledge | modal interchange, odd harmonics, augmented sixth, PWM, syncopated |
| Fluid | Widely used and useful, vague and possibly misleading | cinematic, analog, lo-fi, punchy, huge |
| What a sound does | A role in the music, whatever the sound: Alex's "digital organology", where the same sound can be bass, lead or pad depending on how it is played | bass, sub, lead, pad, pluck, stab, arp, drone, riser |

Practitioners already sort sounds this way: u-he's preset browser, as Urs Heckmann put it on KVR, makes its top
categories answer "what function does this sound have?", and Splice's tags mix roles (leads, pads, plucks, stabs, sub,
bass) with character (bright, dirty, airy, lo-fi).

## Where the terms come from

| Source | Kind | What it gave | Read |
|---|---|---|---|
| Reymore, Noble, Saitis, Traube and Wallmark (2023), *Music Perception* 40(3) | study | The 20 timbre scales after Reymore and Huron (2020): deep/thick/heavy, brassy/metallic, woody, smooth/singing/sweet, raspy/grainy/gravelly, muted/veiled, commanding/powerful, ringing, sustained, nasal/buzzy/pinched, sparkling/brilliant/bright, open, shrill/harsh/noisy, airy/breathy, focused/compact, percussive, resonant/vibrant, watery/fluid, pure/clear/clean, hollow | Dec 21 |
| Zacharakis, Pastiadis and Reiss (2014), *Music Perception* | study | Luminance, texture and mass, alike in Greek and English | Dec 21 |
| Senn and colleagues (2016) | study | Groove as the urge to move; fresh, stimulating, irritating | Dec 21 |
| Zentner, Grandjean and Scherer (2008), GEMS | study | Nine felt emotions: wonder, transcendence, nostalgia, tenderness, peacefulness, joyful activation, power, tension, sadness | Dec 21 |
| Larson (2012), *Musical Forces* | study | Melodic gravity, magnetism, inertia | recalled, not reopened |
| *Open Music Theory*, part V, Chromaticism (CC BY-SA 4.0) | study | Modal mixture, Neapolitan, augmented sixth, common-tone chords, chromatic mediants, omnibus, neo-Riemannian, equal division of the octave, chromatic sequences, altered dominants (names only) | Dec 21 |
| Studies of sound and taste (taste.ts) | study | Sweet, sour, bitter, salty, umami, and three textures | Dec 21 |
| Arturia's preset browser | practice | Characteristics tags: bright, dark, aggressive, quiet, hard, soft, complex, simple, short, long, bizarre, acid, ambient, digital, ensemble, noise, soundtrack, funky | Dec 21 |
| u-he's preset browser, on KVR | practice | Categories by function; evolving, distorted, breathy, atonal, lo-fi/hi-fi, PWM, cross-modulation, oscillator sync, drones, soundscape | Dec 21 |
| Splice's preset search | practice | Bright, smooth, dirty, dry, wet, fat, airy, dark, layered, lo-fi, analog, glitch, vintage, 8-bit; roles (leads, pads, plucks, stabs, sub, bass, reese, wobble, risers, swells); cinematic as a genre tag | Dec 21 |
| Future Music on MusicRadar (2018), widescreen cinematic sound design | practice | Widescreen, moody, punch, fizz, huge, impactful, present, dramatic; what "cinematic" was tied to in practice (long dense reverb tails, sub drops on the root, layered dark and bright hits) | Dec 21 |
| Alex | musicker | Cold to warm, brightness, modal interchange, odd harmonics, cinematic, digital organology, and the words given before | Dec 21 |

**Farnell and "cinematic":** Alex recalled it as Andy Farnell's favourite word. In what I could read (an interview with
Farnell on designingsound.org), he uses "cinematic sound" once, about computational audio for film, and doesn't
comment on the word itself. So that recollection stays unconfirmed; it may be in his book or talks.

**Still to read:** the Sound Wheel of Pedersen and Zacharov (2015), now in ITU-R BS.2399, a vocabulary for describing
reproduced sound; the SAFE project's descriptors from producers using plug-ins (De Man, Stables and colleagues, 2014),
whose papers didn't open here; Native Instruments' NKS "Characters" tags (formerly "Modes"); more synth and music-tech
video talk, which needs transcripts.

## How the model learns from it

The suite has no model of language, and the lexicon doesn't need one: a term's meaning is where it sits among the
lines and grooves a musicker hears, set by their answers (WORDS_FROM_MODELS.md, VOCABULARY.md). The lexicon adds what
holds between terms:

1. **Starting places.** 140 terms have a place on the shared axes (bright, rough, heavy, tense, moving on),
   written from the gloss and the source, marked as a guess. Steering works from it before any answer.
2. **Relatives.** Opposites and near-synonyms, linked both ways. Once "warm" has been answered about, "cold" starts
   from warm's place turned around, and "round" from warm's place as it is. GloriArp says which words a guess came
   from.
3. **Answers take over.** With answers on the term itself, steering blends its own fit with the guess; the guess counts
   half at six answers and fades after.

The word book lists every term, grouped by kind, with its gloss, sources, relatives and places on the axes.

## Definitions (gathered December 21)

[DEFINITIONS.md](DEFINITIONS.md) gives every term's definitions from the sources, paraphrased, each naming its source,
and says how they relate: they agree (29 terms), differ (27), are vague by their own account (5), come from one source
so far (55), appear only as a label such as a preset tag (31), or have no source definition yet (17). The data is in
`packages/learner/src/definitions.ts`; GloriArp's word book shows it. Where sources differ, the note says how: "warm"
is agreed as more low middle and softer highs, but its cause (frequency balance, analog distortion, even harmonics) is
argued; "harsh" sits at 2 kHz for one glossary and 3 to 6 kHz for another; "airy" is breath for the studies and the top
octave for audio glossaries.

## Measured terms (built December 21)

`packages/learner/src/measures.ts` computes 25 measures for the technical terms the suite can read from what it plays.
Each gives 0 to 1 and a few words of what it counted, read in the key of the first chord unless a key is chosen.

| Material | Terms | What is counted |
|---|---|---|
| Lines | stepwise, leapy, chromatic, diatonic, syncopated, swung, straight, resolved, unresolved, circling, busy, sparse | moves by step or leap; notes outside the key; notes off the beat that carry over; off-beat eighths landing late; the last note on or off its chord; figures heard again; notes a beat |
| Grooves | syncopated, swung, straight, tight, loose, laid back, pushing, busy, sparse | hits and accents on off-sixteenths; how late the off-beats land; timing spread; kick and snare ahead of or behind the beat; hits a bar |
| Progressions | modal interchange, chromatic, diatonic, Neapolitan, augmented sixth, chromatic mediant, altered dominant, equal division of the octave, resolved, unresolved | chords borrowed from the parallel mode; chord notes outside the key; a major chord on the lowered 2nd; the lowered 6th with the raised 4th; moves by a third to a chord sharing at most one note; dominants with altered 5ths or 9ths; root moves by thirds; ending home |

In GloriArp, the word box shows the measure for the line, groove or chords playing. Once four items have been
answered about, it says how far the answers agree with the measure (rank correlation). Answers that run against the
measure say something about the word: the musicker may mean something else by it. Before any answer, a measured term
steers by its measure.

A measure is one definition put to work, not the word's meaning: "syncopated" here counts notes off the beat that
carry over, and someone else might count accents.

## Next

- **The lexicon in the Take Player**, which has the word list but not these terms yet.
- **Sound**: most timbre terms wait for a piece that reads audio (Vane, Flue).
