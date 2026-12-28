# Practice: a practice partner

Practice (spelled "Practise" until 27 December 2026: the piece's name is the noun) is a piece of the MTILT Suite of its own: a musicker plays a line, a bass line, a
comping pattern or a groove shown on a grid, at a tempo they set, and can exchange phrases with a partner that
answers what they play. It runs as a plugin (CLAP, VST3, AU, LV2), an app on the Mac, Windows and Linux, an
iPad app with its AUv3, and a page in a browser ([apps/practice](https://github.com/Enkerli/mtilt-suite/blob/main/apps/practice), on the site). Dedicated to
the public domain (CC0 1.0).

It began as a panel inside the Take Player and became a piece of its own on 2026-12-24: hidden behind a button
there, nobody found it, and it has nothing to do with playing takes in particular. First prototype, 2026-12-21, on branch `practice/partner`; the same day, what fits from
Motifs Exchange 0.4 (Alex's browser practice companion, CC0) was brought in: its conversation loop,
colours, hearings, guides, taught feel, charts and rhythms, and breath capture. Then, from Motifs Relay 0.5
(built on Exchange, also CC0): passing a bar round the band, what should stay, borrowed endings and a
vocabulary of remembered takes. Replies and gap fills can come from GloriArp's score-line model.

## On screen (since 27 December 2026)

Practice sits in the suite's plugin frame (`packages/ui/components/plugin-frame.js`, docs/UX_MODEL.md), the
same on the site, in the plugin and in the apps. It is a *study* piece, with a violet accent.

- **The head** names what is open: the line (a starter, a take or file, the call you wrote), its bars, the
  tempo and the way of playing, with a dot once the line has changed since it was chosen. *Continue with…*
  offers the practice (the line, what you played and the replies) to Menagerie as MIDI: a new tab on the
  site, a `.mid` file in the plugin.
- **The status row** says only what the page can observe. On the site: *Input · Web MIDI (the port) or
  Computer keys*, *Output · This browser*, *Clock · Own tempo · 84 BPM*. In the plugin and the apps:
  *Input · Host MIDI* (and *notes seen* once some come), *Output · Local preview · this window, not the
  host*, *Clock · Own tempo, not the host's*. Before play the plugin also says it plainly, under the transport:
  *Local preview · own tempo*. The sound is the page's own, not the host track's (see What isn't done).
- **The page is five cards** (the suite's design language, since 27 December 2026): the turn, the line, your
  part, what was heard from you, and the settings.
- **The turn** holds the choice *Play along* or *Trade phrases*, the turn clock, the suite's three-way
  transport, the tempo, *Count in* and *Beat click*. What belongs to the other way of playing is out of sight.
- **The transport plays and pauses in three directions** (reverse, ping-pong, forward), like every other
  piece's. Press the lit direction to pause; Space does the same outside a field or a ribbon. *Reverse* plays
  the line turned around, its last note first; *ping-pong* plays one round as written and one turned around.
  What you play is compared with the line as it played, a note added from a turned round lands where it
  belongs in the line as written, and turned rounds give no hints and change nothing by themselves. While
  trading, the call is turned around and your turn runs forward.
- **Your part** is four ribbons that follow the chords as they pass: *Guides* (the third and the seventh),
  *Chord*, *Scale* and *Next* (the chord to come), each with its own stability. What you play there is heard
  and kept like notes from an instrument. A drum part has no ribbons: play it from pads or the keyboard.
- **Settings in collapsible sections**: *The line and the chords*, *Guides* (hints and the feel), *Turns and
  announcements* (the way of playing's settings, the voice, sound and timing) and *Pass it round the band*.
  Each is a `<details>` that opens from its heading, all closed to begin with, and each stays as the musicker
  left it, with the other settings.
- **Start from** holds the starters, *Open a MIDI file…*, *Choose one of your takes…* (in the plugin and
  the apps) and *Write a call*, together. An imported take is moved through with **From bar** (since 27
  December 2026), a number field: type any bar of the take (bounded by its bar count, *of 12*) and the line
  is up to four bars from there (*bars 6–9 make the line*; fewer near the end, so no empty bars). It takes
  effect on Enter or on leaving the field, not at each digit. *‹ Earlier bars* and *Later bars ›* step four
  bars and change the same field; *Hear these bars* plays them, and the roll shows them before play. A line
  received from another piece offers *Choose other bars*, which goes to the field.
- **The turn, always in view**: in the middle of the turn clock, over the transport, it says what is
  happening in words: *Count in · 3*, *Listen · 2 bars left*, *Your turn · bar 1 of 2*, *Reply · 1 bar
  left*, *Play along · bar 2 of 4*, then *Paused*. The ring is one part per bar, and a hand moves round
  it. A dot pulses on each beat, ringed on the bar's first
  (it changes without motion when the system asks for reduced motion).
- **Turns said aloud** (since 27 December 2026): the computer's voice says *Count in*, *Listen*, *Your
  turn*, *Reply*, *Play along* and *Paused*, once per phase, never each bar, over the music. It is on by
  default, from *Say each turn aloud* under *Turns and announcements*. *Announce each turn to a screen reader* (in
  the same section) sends the same words, with the bar, to a screen reader; both are toggles, and
  the note under them says what each does. Where the window has no voice (a plugin window without speech, a
  browser without `speechSynthesis`, or a voice that fails), a turn meant to be said aloud goes to the screen
  reader instead, and the note says so. A musicker who turns the voice off keeps it off; settings kept before
  then, where off was only the default, turn it on.
- **The computer keyboard is offered before you play** while no instrument has sent a note: *Play with the
  computer keyboard* turns it on and shows the keys (A to K, W E T Y U for the black keys, Z and X for the
  octave, Shift to accent).
- **Heard from you**, in both ways of playing: after each time round (along), or after each of your turns
  when trading phrases (since 27 December 2026), each note of your own is listed by pitch, bar and beat
  (*D5 · beat 4 of bar 1*) with *Listen*, *Keep* (the note
  goes to your library as MIDI; on the site it downloads) and *Add to line*. Trading, a note of your own is one that isn't in
  the line's phrase (the line, not the call just heard, which may be a reply), and adding it changes the line
  while the trading goes on. The arrow keys move between rows, and the row in focus is ringed on the roll.
  *Add them all to the line*, *Undo the last change to the line* and *Back to the starting line* sit with the
  list. Tapping a ◆ on the roll still adds it, and the list follows. *Use my take* and *Trade from the reply*
  make a new line, so the list starts afresh.
- **Received from another piece**: a MIDI line handed on with *Continue with…* (from Trace, for example)
  opens as the line, with *From Trace: sax line · 4 bars at 120 BPM* above the panel and *Play* and
  *Choose other bars*. Anything else (a Fieldwork study, a Menagerie sound) is named, with the piece that
  reads it, and changes nothing.
- Messages (what was kept, what changed in the line) appear in the frame's foot, once.

The page's address is `apps/practice/`. The old `apps/practise/` address and `doc.html?p=practise` are gone (Alex,
2026-12-27). The plugin's identity (CLAP `com.enkerli.practise`, bundle id, LV2 URI, library app id) keeps the old
spelling so that saved projects and kept takes still open; only the names you see say Practice.

## Why it looks the way it does

Alex's framing (2026-12-21): there are plenty of tools for this online, and they tend to be gamified.
That's not the point here. The music is its own reward, mistakes shouldn't feel bad, and several of
them are discoveries. It's about guiding the learning, and it can become peer learning between the
musicker and the model.

So:

- **Nothing is scored.** No points, streaks, percentages or red notes. A note of one's own is marked
  with a ◆ in a neutral colour and listed under *Heard from you*, where each can be heard and added to the
  line by itself, from the keyboard (or with a tap on the roll). A note of the line left unplayed is "open": there whenever it's wanted.
- **One quiet hint at most**, and only for something that keeps happening: the same note arriving early
  (or late), the same way, in two of the last three passes. Leaning both ways is feel, and says nothing.
  The hint names the place in plain words and offers keeping it as an option. With *Snap to the beat* on,
  there are no timing hints at all. *Hints* turns them off.
- **The tempo moves only when the musicker moves it.**
- **The line follows the musicker.** A change made in two of the last three passes (the same pitch at the
  same place) becomes part of the line, which says so; *Undo* and *Back to the starting line* are there.
  This is the "learn from one another" half: the line is shared, and both sides move it.

## How it plays

- **Start from** one of your takes (*Choose one of your takes…*, in the plugin and the app: any piece's take
  with notes, a GloriArp take or a line from the library) or a MIDI file (*Open a MIDI file…*): up to
  four bars from the bar in *From bar* (the first, to begin with), the first part, its chords from markers,
  the chord channel or the notes, as the chord lane reads them. Or one of four starters (a melody
  over C Am F G, a bass line over Dm7 G7 Cmaj7, comping on the off-beats, a groove), or **a call you
  write**: a chart of one to four bars (`Dm7 | G7 | Cmaj7 | A7`, `Dm7 G7 | Cmaj7`) for melody, bass,
  comping or drums, plain or on a Serpe rhythm (`E(3,8)`, `10010010`, `tresillo`, read by `@enkerli/upi`).
- **Play along**: one bar of count-in, then the line loops; *Hear the line as I play* and *Click*
  each toggle. After each pass, what was played sits on the grid beside the line, and the line can follow
  (above).
- **Trade phrases**, Motifs Exchange's conversation: a bar's count-in, **the call**, **your turn**, then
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
  It is Motifs Exchange's own format (`motifs-exchange-1`): *Export the feel…* and *Open a feel…* move it
  between the two, and between days. Kept in the page's storage until forgotten.
- **Keep this practice as a take**: one MIDI file with three parts (the line or the calls, you with your
  breath, the replies) and the chords as markers, brought into the library like any take: private
  (`localOnly`), and training material only if marked so, like every take. In a browser it's a download.
  The band's *Teach the band* (GloriArp, see BAND.md) takes a MIDI clip, so a kept practice can teach it.

## Pass it round the band (after Motifs Relay)

Under *Pass it round the band*: one bar of the last take (or of a remembered one) goes round the band, four
bars in all. Bar 1 is the call, bar 2 your take, bar 3 one player (bass, melody, keys or drums) takes up
your gesture over new chords, and in bar 4 everyone shares its rhythm: the melody on top, keys adding
shells, the bass on some attacks, the kit mapping accents, and a root and voicing for any chord nobody
played. A gesture is each group of near-simultaneous attacks: its time, length, loudness and how far its
note sits above the chord's root (drums: a degree from the kit piece).

- **What should stay?** One attack, chosen by its note, keeps its distance from the root even with
  *Chord scale* on. On Relay's own example (Blue hinge: D, a late A♭, A, G over Dm7, the A♭ kept), the
  bass plays G, D♭, D, C over G7, and over Cmaj7 the kept note becomes F♯. Released, the chord scale
  pulls D♭ up to D.
- *Beat* and *Chord scale* (the same guides as above) shape bars 3 and 4. **Displacement** moves them one
  step later, round the bar. **Fill gaps** adds up to two short melody notes where there's room (from the
  score-line model, when one is chosen under *Reply with*) and lands an unprotected last note on a chord
  tone. **Guide chords** play quietly under bars 1 to 3.
- **The band plays bar 4** (on by default): keys, bass and drums from the band layer
  (`docs/BAND.md`) play the last bar together. The part closest to your take leads with its rhythm (keys
  for a melody or comping, the bass for a bassline, the kick for a groove), and the others listen to it
  as the band always does (`BarRequest.heard`), then voice-lead, place roots and anticipate the next
  chord. The melody stays the relay's own. Off, bar 4 is Relay's own fixed ensemble.
- **A vocabulary**: *Remember this take* keeps a named bar (up to 48), with its chords, the kept note
  and its breath. **Borrow an ending** gives bar 4 the second half of the most similar other take
  (loudness by sixteenth, then contour). *Export the vocabulary…* and *Open a vocabulary…* use Relay's
  own format (`motifs-relay/1`), so the two share it; opening merges, checks every phrase first and skips
  ones already there. It lasts until the page closes unless *Keep my vocabulary on this computer* is on
  (it can hold your notes and breath).
- **Practise bar 3** makes bar 3 the next call. **Keep the relay as a take** keeps the four bars as MIDI,
  a track per part on the band layer's channels (bass 2, keys 3, drums 10) with your breath on your
  part's track, and the guide chords when on.

## Replies from the score-line model

*Reply with* lists GloriArp's score-line models kept in the suite library (private, like the takes).
With one chosen, melody and bass replies keep the take's opening and the model writes
the rest over the phrase's chords, leaning from your take toward the call as far as *Echo* to *Wander*
says; a taught feel then colours it. Comping and drums still answer as before. Without a model (and in the
browser page, which can't load one yet), the chord scale answers. Motifs Exchange and Relay use their own
local model the same way.

## Where the notes come from

- The plugin and the app: every note and breath controller (CC2) coming into Practice
  (plugins/practice-dpf/core/HeardNotes.hpp, copied on the audio thread, stamped on the wall clock, sent to
  the page as `practiceHeard`). MIDI still passes through untouched.
- A browser (apps/practice): Web MIDI where the browser has it (Brave, Chrome, Edge).
- Listening is through MIDI. The computer keyboard (A to K, W E T Y U for the black keys, Z and X for
  octaves, Shift for an accent) is heard only with *Computer keyboard too* ticked, for trying it without
  an instrument.

## Seeing the line: the roll, the grid, the Grand Staff

The roll is always there. Two more views can be shown under it, each with its own tick box (under *Also show
the line*):

- **On the grid**: the player's own grid view (player.js's isomorphic layouts: Exquis in thirds, the
  harmonic table, Wicki-Hayden, a square grid in fourths), so the line takes the shape it has under your
  fingers on such a controller. It stands upright beside the roll by default, or lies under it.
  Upright, Exquis is the device: 11 rows of 6 and 5, D♯2 at the bottom left as the device starts, moved
  only by whole octaves (as its octave buttons do) to centre the line. The square grid stands as a square,
  5 × 5, growing to 8 × 8 for a wider line and then taller rather than wider (a note 11 semitones away is
  nearer two rows up). Stopped, each of the line's notes is tinted and numbered in the order it first
  comes. Playing, the note due now is lit, the next one ringed with a dashed line, and what you're holding
  gets a dot in your colour. *With each chord's scale* (on by default) lights the scale of the chord
  sounding now, its root in another colour, as Exquis shows its scale; the line's notes are then outlined.
  Tap a cell to hear it. Practice's page carries player.js for it, in every form. The player's own grid, upright, uses the same Exquis and square shapes.
- **On a Grand Staff**: treble and bass staves joined by a brace, with clefs, time signature, noteheads
  and accidentals drawn from Bravura's outlines (Steinberg, SIL Open Font License; the paths are in
  `docs/excerpts/staff-glyphs.mjs`, the licence beside them), so it looks the same everywhere. Notes from
  middle C up sit on the treble staff and the rest on the bass. They line up on the beat (the guide's step
  when *Beat* is on, else sixteenths) and sit where they fall in the bar, as on the roll; heads are black
  below two beats, open from two and whole from four, with stems, but no beams, ties or rests. Spelling
  follows each chord's key (flats for F, B♭, E♭, A♭, D♭, G♭ and their relative minors, sharps otherwise),
  and an accidental lasts the bar. Your notes are open heads in your colour around the line's, and the
  reply is in its own colour. A groove has no staff.

## Where things are

| | |
|---|---|
| `docs/excerpts/practice.mjs` | the pure part: chords and scales, charts, calls, guides, marks, hearings, the hint, the line following, the reply, the taught feel, the MIDI file |
| `docs/excerpts/practice-panel.mjs` | the panel: the two choices, the turn clock and transport, the ribbons, Start from, heard from you, clock, sound, grid, input |
| `apps/practice/` | the page around the panel, the same in a browser (`app.js`) and in the plugin: the plugin frame, its status row and Continue with…, a MIDI file or a take to start from, a line received from another piece; `build.mjs` makes it one file |
| `plugins/practice-dpf/` | the plugin and the apps ([its README](https://github.com/Enkerli/mtilt-suite/blob/main/plugins/practice-dpf/README.md)): `core/PracticeCore.hpp` (the session, the library, the takes folders), `core/HeardNotes.hpp` (notes and breath in) |
| `plugins/practice-dpf/page/main.mjs` | the shell for the page: your takes, the dialogs, the models, the band, keeping a practice as a take |
| `plugins/practice-dpf/page/practice-model.mjs` | replies and gap fills from a score-line model |
| `plugins/practice-dpf/page/practice-band.mjs` | the band under the relay |

## Not done yet, said plainly

- **Nobody has played it yet**, in a host, in the apps, on an iPad or in a browser. The tests drive it with a pretend
  audio clock; the timing against a real controller and a real host is untested.
- **The practice sound is the page's own**, out of the computer's output, not through the host's mixer or
  MIDI out: the plugin's output is silent. The partner's notes don't go to the host yet.
- **Nobody has heard the model's replies** with a real trained model: the tests use the learner's tiny
  test model, which proves the plumbing, not the music.
- **Expression**: velocities and breath (CC2) are kept; bends and pressure aren't read yet.
- **From Motifs Relay, not brought in**: its composed examples and MP3, the separate four-panel view
  (the grid shows the relay in four bands instead), browser storage of the feel beside the vocabulary,
  and its Workspace bus. The band plays bar 4 at its default Funk feel, energy and Follow; no controls
  for them in Practice yet, and no band under the exchange itself.
- **From Motifs Exchange, not brought in**: the backing trio, the pads, MIDI import of a call as such (a MIDI
  file or a take can be the line), the exchanges archive as JSON, turning a take into a Motifs
  Band profile (the band's own *Teach the band* takes a kept practice's MIDI), and the Workspace
  SuiteBus link (Practice hears notes through its host instead). Its local Motifs model isn't
  here: GloriArp's score-line model takes that place, when one is in the library.
- The host's tempo isn't followed: the practice has its own tempo slider.
- In a browser, there is no library: a take comes in as its MIDI file, and the score-line models aren't
  offered (the chord scale answers).
- The settings, the taught feel and a kept vocabulary are the plugin's state, so a project opens on its own
  practice; a new project starts from this computer's last practice.
- Not yet tried in a browser or a host since the frame and the turn indicator (27 December 2026): only in
  tests (vitest with jsdom) and a headless load of both built pages. The same goes for the spoken turns,
  the From bar field, the list of your own notes while trading and the collapsible sections (also 27 December).
- **Whether each plugin window has a voice is unchecked**: the tests use a pretend `speechSynthesis`. A
  window without one (a web view built without speech, or with no voices installed) falls back to the screen
  reader, as described above, but which of the Mac, iPad, Windows and Linux web views speak is not known.
- To try it in a browser, open it on the site (apps/practice/), or build it (`node apps/practice/build.mjs`)
  and open `apps/practice/dist/index.html`.
