# What Keep means, piece by piece (2026-12-20)

*Alex confirmed the definition on 2026-12-20. The renames in the table are
done on mtilt-suite `takes/every-take-opens` (GloriArp, ProgGenie, RND
Companion's seed list, Consort). Consort's own Keep keeps what it played
(Alex, 2026-12-20, below).*

## The definition

**Keep** saves what just happened, after it happened, as a **take** in the
suite library. It reaches back (since the last change, a number of bars,
since play started, everything still in memory), so nothing waits on a
record button. It never writes over anything, and every take opens in the
Take Player. Keep is only that.

Everything else that today says "Keep" gets its own plain word:

- **Save to the library**: a setting, a style, a model, a profile, picks
  (nothing is played back; nothing reaches back).
- **Export**: files for another program (MIDI, MusicXML, SynthV, a zip).
- **More like this / Less like this**: marking part of a version so a taste
  learns from it.
- **Like / Pass**: rating something in a list (a seed, a progression).

## Each piece: Keep now, and what it would become

| Piece | What its "Keep" does now | Under the definition |
|---|---|---|
| Twirl | Keeps a take, reaching back (marks what you did) | Stays |
| Serpe (page and plugin) | Keeps a take of what the engine played | Stays |
| Vane, Frankensax | Keeps a take: notes and sound, the last phrase up to two minutes ("Keep more"). With a Group set (2026-12-20), keeps one take for everyone in the group, each adding its part (LIBRARY_SPEC §8.5) | Stays |
| Vane FX | Keeps a take of its input, two minutes | Stays |
| Cushion | No button: answers another piece's Keep with its dry and wet sound, only for its group's takes and takes it heard (2026-12-20) | Stays |
| RND Companion | Keeps a take since the seed changed (notes; its sound since 2026-12-20) | Stays |
| RND Companion, seed list | Rates a seed "keep" or "pass" | Like / Pass |
| GloriArp | "Keep take": saves the take now playing | Stays (it is a take) |
| GloriArp | "Keep these choices": saves taps and settings for learning | Save to the library |
| ProgGenie | Saves likes and cuts, generator settings, a profile snapshot ("Keep…" in the tooltips) | Save to the library |
| Consort, Keep menu | Exports MIDI, MusicXML, SynthV, a zip (and, since 2026-12-20, a take of the chosen version) | Menu renamed Export; a Keep button in the plugin keeps what Consort just played (done 2026-12-20) |
| Consort, "Keep this bit / Not this bit" | Marks part of a melody for its taste | More like this / Less like this |
| Consort, "Keep the bars" | Arranges a line over the bars as they are | Use these bars |

## What a take always holds, wherever it comes from

- every lane that has something in it (notes, gestures, curves, sound) on
  one timeline (LIBRARY_SPEC §8);
- its sound when the piece has one (Vane's, the RND's, Twirl's in a
  browser), else the Take Player's sketch synth stands in, through the host
  and with a spectrogram, as a recorded sound would;
- where it reached back to (`keep.reach`), and what plays the setup again.

## Consort's Keep: what it played (Alex, 2026-12-20)

Asked whether Consort's Keep keeps what it **played** or the **version
chosen**, Alex answered "What it played". The plugin remembers the last two
minutes of what it sent out (`plugins/consort-dpf/core/PlayedMemory.hpp`);
its Keep button writes the last phrase as a take in `Takes/Consort/`, a notes
lane per part, named after the parts, and announces it to the library
(`ConsortKeep.hpp`, messages `consortKeep` and `consortKept`). The chosen
version as a take stays in the Export menu, as an export.
