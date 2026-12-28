# clap-chords-check

Does a CLAP plug-in send the suite's chords, and does another take them in? A small CLAP host, no DAW
(`clap_chords_check.cpp`, one file): it loads a sender (GloriArp, Progression Studio) with a saved state, plays the
host transport, and lists the notes, the suite's SysEx frames and the chords they carry. Given a receiver (Cushion),
it feeds those events to it and says whether its note port takes MIDI and whether it processed them.

If the chords come out here but not in Bitwig, Bitwig is where they are lost; if they don't come out here, the
sender's build is. (Bitwig drops SysEx between plug-ins: checked 2026-12-28.)

It also checks the two ways around such a host:

- **Channel 16:** the chord held as notes on channel 16 (GloriArp's "Chords as notes on 16", off by default because
  Vane, Frankensax and Menagerie play channel 16 as one of their MPE channels). `--chord-notes on` turns it on in the
  saved state for the run.
- **The suite folder:** the chord now, which GloriArp and Progression Studio leave in `<library>/chords/`
  (`packages/library/native/SuiteChords.hpp`) for Cushion and Swoop. The run gives the sender a library folder of its
  own and reads it as it plays.

```sh
git clone --depth 1 https://github.com/free-audio/clap        # the CLAP headers, once
c++ -std=c++17 -O1 clap_chords_check.cpp -I clap/include -o clap_chords_check   # add -ldl -lpthread on Linux
./clap_chords_check <GloriArp.clap> --state <saved state> [--seconds 16] [--bpm 110] [--receiver <Cushion.clap>] [--chord-notes on]
```

`--state` takes a Bitwig `.clap-preset` (the files in a `.dawproject`'s `plugins/` folder: unzip it) or the
plug-in's own state bytes. A `.clap` can be a file, a macOS bundle, or DPF's Linux folder.

Checked on Linux, 2026-12-28: GloriArp (branch `proggenie/chords-out`) restored from a Bitwig project sends 86 notes
and 8 chord messages (Dm7 G7 Cmaj7 A7, twice) in 16 s at 110 bpm, and Cushion (Vane branch `cushion/keeps-midi`)
takes them.

Checked on Linux, 2026-12-28, branch `chords/around-bitwig`: the same GloriArp state, 12 s, sends Dm7 G7 Cmaj7 A7 Dm7 G7
all three ways (SysEx, held on channel 16 with `--chord-notes on`, and in the suite folder, whose file goes when the
plug-in closes); Cushion takes the 180 events.
