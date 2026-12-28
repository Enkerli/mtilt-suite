# clap-chords-check

Does a CLAP plug-in send the suite's chords, and does another take them in? A small CLAP host, no DAW
(`clap_chords_check.cpp`, one file): it loads a sender (GloriArp, Progression Studio) with a saved state, plays the
host transport, and lists the notes, the suite's SysEx frames and the chords they carry. Given a receiver (Cushion),
it feeds those events to it and says whether its note port takes MIDI and whether it processed them.

If the chords come out here but not in Bitwig, Bitwig is where they are lost; if they don't come out here, the
sender's build is.

```sh
git clone --depth 1 https://github.com/free-audio/clap        # the CLAP headers, once
c++ -std=c++17 -O1 clap_chords_check.cpp -I clap/include -o clap_chords_check   # add -ldl on Linux
./clap_chords_check <GloriArp.clap> --state <saved state> [--seconds 16] [--bpm 110] [--receiver <Cushion.clap>]
```

`--state` takes a Bitwig `.clap-preset` (the files in a `.dawproject`'s `plugins/` folder: unzip it) or the
plug-in's own state bytes. A `.clap` can be a file, a macOS bundle, or DPF's Linux folder.

Checked on Linux, 2026-12-28: GloriArp (branch `proggenie/chords-out`) restored from a Bitwig project sends 86 notes
and 8 chord messages (Dm7 G7 Cmaj7 A7, twice) in 16 s at 110 bpm, and Cushion (Vane branch `cushion/keeps-midi`)
takes them.
