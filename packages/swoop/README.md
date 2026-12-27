# @enkerli/swoop

Swoop's model, shared by its page (`apps/swoop`), its plugin and app (`plugins/swoop-dpf`) and, in C/C++, its
hardware firmwares (`firmware/cardenza-swoop`, and mvane yard's `swoop/` for the FM-1). Free of the DOM and of audio.

- `chord(symbol)`, `parseChart(text)`: pads from chord symbols, through the suite's dictionary (`@enkerli/theory`).
- `laneMask(chords, i, lane, { full })`: the pitch-class set (the suite's mask, C = 1) a ribbon shows for a pad.
- `laneNotes(mask)`, `pitchAt(pos, notes, stability)`, `gesture(g, notes, stability, bend)`: the targets and the
  curve between them.
- `MpeOut`: MPE voices (lower zone, ±48), with glide. `smf(events)`, `marker(text)`: a take as a MIDI file.
- `chordsFromMarkers`, `chordFromHeld`: pads from a MIDI file's chord markers, or from notes held on a host's track.

The guide to the piece: [docs/SWOOP.md](../../docs/SWOOP.md). CC0.
