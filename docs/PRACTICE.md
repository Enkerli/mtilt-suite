# Practise with a partner (Take Player)

A practice space inside the Take Player: a musicker plays a line, a bass line, a comping pattern or a
groove shown on a grid, at a tempo they set, and can trade turns with a partner that answers what they
play. First prototype, 2026-12-21, on branch `practice/partner`.

## Why it looks the way it does

Alex's framing (2026-12-21): there are plenty of tools for this online, and they tend to be gamified.
That's not the point here. The music is its own reward, mistakes shouldn't feel bad, and several of
them are discoveries. It's about guiding the learning, and it can become peer learning between the
musicker and the model.

So:

- **Nothing is scored.** No points, streaks, percentages or red notes. A note of one's own is marked
  with a ◆ in a neutral colour and can be kept in the line with a tap (or *Keep my own notes from the
  last pass*, from the keyboard). A note of the line left unplayed is "open": there whenever it's wanted.
- **One quiet hint at most**, and only for something that keeps happening: the same note arriving early
  (or late), the same way, in two of the last three passes. Leaning both ways is feel, and says nothing.
  The hint names the place in plain words and offers keeping it as an option. With *Snap to the beat* on,
  there are no timing hints at all. *Hints* turns them off.
- **The tempo moves only when the musicker moves it.**
- **The line follows the musicker.** A change made in two of the last three passes (the same pitch at the
  same place) becomes part of the line, which says so; *Undo* and *Back to the starting line* are there.
  This is the "learn from one another" half: the line is shared, and both sides move it.

## How it plays

- **Start from** the take that's open in the player (its first four bars, the first part, its chords from
  markers, the chord channel or the notes, as the chord lane reads them), or one of four starters: a
  melody over C Am F G, a bass line over Dm7 G7 Cmaj7, comping on the off-beats, a groove.
- **Along with the line**: one bar of count-in, then the line loops; *Hear the line* and *Click* each
  toggle. After each pass, what was played sits on the grid beside the line.
- **Trading turns with a partner**: turns of 1, 2 or 4 bars. The partner answers each turn from what was
  just played. One control, from *Echo* to *Wander*:
  - echo: the phrase again over the next chords, each note keeping how it sat on its chord (E G C over C
    becomes C E A over Am);
  - towards the middle: some notes step toward the shared line (now and then past it), and places left
    empty may borrow it;
  - wander: the rhythm kept, pitches redrawn along the chord's scale (the mutating loop's idea).
  An empty turn is answered with the line itself. Every answer is seeded, so it's the same for the same
  playing.
- **Snapping**, each its own toggle, as DrawnQurve's X and Y quantize are: *Snap to the beat* (sixteenths,
  eighths, triplet eighths or beats) and *Snap to the scale of each chord* (the usual chord-scale pairing:
  dorian for m7, mixolydian for 7, aeolian for a plain minor triad, and so on, with the chord's own tones
  always in it). Snapping shapes what is compared, answered and kept; what was played is kept whole too.
- **Keep this practice as a take**: one MIDI file with three parts (the line as it was each pass, you,
  the partner) and the chords as markers, brought into the library like any take: private (`localOnly`),
  and training material only if marked so, like every take. In the browser page it's a download.

## Where the notes come from

- The plugin and the app: every note coming into the Take Player (core/HeardNotes.hpp, copied on the
  audio thread, stamped on the wall clock, sent to the page as `takePlayerHeard`). MIDI still passes
  through untouched.
- A browser (docs/excerpts/lab.html): Web MIDI where the browser has it (Brave, Chrome, Edge).
- Everywhere: the computer keyboard (A to K, W E T Y U for the black keys, Z and X for octaves).

A note's time is placed on the page's audio clock less the output latency, since the musicker plays to
what they hear. *Timing and sound* has an offset for whatever is left.

## Where things are

| | |
|---|---|
| `docs/excerpts/practice.mjs` | the pure part: chords and scales, snapping, marks, the hint, the line following, the partner's answer, the MIDI file |
| `docs/excerpts/practice-panel.mjs` | the panel: controls, clock, sound, grid, input |
| `plugins/takeplayer-dpf/core/HeardNotes.hpp` | notes in, for the page |
| `plugins/takeplayer-dpf/page/main.mjs` | *Practise…* in the Take Player, and keeping a practice as a take |

## Not done yet, said plainly

- **Nobody has played it yet**, in a host, in the app or in a browser. The tests drive it with a pretend
  audio clock; the timing against a real controller and a real host is untested.
- **The practice sound is the page's own**, out of the computer's output, not through the host's mixer or
  MIDI out, even with *Play through the host* on. The partner's notes don't go to the host yet.
- **The partner doesn't use the local model yet.** Its answers are made from the musicker's own phrase
  (echo, steps toward the line, the mutating loop's redraw). GloriArp's score-line model (morph toward a
  guide) is the obvious next voice for the middle of the Echo–Wander range.
- **Expression**: velocities are kept; bends, pressure and breath aren't read from what's played yet.
- The host's tempo isn't followed: the practice has its own tempo slider.
- Lines from the library (GloriArp's kept lines) can be practised by opening them in the player first.
