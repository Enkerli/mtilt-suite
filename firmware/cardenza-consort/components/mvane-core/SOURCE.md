# mvane-core

These files are mvane yard's `core/`, copied unchanged from
[Enkerli/mvane-yard](https://github.com/Enkerli/mvane-yard) at commit 624a99f
(2026-12-23). They are GPL-3.0-only (LICENSE here), so the Consort firmware is too.

- `arrange.c/h`: the arranger, a port of the suite's `@enkerli/arrange` (Consort's engine).
- `arrtake.c/h`: a take split into a line and chords, arranged in three versions, played.
- `rec.c/h`: the retrospective recorder.
- `intone.c/h`: adaptive intonation (each chord a slice of one harmonic series).
- `chords.c/h`, `chord_dict.h`: chords from a scale degree, and the suite's chord dictionary.
- `port.h`: what they need from C's library.

The tests and their vectors stay in mvane yard (`core/*_test.c`). To update, copy the same
files from a newer commit and change the commit above.
