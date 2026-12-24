# Stress tests on public-domain material

What the suite's pieces do with real music they were never tuned on: the CC0 and public-domain material of the
test corpus (`packages/fieldwork/sources/test-corpus.json`, where each item says where its licence was read).
Run on 2026-12-23. Each section says how to run it again.

## The material

- **Scores:** the Mutopia Project's CC0 pieces, 915 pieces as 1,073 MIDI files (`mutopia-cc0` in the corpus;
  `tools/scores/mutopia.py` made them: only pieces whose own header says CC0-1.0, composers who died by 1950).
  Of Mutopia's 2,131 pieces, 907 are CC BY or CC BY-SA and were left out, as were 94 LilyPond couldn't render
  and 90 whose files call Scheme outside the score. Plus the six scores kept in the corpus.
- **Notes:** three CC0 electric basses (Karoryfer), VCSL's tenor saxophone, VSCO 2 CE's flute, trumpet and
  solo violin, all CC0.

## Consort, Take Player's Practise, GloriArp (MIDI)

`tools/corpus-midi-stress.mjs` reads each score's melody (its highest line), its bass (its lowest) and a chord
every half bar from all its notes, then runs, on the first eight bars:

| Piece and check | Runs | Failed | Mean time |
|---|---|---|---|
| Consort, SATB | 964 | 294 | 119 ms |
| Consort, barbershop | 964 | 373 | 43 ms |
| Consort, sax soli | 964 | 45 | 22 ms |
| Consort, two counter-lines | 964 | 0 | 1.0 s |
| Practise, reply as lead (each four-bar phrase) | 1,800 | 0 | 2 ms |
| Practise, reply as bass | 1,800 | 5, fixed | 2 ms |
| Practise, gap fills | 1,800 | 0 | 2 ms |
| GloriArp, lines from the score-line model, melody and bass | 1,928 | 0 | 4 ms |
| GloriArp, line analysis, melody and bass | 1,699 | 0 | under 1 ms |

(109 files have fewer than four melody notes in eight bars and were skipped.)

What it found:

- **Consort gives up on a melody that goes past the lead part's range, even by one note.** Its answer is
  "search exhausted" with "outside full range", not a word that the input doesn't fit: a hymn whose melody
  touches C6 once fails in SATB (soprano to A5). Most of the 294 and 373 are instrumental melodies (violin,
  piano, flute) wider than a voice. Moving the melody by octaves into the lead's comfortable range first
  still leaves 161 of 362 (SATB) and 346 of 926 (barbershop) too wide for it. Ideas for Consort: say which
  notes are out of range as invalid input, or offer the octave move itself. Counter-lines and sax soli, with
  wider ranges, nearly always work.
- **Practise answered as bass with notes past MIDI 127** when the take was high (a melody played in the bass
  role) and the reply leaned toward it: the score-line model started its line on the take's first note, outside
  the part's range. Fixed in `packages/learner/src/scoremodel.ts` (the note is moved by octaves into range),
  which GloriArp shares.
- GloriArp's analysis and score lines never failed. With the small fixture model these check the plumbing; with
  a trained model (`CORPUS_MODEL`) they check the lines themselves.

Run it: `node tools/test-corpus.mjs fetch mutopia-cc0`, then
`CORPUS_MIDI=build/mutopia/mid npx vitest run tools/corpus-midi-stress.test.mjs` (add
`CORPUS_MODEL=build/scores/score-lines.json` for a trained model). The normal test run checks the corpus's six
scores.

## Trace (audio)

Every note of each library, traced against the note that sounds (`packages/trace/tools/named-notes.mjs`):

| Recordings | Files | Median against the note | Frames within a quarter tone |
|---|---|---|---|
| VSCO 2 CE flute, sustained | 19 | 0.0 cents | 100% |
| VSCO 2 CE trumpet, sustained | 20 | 0.1 cents | 99.7% |
| Growlybass, every layer and round robin | 224 | −0.7 cents | 99.2% |
| VCSL tenor saxophone, non-vibrato | 46 | 0.0 cents | 98.3% |
| VSCO 2 CE solo violin, arco with vibrato | 30 | 3.8 cents | 96.4% |
| Swagbass, every layer, first round robin | 60 | 2.9 cents | 94.4% |
| Fashionbass, every layer, first round robin | 92 | 0.7 cents | 80.3% |

Fashionbass's misses are octaves on its lowest notes (A0 and F♯0 sit under the bass range's 28 Hz floor, and
its neck pickup gives a weak fundamental).

**Roundtrip on real recordings** (`tools/roundtrip.mjs`: trace, write MPE, play on Menagerie's engines and
Clair, trace again): the four bass notes and tenor sax C3 and D4 come back within 10 cents 97 to 100% of the
time on every synth (median under 2.5 cents). The sax's top note (VCSL E5, an octave above its name) is where it
breaks: Menagerie's waveguide wind stays silent there, and Clair is within 10 cents only 43% of the time
(always within 50).

## Menagerie (audio)

The matcher on four notes of each instrument (`packages/menagerie/tools/corpus-match.mjs`; the table is in
docs/MENAGERIE.md): tenor sax 6.8 (close to "sounds alike"), trumpet 8.0, flute 8.7, violin 10.5, basses 12.3 and
12.6 (same family at best). Plus the waveguide engine's silence on high notes, above.

## A harmonized corpus (Consort and WindCore)

Every line in the CC0 Mutopia set, harmonized and arranged: `tools/harmonize-corpus.mjs` (its steps are named at
the top of the file) and `tools/harmonize-corpus.test.mjs`. For each line, the first 8 bars:

1. **Chords:** three versions from the suite's harmonizer (`packages/harmonize`, `chordVersions`) in the functional
   style and three in the contemporary style, in the meter and key the score's own signatures give (Trace's score
   reader now reads them).
2. **Arrangement:** Consort in its four textures (SATB, barbershop, sax soli, two counterlines). Sax soli takes the
   first contemporary version, the others the first functional one. The line moves by whole octaves to the middle
   of the lead's comfortable range; a note still past the lead's full range is folded in by an octave and counted.
3. **Performance:** each part played on WindCore, Vane's physical saxophone model, by `tools/windcore/play.cpp`
   (a note file in, a WAV out; touching notes a step apart are slurred, the rest tongued; each part's horn a
   little brighter or darker by its place), then mixed.
4. **Listening:** Trace's ensemble tracker on the first 12 seconds of the sax soli, part by part against Consort's notes.

**The corpus** (registry item `harmonized-cc0`, 1.1 MB): 864 lines (113 single lines, 751 top lines of pieces in three or more
parts), 3,456 MIDI arrangements, and `index.json` with each line's source, its licence evidence, its six chord
versions, and each texture's result. The MIDI files are format 1: a named track a part, the meter, the chords as
markers, and CC2 breath before each note, so Vane, or Frankensax on your own computer, plays them as a section.
WindCore's WAVs aren't stored (about 900 MB for the single lines); the test makes them.

**Results**

- Arranged: every line in every texture (113 of 113 single lines, 751 of 751 top lines). Before octave moves and
  folding, a single note past the lead's range made Consort refuse the whole line (the round before this one).
  Folding touched 33 single lines in SATB (184 notes), 35 in barbershop (226) and 12 in sax soli (46); among the
  top lines, 190 in SATB, 264 in barbershop and 28 in sax soli, out of 23,310 melody notes.
- Speed: all six chord versions in 35 ms a line (median); each block texture well under a second, counterlines about 0.9 s.
- **The harmonizer against the composers** (751 top lines, the score's own chords read over each suggested chord's
  span): the first functional version shares the root 46% of the time and 57% of pitch classes; the contemporary
  style 36% and 48%; the best of the three functional versions 62%. Closest on Czerny (58%) and Burgmüller (56%);
  furthest on Bach (38%, 158 lines), whose harmony moves on every beat where the harmonizer changes chords every half
  bar at most.
- **Trace on WindCore sax soli** (one line per work, 45): the median part is followed within 50 cents 58% of the time
  (47% within 10). Lines that move (Hen Wlad, the Mozart horn concerto, O Edo Nihonbashi, a Duke of Norfolk division)
  come back at 71 to 100% for every part; slow lines in close position defeat it. The first Arban study (half notes,
  five horns within a fifth) and Gounod's Ave Maria (the voice enters at bar 5, so the window holds little) come back
  empty: the parts Trace does find there are an octave or a fifth off.
- Most of the pentatonic Japanese folk tunes came back as ii–V–I progressions in C. Neither style used here hears
  them as modal; the harmonizer's modal style might, and isn't in this run.

Per single line (sax soli, contemporary chords; Trace per part lowest first):

| Line | Sax soli chords (first bars) | Trace per part, lowest first (within 50 cents, %) |
|---|---|---|
| Anonymous · division-violin-02 · 1 | Dmaj7#11, Fm7, Bb7, A7 | 95 · 82 · 82 · 71 · 87 |
| Anonymous · division-violin-04 · 1 | Fmaj7#11, Fmaj7#11, Fmaj7#11, Fmaj7#11 | 82 · 100 · 100 · 100 · 100 |
| Anonymous · division-violin-23 · 1 | Fm7, Fm7, Bb7, Bb7 | 62 · 47 · 29 · 23 · 41 |
| Anonymous · division-violin-two-27 · 1 | Gm11, Bbm11, Gm11, Gm11 | 69 · 62 · 38 · 46 · 51 |
| ArbanJB · Arban_first · 1 | Cmaj7, Dm7, G7, Cmaj7 | – · – · 0 · 0 · 0 |
| BachJS · BWV1011 · bwv1011 · 3 | Abmaj7#11, G7#9, G7#9, Cm7 | 95 · 59 · 37 · 20 · 32 |
| BachJS · BWV1013 · bwv1013 · 1 | Am7, Am7, Bm7b5, E7 | 71 · 75 · 42 · 35 · 54 |
| BachJS · BWV508 · BistDuBeiMir | Cmaj7#11, Emaj7#11, Fmaj7#11, Fmaj7#11 | 68 · 66 · 61 · 61 · 59 |
| CavalliniE · CavalliniNo1 | Cmaj7, Dm7, Dm7, G7 | 59 · 42 · 53 · 38 · 35 |
| CavalliniE · CavalliniNo3 | CmM7, CmM7, CmM7, CmM7 | 69 · 13 · 11 · 50 · 51 |
| CavalliniE · CavalliniNo4 | Bm9, Bm9, G#m7b5, G#m7b5 | 41 · 49 · 52 · 49 · 42 |
| CavalliniE · CavalliniNo7 | Am11, Am11, E7b9, E7b9 | 63 · 22 · 27 · 24 · 19 |
| CavalliniE · CavalliniNo8 | Fmaj7#11, Bbmaj7#11, Bbmaj7#11, Bbmaj7#11 | 34 · 21 · 26 · 25 · 18 |
| EcclesH · sonata · 2 | G7, Cm7, Gm7, Gm7 | 77 · 74 · 69 · 77 · 77 |
| FarinelM · division-violin-05 · 1 | Am7, Am7, D7, Am7 | 54 · 66 · 74 · 64 · 58 |
| GounodC · AveMaria | Fmaj7, Dm7, Gm7, C7 | – · – · 0 · 0 · 0 |
| JamesJ · henwlad | Ebmaj7#11, Ebmaj7#11, Abmaj7#11, Abmaj7#11 | 98 · 74 · 95 · 88 · 91 |
| MozartWA · KV299 · Mozart-Concerto · 3 | Cmaj7#11, Cmaj7#11, Cmaj7#11 | 88 · 68 · 48 · 51 · 41 |
| MozartWA · KV447 · mozart-hrn-3 · 1 | Ebmaj7, Fm7, Bb7, Ebmaj7 | 88 · 88 · 79 · 76 · 86 |
| MozartWA · KV560b · k560b · 1 | Gmaj7#11, Gmaj7#11, Bm7, Em7 | 26 · 35 · 54 · 46 · 16 |
| Saint-SaensC · O94 · morceau-de-concert | Cm9, Cm9, G7#9, G7#9 | 94 · 35 · 22 · 35 · 46 |
| Traditional · J95000-Banzai-Bushi | Cmaj7, Cmaj7, Am7, D7 | 64 · 81 · 71 · 46 · 51 |
| Traditional · J95000-YanresoHoi | Cmaj7, Dm7, G7, G7 | 37 · 69 · 73 · 66 · 68 |
| Traditional · J95002-Noue-Bushi | C6, G7, Cmaj7, Cmaj7 | 77 · 57 · 56 · 27 · 39 |
| Traditional · J95002-UmewaSaitaka | C6, Am7, Dm7, G7 | 83 · 54 · 33 · 35 · 73 |
| Traditional · J95004-Doujan | Cmaj7#11, Cmaj7#11, A7b9, A7b9 | 74 · 79 · 83 · 74 · 72 |
| Traditional · J95004-Saakorasa | Am7, Dm7, G7, G7 | 22 · 34 · 68 · 19 · 9 |
| Traditional · J95006-ChidoriMeimei | Cmaj7, Am7, Dm7, G7 | 54 · 60 · 51 · 50 · 58 |
| Traditional · J95010-NisshinDanpan | Cmaj7, Dm7, Dm7, G7 | 35 · 78 · 78 · 83 · 77 |
| Traditional · J95014-Soushi-Bushi | Cmaj7, Cmaj7, Am7, Dm7 | 55 · 56 · 39 · 15 · 35 |
| Traditional · J95016-Shigin-Cho | Gmaj7, Am7, D7, Am7 | 97 · 68 · 70 · 85 · 72 |
| Traditional · JPM001-GonbeGaTanemaku | Cmaj7, Am7, Dm7, G7 | 35 · 45 · 31 · 28 · 22 |
| Traditional · JPM007-O-Edo-Nihonbashi | G7sus4, Fmaj7#11, Fmaj7#11, Am7 | 98 · 86 · 74 · 82 · 85 |
| Traditional · JPM009-Suiryo-Bushi | Cmaj7, Am7 Dm7, G7, Cmaj7 | 79 · 75 · 52 · 63 · 61 |
| Traditional · JPM021-Inshu-Inaba | Dm7, G7, Cmaj7, Am7 | 60 · 58 · 58 · 37 · 39 |
| Traditional · JPM024-Kappore | Gmaj7, Em7, Em7, Am7 | 31 · 57 · 71 · 41 · 41 |
| Traditional · JPM032-K-Honen | Gmaj7, Em7, Am7, D7 | 63 · 62 · 57 · 48 · 48 |
| Traditional · JPM069-Asaku-Tomo | Cm7, F7, F7, Cm7 | 57 · 37 · 49 · 41 · 50 |
| Traditional · JPM077-OkiNoTaisen | Cm11, Cm11, Fmaj7#11, Fmaj7#11 | 48 · 44 · 56 · 58 · 61 |
| Traditional · JPM080-GoshoNoOniwa | Cmaj7, Am7, Dm7, Dm7 | 95 · 74 · 57 · 51 · 72 |
| Traditional · JPM096-Echigo-Jishi-hiragana | Cmaj7, Am7, Am7, Dm7 | 84 · 71 · 49 · 59 · 79 |
| Traditional · JPM096-Echigo-Jishi-katakana | Cmaj7, Am7, Am7, Dm7 | 84 · 71 · 49 · 59 · 79 |
| Traditional · JPM105-Ukiyo-Bushi | Cmaj7, Am7, Am7, Dm7 | 31 · 45 · 75 · 37 · 23 |
| Traditional · RedAppleRag | Gmaj7, Em7, Am7, Am7 | 81 · 73 · 68 · 58 · 62 |
| Traditional · thehollyandtheivy | Fmaj7, Fmaj7, Dm7, Gm7 | 64 · 58 · 82 · 86 · 95 |

Run it on the Mac (Xcode's command-line tools give the compiler WindCore's player needs):

```sh
cd /Users/alex/Documents/Coding/mtilt-suite
git fetch origin && git switch corpus/harmonize && git pull
xcode-select -p || xcode-select --install
node tools/test-corpus.mjs fetch mutopia-cc0
node tools/test-corpus.mjs fetch harmonized-cc0
CORPUS_MIDI=build/mutopia/mid HARMONIZE_OUT=build/harmonized npx vitest run tools/harmonize-corpus.test.mjs
open build/harmonized
```

`build/harmonized-cc0` holds the MIDI corpus; `build/harmonized` the WindCore renders and arrangements of the
single lines (`HARMONIZE_TOPS=1` adds the top lines; `HARMONIZE_LIMIT=10` stops early). For Frankensax, drag a
line's `sax-soli.mid` into Logic Pro: each part lands on its own track, ready for an instrument each.

## The open model

`tools/scores/mutopia.py lines` turns the Mutopia MIDI into 1,487 training lines (959 melodies, 528 basses),
marked as source `mutopia`; `train.py open=1` now trains on them with PDMX and OpenScore Lieder. Training runs
on the Mac (PyTorch isn't in the cloud setup), so the model trained with Mutopia hasn't been measured yet.
