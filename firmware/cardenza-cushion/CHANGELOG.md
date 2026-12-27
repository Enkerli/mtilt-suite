# Changelog

`203cli publish` takes a version's release notes from its `## <version>` entry here.

## 0.1.1

- Fixed: the screen and keys could stop answering, with the sound playing on, when a setting changed more than about ten seconds after the one before (with an SD card in, and in the web simulator). The cause is in CardenzaHAL; this version keeps clear of it.

## 0.1.0

The first version.

- Cushion, the MTILT Suite's reverb (Vane's Cushion), on the Cardenza: a feedback delay network of 16 lines and
  48 early reflections a side, its tail on one core and everything else on the other. Within 2e-6 of the
  plug-in's own sums at the same size.
- A USB sound card: what a computer or an iPad plays comes back through the room, over USB and out of the speaker.
- Cushion's ten rooms and all fourteen of its knobs on the keys, each with the room's own value a key away. The
  four decay times drawn as the room's shape.
- Plucked notes, a burst and a click to hear a room by, without a computer. Bypass on ok.
- USB MIDI in: CC 20–33 the knobs, program change the rooms, notes the plucks.
