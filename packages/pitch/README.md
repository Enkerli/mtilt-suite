# Pitch (`@enkerli/pitch`)

The suite's pitch tracking, in one place since 2026-12-27 (decision 12 in the Claude Doc "MTILT suite: who does
what"). Trace's tracker, moved here so Fieldwork listens with the same code; neither feeds the other.

- `track(x, sampleRate, opts)`: one line out of a recording, a point every 4 ms, never snapped to a scale
  (pYIN candidates after Mauch and Dixon, a Viterbi line, refinement between samples, salience and corrections).
  Trace's guide, [docs/TRACE.md](../../docs/TRACE.md), says how it listens and how well it does.
- `yin(x, start, n, sampleRate, { fMin, fMax, threshold })`: one frame's fundamental and its clarity, on the same
  difference function. Fieldwork's analysis of held notes (`packages/fieldwork/src/analyze.js`) uses it.
- `hzToMidi`, `midiToHz`, `cents`, `fft`, `yinAnalyser`, `parabola`, `median`, `seeded`: the tools under both.

Who uses it: `packages/trace` (its `src/track.js` and `src/dsp.js` now pass these on, so older imports keep
working) and `packages/fieldwork` (`src/analyze.js`; `src/dsp.js` passes `yin`, `hzToMidi` and `midiToHz` on).
Trace's polyphonic and ensemble tracking stay in `packages/trace`: only Trace uses them.

Plain JavaScript modules that run in Node and in a browser, imported by relative path like the suite's other
packages. CC0 1.0.
