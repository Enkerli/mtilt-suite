# Learner in C++

`Learner.hpp` is the learner (`src/`) for hosts without JavaScript: the
Cardenza firmware first. Header-only C++17, no dependencies beyond the
standard library.

What it covers: reading chords and bar notation the way `@enkerli/theory`
does (absolute symbols, and Roman numerals in C major), the harmony layer,
cells, the model, generation with the suite's morpher, realization, and
live learning bar by bar (`LiveSession`), down to the loop a host plays.

What it leaves out: chord detection (a bar is always learned over the chords
it is given), the chord channel, MIDI files, model JSON, traces and spelling.

`LearnerChordTables.hpp` is generated from the theory package's dictionary:

```sh
node packages/learner/cpp/tools/export_tables.mjs packages/theory/dist/index.js \
  packages/theory/src/chordSymbol.ts > packages/learner/cpp/LearnerChordTables.hpp
```

`native.test.js` (run with the suite's tests) builds `test/learner_check.cpp`
and puts the same chords, progressions, live bars and takes through both
learners (`test/check.mjs`): every note has to match. To run the check by
hand against built dists:

```sh
c++ -std=c++17 -O2 -o /tmp/learner_check packages/learner/cpp/test/learner_check.cpp
node packages/learner/cpp/test/check.mjs /tmp/learner_check
```
