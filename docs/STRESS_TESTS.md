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

## The open model

`tools/scores/mutopia.py lines` turns the Mutopia MIDI into 1,487 training lines (959 melodies, 528 basses),
marked as source `mutopia`; `train.py open=1` now trains on them with PDMX and OpenScore Lieder. Training runs
on the Mac (PyTorch isn't in the cloud setup), so the model trained with Mutopia hasn't been measured yet.
