# A broader vocabulary for musicking: words, their ranges, and metaphors across dimensions

*Proposal, 2026-12-21. Alex: "There are many other words used by diverse people to describe musicking phenomena.
Many of these are vague. Yet we can probably find practical examples which help find a range for such descriptors.
Especially in a broad context. Metaphors we can transfer from one dimension to another. From timbre to rhythm… or
even from culinary taste to melodic development." Builds on [WORDS_FROM_MODELS.md](WORDS_FROM_MODELS.md) (words
learned on what the models learned), the word choices of [ECOSYSTEM.md](ECOSYSTEM.md) and
[DESCRIPTORS.md](DESCRIPTORS.md). Sources marked "read" were opened for this page on the day.*

## In short

- **A vague word is a scale, not a definition.** What makes it usable is where its range sits for this musicker, in
  this setting. That range is set by examples: material heard as not at all, a bit, very and all in, and the point
  where it stops working (or works because it goes that far).
- **The words come from four places:** studies that asked people to describe sounds, rhythms and feelings;
  metaphors music theory already uses; correspondences between senses, taste included; and musickers' own words,
  each kept as written, in any language. None of these is the right vocabulary; each is a starting list.
- **Metaphors move between dimensions through a few shared axes** that research keeps finding: bright or dark,
  rough or smooth, heavy or light, tense or at rest, moving on or coming back. A word learned on one dimension gives
  a first guess on another through those axes, and the musicker's answers there take over.

## Where the words come from

| Source | What it offers | Note |
|---|---|---|
| Timbre studies | Three dimensions found in both Greek and English: luminance (brilliant, sharp), texture (rough, harsh, or rounded, soft, warm) and mass (thick, dense, full, or light) (Zacharakis, Pastiadis and Reiss, 2014, read). Twenty scales such as deep/thick/heavy, sparkling/brilliant/bright, shrill/harsh/noisy, raspy/grainy/gravelly, hollow (Reymore and Huron, 2020, used in Reymore and colleagues, 2023, read) | The same word shifts with instrument and register, with small effects: a word's range has to be found in context, not assumed (Reymore and colleagues, 2023) |
| Metaphor in sound | "Metaphors we listen with": brightness, roughness, fullness recur across languages and still work for synthesised sounds with no physical source (Queen Mary's timbre semantics project, read) | Encouraging for transfer: the words outlive the instruments they came from |
| Groove and feeling | Groove felt as entrainment (the urge to move), enjoyment ("fresh", "stimulating") and irritation; timing halfway between quantised and as played grooved most, exaggerated timing irritated (Senn and colleagues, 2016, read). Nine felt emotions: wonder, transcendence, nostalgia, tenderness, peacefulness, joyful activation, power, tension, sadness (GEMS, Zentner, Grandjean and Scherer, 2008) | Gives neutral and negative words for rhythm as well as praise |
| Music theory's metaphors | Melodic gravity, magnetism and inertia (Larson, *Musical Forces*, 2012): falling to rest, pulled to the nearest stable note, carrying on the way it was going | Words of motion and rest: meandering, unsettled, driving |
| Taste and other senses | Sweet and sour matched to higher pitches, bitter to the lowest, sour to louder sounds (Wang, Wang and Spence, 2016, read) | Research gives pitch and loudness for tastes, not melodic development: that mapping is ours to try, and Alex's answers decide |
| Musickers' own words | Cheesy, laid back, in the pocket, dirty, quétaine, and whatever anyone says while curating | Kept as written, per person and per language, never folded into a "correct" synonym |

## A word's range, shown

A word's page in the glossary (and in the Take Player, where labels are given) shows:

1. **One line of what it tends to mean**, as now in `words.ts`, marked as a starting point.
2. **Anchors:** playable examples from the musicker's own answers at not at all, a bit, very and all in, and the
   ones marked "so much it's good". This is the range; it is personal.
3. **Contexts:** where it was said (a line alone, over its chords, in an arrangement, as a groove), since a word
   moves with context. The same melody can be cheesy alone and fine in a cool arrangement.
4. **Relatives:** words that order the same material alike, found from the answers (cheesy and childish may agree;
   meandering and unsettled may not), so near-synonyms are found, not declared.
5. **What goes with it:** the measures that rise and fall with it, as GloriArp shows now, read as a description.

## Moving a word between dimensions

Each dimension the suite has (sound, line, groove, chords, arrangement, tuning) gets a measure on each shared axis:

| Axis | Sound | Line | Groove | Chords |
|---|---|---|---|---|
| bright or dark | spectral centroid | register, rising contour | hats and ride, higher pieces, short notes | high voicing, major colour |
| rough or smooth | roughness, noise | leaps, chromatic steps | timing spread, flams | dissonance, clashes |
| heavy or light | low energy, thickness | low register, long notes | kick and snare weight, loudness | low spread, doubling |
| tense or at rest | beating, attack | unresolved endings, chord tones off the beat | pushing, syncopation | dominants, suspensions |
| moving on or coming back | change over time | leaving and not coming back (meandering) | fills, variation from bar to bar | harmonic rhythm, returns to the tonic |

A word taught on one dimension finds where it sits on the axes there; on another dimension it starts from that
place, as a guess labelled as one. "Sour" taught on timbres starts a melody guess (higher, sharper, louder); a few
answers on melodies then take over, and the guess fades as they come. Cross-dimension questions help too: of three
lines, which goes with this groove's heaviness?

### Built (December 21)

In GloriArp, for lines, grooves and the chords lines play over (packages/learner/src/axes.ts):

- Each axis is measured its own way per dimension, then read as a percentile among the last 80 lines or grooves
  heard, so "brighter than most lines" can meet "brighter than most grooves". Chords are read on raw measures for now.
- A word's place on the axes in a dimension comes from your answers there alone (amounts said and picks among
  three), once five items or more have been answered about and some axis goes with the word clearly.
- A word with a place in one dimension and none in the other can steer there from the guess alone. With answers in
  both, steering blends the word's own fit with the guess; the guess counts half at six answers and fades after.
- The word boxes say where the line or groove playing sits on the axes, what the word goes with here, and what it
  carries from the other dimension, and steering says when it was partly guessed.

Every measure is a first guess at what an axis means in a dimension, open to your correction.

## Directions to pick from

1. **A word book with ranges** (I suggest starting here): gather the words above into the suite's word list, in
   English and French, each with its starting line and room for anchors; show each word's range and relatives in
   the Take Player and GloriArp, from the answers already given. Broadens the vocabulary at once, and every later
   step needs words with ranges.
2. **Shared axes across dimensions:** measure the five axes on lines, grooves and chords (sound later, with Vane),
   place each word on them, and offer a first guess when a word moves to a new dimension.
3. **Taste and other senses as a playground:** sweet, sour, bitter, salty, umami, and texture words (crunchy,
   creamy, sticky), tried on melodies and grooves through steering, with your answers showing which ones carry over.

## Taste as a playground (built December 21)

GloriArp's word boxes for lines and grooves have a row of tastes and textures: sweet, sour, bitter, salty, umami,
crunchy, creamy, sticky (packages/learner/src/taste.ts, with their French names for the word book). Pressing one
makes it the word and steers toward "very" at once. Before anything has been said of it, each starts from where
studies of sound and taste put it on the shared axes:

| Word | Starting place | From |
|---|---|---|
| sweet | bright, smooth, at rest | Crisinel and Spence (2010); Knöferle and Spence (2012) |
| sour | bright, tense, rough | same; Mesz, Trevisan and Sigman (2011) |
| bitter | dark, heavy, rough | same |
| salty | rough (crisp, detached), a little bright | Mesz, Trevisan and Sigman (2011); Wang (2017) |
| umami | heavy, smooth, dark (little studied: a guess) | — |
| crunchy | rough, bright | Zampini and Spence (2004) |
| creamy | smooth, at rest, heavy | Wang (2017) |
| sticky | coming back, heavy, smooth | Wang (2017) |

Your answers decide from there: the starting place counts half at six answers and fades after, and once you have
taught a taste on grooves, lines start from your grooves' place for it instead of from the studies.

## The word book (built December 21)

- **58 words**, up from 15, in the shared list (packages/learner/src/words.ts, mirrored in the Take Player, which
  offers them all): timbre words from the studies above (bright, dark, warm, harsh, rough, thick, thin, hollow,
  grainy, round, sparkling), groove words (heavy, light, laid back, pushing, driving, stiff, loose, in the pocket,
  busy, sparse, fresh), music theory's motion (restless, settled, floating, soaring, circling, tense), felt emotions
  from GEMS (nostalgic, tender, peaceful, joyful, powerful, sad, wondrous), and the tastes and textures. Each has its
  Québec French label, found by either language: "chaud" is warm, "bien calé" is in the pocket. The French labels
  are first guesses to check. A word not in the list is still kept as written.
- **Each word's page** (packages/learner/src/wordbook.ts; GloriArp's Word book panel) shows, from your answers: how
  many, about lines or grooves; its range (how many items you said were not at all, a bit, very, all in, and so much
  it's good); whether that much worked; the settings it was said in; where it sits on the shared axes for lines and
  for grooves; and its relatives, the words that order the same items alike or the other way (rank correlation over
  at least three items said of with both). Relatives are found, never declared.
- **Any word in the book** can be made the word for lines or for grooves from the panel.
- **Not done yet:** playing a word's anchors from the book, and the book's page in the Take Player (it has the words
  and saying them, not the page).
