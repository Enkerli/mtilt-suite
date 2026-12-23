# ProgGenie in C++

`ProgGenie.hpp` ports `@enkerli/proggen`'s generator to header-only C++:
the Markov walk (variety, temperature, the trigram "smart" blend), the
cadence and circle-of-fifths methods, harmonic-rhythm plans, realization in
a key, voicing shapes, voice leading (strict, loose, none) with Tymoczko's
minimal L1 voice leading, and next-chord suggestions. Made for the Cardenza
firmware (`firmware/cardenza-proggenie`), usable anywhere.

The same seed gives the same labels, chord symbols and voicings as the JS.
The walk runs in double, as the JS does; do not build it with
`-fsingle-precision-constant`. Curation, sections, reharm and modulation
are not ported.

`ProgGenieTables.hpp` is generated from `src/data/*.json`:

    node packages/proggen/cpp/tools/export_tables.mjs

Check against the JS:

    node packages/proggen/cpp/test/reference.mjs > /tmp/cases.txt
    c++ -std=c++17 -O2 -I packages/proggen/cpp packages/proggen/cpp/test/reference_test.cpp -o /tmp/pg_ref
    /tmp/pg_ref /tmp/cases.txt

CC0, like the package.
