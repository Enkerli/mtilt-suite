# Trace (`@enkerli/trace`)

Unquantized pitch curves from recordings: one melodic line in, a curve in hertz out, every 4 ms, never
rounded to a scale. Exports CSV, JSON, MPE MIDI (plays as traced on Vane, Clair, Menagerie) and SVG; traces the
voices of a small ensemble and names their chords; takes corrections and learns profiles. The guide, with how it listens and how
well it does, is [docs/TRACE.md](../../docs/TRACE.md).

```sh
node packages/trace/src/cli.js take.wav --preset voice   # take.trace.csv, .json, .mid, .svg beside it
node packages/trace/src/cli.js demo trace-demo           # test lines as WAVs, with their true curves
node packages/trace/tools/compare.mjs [--no-pyin]        # the benchmark
node packages/trace/tools/named-notes.mjs <folder> --preset sax --middle-c C3   # single-note samples
node packages/trace/src/cli.js voices <file.wav> --voices 4    # every voice, chords with their voicings
node packages/trace/src/cli.js train <folder> --middle-c C3 --out p.json   # learn a profile from named notes
node packages/trace/src/cli.js <file.wav> --profile p.json --hints fixes.json
node packages/trace/tools/roundtrip.mjs                         # trace, play on suite synths, trace again
```

Plain JavaScript modules (`src/index.js`) that run in Node and in a browser. CC0.
