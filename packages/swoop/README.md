# @enkerli/swoop

Swoop's model, shared by its page (`apps/swoop`), its plugin and app (`plugins/swoop-dpf`) and, in C/C++, its
hardware firmwares (`firmware/cardenza-swoop`, and mvane yard's `swoop/` for the FM-1). Free of the DOM and of audio.

- `chord(symbol)`, `parseChart(text)`: pads from chord symbols, through the suite's dictionary (`@enkerli/theory`).
- `laneMask(chords, i, lane, { full })`: the pitch-class set (the suite's mask, C = 1) a ribbon shows for a pad.
- `laneNotes(mask)`, `pitchAt(pos, notes, stability)`, `gesture(g, notes, stability, bend)`: the targets and the
  curve between them.
- `MpeOut`: MPE voices (lower zone, ±48), with glide. `smf(events)`, `marker(text)`: a take as a MIDI file.
- `chordsFromMarkers`, `chordFromHeld`: pads from a MIDI file's chord markers, or from notes held on a host's track.
- `lineLeader`: one line across the ribbons (the latest finger down leads). `harmony`, `addHarmony`,
  `removeHarmony`, `harmonyMask`, `followNote`, `FOLLOW_STEPS`: up to two ribbons alongside the line, free or
  following it by steps in their set.
- `ChordFollower`, `fromSuiteMessage`, `sameChord`: following another piece's chords with the next one (a bar plan,
  a shared progression or the chart, or the loop learned from the chords heard).
- `layout`, `focusLane`, `toggleLane`, `moveLane`, `swapLanes`, `showAll`: the board's layout (which ribbons show,
  in what order), kept with the session; `rowsFor` and `stopsFor` say what a device's key rows or its one-lane knob
  show. `cpp/swoop_layout.h` is the same rules in C for the firmwares (`cpp/layout.test.js` compares them).

The guide to the piece: [docs/SWOOP.md](../../docs/SWOOP.md). CC0.
