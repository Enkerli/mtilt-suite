# Exquisite Fingerings in C++

`Fingerings.hpp` (CC0, header-only C++17) is the app's Exquis grid in intervals
mode (`src/core/grid.js`) and its fingering suggestions
(`src/analysis/fingering-synthesizer.js`) as the app makes them with no
handprints: the same pads, fingers, scores and order. The Cardenza firmware
(`firmware/cardenza-exquisite`) uses it.

```cpp
#include "Fingerings.hpp"
auto list = fingerings::suggest({0, 4, 7, 11}, 48, fingerings::Hand::Right, 10);
// list[0].positions: row, col, midiNote, finger (1 thumb .. 5); list[0].score
```

`native.test.js` (vitest) compiles `test/fingering_check.cpp` and compares it
with the JavaScript on every chord of the picker on every root, both hands, six
base notes, and 600 seeded random pitch-class sets: 3,192 cases, 43,029
suggestions. It is skipped where there is no `c++`.

With handprints the app also learns from your own fingerings; that part is not
ported.
