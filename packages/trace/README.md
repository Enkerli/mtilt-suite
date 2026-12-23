# Trace (`@enkerli/trace`)

Unquantized pitch curves from recordings: one melodic line in, a curve in hertz out, every 4 ms, never
rounded to a scale. Exports CSV, JSON, MIDI with pitch bend, and SVG. The guide, with how it listens and how
well it does, is [docs/TRACE.md](../../docs/TRACE.md).

```sh
node packages/trace/src/cli.js take.wav --preset voice   # take.trace.csv, .json, .mid, .svg beside it
node packages/trace/src/cli.js demo trace-demo           # test lines as WAVs, with their true curves
node packages/trace/tools/compare.mjs [--no-pyin]        # the benchmark
node packages/trace/tools/named-notes.mjs <folder> --preset sax --middle-c C3   # single-note samples
```

Plain JavaScript modules (`src/index.js`) that run in Node and in a browser. CC0.
