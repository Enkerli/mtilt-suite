# Swoop for the Cardenza

## Unreleased (2026-12-27)

- One line, as built: the rows share one voice (channel 2), as the page's ribbons now do. The row whose latest key came
  down last leads; the line glides to it, and back to the row still held when it lets go, with no new attack. fn and
  ctrl switches to a voice per row (as 0.1.0 played). fn and tab puts the bottom row alongside the line: its own voice
  on its own channel, for a note now and then with the line (the page's ribbons alongside, with their own notes; the
  page's "follows the line" has no key gesture here yet). Both kept on the SD card.
- The board's layout, the page's own (packages/swoop's, in C: `packages/swoop/cpp/swoop_layout.h`): hold fn and press
  a key in one row, then let go, and only that row plays (the others go silent and dark, staying where they are); the
  same again brings every row back. A key in one row then in another swaps their ribbons; fn alone shows every row;
  fn and esc puts the rows back as built. Kept on the SD card.
- The first sound is a synth lead, the page's Hollow lead (Silk reed is second). An SD card's saved sound number now
  names the next sound in the list.
- Not yet built here: CI builds it.

## 0.1.0 (2026-12-27)

- First version, not yet played on a Cardenza: three key rows that follow a chord chart (guides or every chord tone,
  pentatonic, tensions), gliding between targets, two neighbours held for the pitch between them, tab to bend; eight
  pads latched on 1 to 8; six charts built in; eight of Menagerie's sounds; Swoop's MPE out over USB MIDI.
