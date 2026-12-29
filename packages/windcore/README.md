# WindCore (the suite's copy)

Vane's wind instrument model: a single reed on a conical bore, with a mouthpiece, tone holes, a mouth that shapes
vowels and a body, played with breath. Written from the published acoustics literature (the sources are in
`cpp/WindCore.h` and in Vane's `WindCore/README.md`). Twenty-seven character controls, each 0 to 1, from the player
(mouth, embouchure, air) to the horn (cone, holes, bell, body), the hands (fingers, tongue, chiff) and life (wobble,
drift, vibrato).

Here it is one of Menagerie's engines (`packages/menagerie/src/engines/borrowed.js` in JS,
`packages/menagerie/cpp/MenagerieBorrowed.hpp` in C++), as Clair is. Where the files come from and how they are kept
in step with Vane: [SOURCE.md](SOURCE.md). Public domain (the Unlicense, as Vane).

| | |
| --- | --- |
| `cpp/` | Vane's headers, unchanged: the engine, the character layer and its tables, the synthetic breath |
| `windcore.mjs` | the same in JS, for Menagerie's page, matcher and morph |
| `windcore-data.mjs` | the controls and tables, written from `cpp/WindCoreData.h` by `tools/build-data.mjs` |
| `windcore.test.js` | the JS against the C++: one performance through both |
