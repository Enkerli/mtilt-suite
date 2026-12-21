# Practise with a partner (Take Player)

A practice space inside the Take Player: a musicker plays a line, a bass line, a comping pattern or a
groove shown on a grid, at a tempo they set, and can exchange phrases with a partner that answers what
they play. First prototype, 2026-12-21, on branch `practice/partner`; the same day, what fits from
Motifs Exchange 0.4 (Alex's browser practice companion, CC0) was brought in: its conversation loop,
colours, hearings, guides, taught feel, charts and rhythms, and breath capture.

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
  markers, the chord channel or the notes, as the chord lane reads them), one of four starters (a melody
  over C Am F G, a bass line over Dm7 G7 Cmaj7, comping on the off-beats, a groove), or **a call you
  write**: a chart of one to four bars (`Dm7 | G7 | Cmaj7 | A7`, `Dm7 G7 | Cmaj7`) for melody, bass,
  comping or drums, plain or on a Serpe rhythm (`E(3,8)`, `10010010`, `tresillo`, read by `@enkerli/upi`).
- **Along with the line**: one bar of count-in, then the line loops; *Hear the line as I play* and *Click*
  each toggle. After each pass, what was played sits on the grid beside the line, and the line can follow
  (above).
- **Exchange phrases**, Motifs Exchange's conversation: a bar's count-in, **the call**, **your turn**, then
  **the reply**. *I'll start* goes from the count straight to your turn. *Keep trading* makes the reply the
  next call, heard once, as the reply. **Silence ends the exchange**, and nothing from that turn is kept.
  The phrase is the whole line, or its first bar or two. One control, from *Echo* to *Wander*, says how
  far the reply goes from what was played:
  - echo: the phrase again, as played (over other chords, each note keeps how it sat on its chord);
  - towards the middle: the opening is kept intact and the ending varies, stepping toward the call (now and
    then past it), and places left empty may borrow it; comping turns its last voicing over, drums add an
    answering stroke;
  - wander: the rhythm kept, pitches redrawn along the chord's scale (the mutating loop's idea).
  After an exchange: *Hear the call*, *My take as played*, *With the guides*, *Hear the reply*, *Use my
  take* (it becomes the line), *Trade from the reply* (the reply becomes the call, and a new exchange
  starts), *Another reply* (another seed, from the same take), *First reply*.
- **Colours, not grades**: the line or the call in green, what you played in ochre, the reply in purple,
  the player's own colours (`--vp-note`, `--vp-cc`, `--vp-note2`), in light and dark. Tap the grid to hear
  the nearest note.
- **Hearings**: in an exchange, the differences between the call and your take, each as *one possible
  hearing*, one at a time (‹ ›): another colour ("A♭4 in place of F4 over Dm7. Hear both colours.", with
  *Hear both*), a note ahead or behind ("about 180 ms behind the call. Listen for the space that
  creates."), a note added, room left around one. Pairing by place and pitch is approximate. *Hints* off
  keeps it all musical.
- **The guides**, each its own toggle: *Beat* pulls a copy of what was played toward sixteenths, triplet
  eighths or eighths, by a strength, and *with my learned timing* aims at where the taught feel puts each
  step; *Chord scale* then brings pitches to the nearest note of each chord's scale (dorian for m7,
  mixolydian for 7, aeolian for a plain minor triad, and so on, the chord's own tones always in it). The
  guides shape what is compared, heard back and replied to. What was played is kept as played.
- **Teach this feel**, a separate, deliberate choice: from the last take, running averages of where each
  attack sits against its step, how hard and how long, per role and place in the bar, per subdivision
  (drums per kit piece). Never pitches, never the chart. Replies lean toward it, and the beat can use it.
  It is Motifs Exchange's own format (`motifs-exchange-1`): *Save the feel…* and *Open a feel…* move it
  between the two, and between days. Kept in the page's storage until forgotten.
- **Keep this practice as a take**: one MIDI file with three parts (the line or the calls, you with your
  breath, the replies) and the chords as markers, brought into the library like any take: private
  (`localOnly`), and training material only if marked so, like every take. In a browser it's a download.
  The band's *Teach the band* (branch `band/ensemble`) takes a MIDI clip, so a kept practice can teach it.

## Where the notes come from

- The plugin and the app: every note and breath controller (CC2) coming into the Take Player
  (core/HeardNotes.hpp, copied on the audio thread, stamped on the wall clock, sent to the page as
  `takePlayerHeard`). MIDI still passes through untouched.
- A browser (docs/excerpts/lab.html): Web MIDI where the browser has it (Brave, Chrome, Edge).
- Everywhere: the computer keyboard (A to K, W E T Y U for the black keys, Z and X for octaves, Shift for
  an accent).

A note's time is placed on the page's audio clock less the output latency, since the musicker plays to
what they hear. *Timing and sound* has an offset for whatever is left.

## Where things are

| | |
|---|---|
| `docs/excerpts/practice.mjs` | the pure part: chords and scales, charts, calls, guides, marks, hearings, the hint, the line following, the reply, the taught feel, the MIDI file |
| `docs/excerpts/practice-panel.mjs` | the panel: controls, clock, sound, grid, input |
| `plugins/takeplayer-dpf/core/HeardNotes.hpp` | notes and breath in, for the page |
| `plugins/takeplayer-dpf/page/main.mjs` | *Practise…* in the Take Player, and keeping a practice as a take |

## Not done yet, said plainly

- **Nobody has played it yet**, in a host, in the app or in a browser. The tests drive it with a pretend
  audio clock; the timing against a real controller and a real host is untested.
- **The practice sound is the page's own**, out of the computer's output, not through the host's mixer or
  MIDI out, even with *Play through the host* on. The partner's notes don't go to the host yet.
- **The partner doesn't use the local model yet.** Its answers are made from the musicker's own phrase
  (echo, steps toward the line, the mutating loop's redraw). GloriArp's score-line model (morph toward a
  guide) is the obvious next voice for the middle of the Echo–Wander range.
- **Expression**: velocities and breath (CC2) are kept; bends and pressure aren't read yet.
- **From Motifs Exchange, not brought in**: the backing trio, the pads, MIDI import of a call (the Take
  Player opens takes and MIDI files already), the exchanges archive as JSON, turning a take into a Motifs
  Band profile (the band's own *Teach the band* takes a kept practice's MIDI), and the Workspace
  SuiteBus link (the Take Player hears notes through its host instead). Its local Motifs model, which
  varies reply endings, isn't here: replies vary along the chord scale and toward the call.
- The host's tempo isn't followed: the practice has its own tempo slider.
- Lines from the library (GloriArp's kept lines) can be practised by opening them in the player first.
- To try it in a browser, serve the repository's folder (not only docs/excerpts: the page reads
  packages/upi) and open `docs/excerpts/lab.html`.
