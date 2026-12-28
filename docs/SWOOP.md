# Swoop: a ribbon instrument over a chord chart

Swoop is a piece of the MTILT Suite for playing *between* pitches while following chord changes. You choose a chord
on a pad; each ribbon then offers the notes that fit it (guide tones, chord tones, pentatonic, tensions, or the next
chord's tones), and your finger glides through every pitch in between. It started as Alex's Swoop 0.2 (a single page)
and joined the suite on 2026-12-27, using the suite's chord dictionary, its PCS ring and Menagerie's sounds.

It runs as a page in a browser ([apps/swoop](../apps/swoop)), a plugin in two versions (Swoop, an instrument, and
Swoop MIDI, a MIDI effect; CLAP, VST3, AU, LV2), an app on the Mac, Windows and Linux, an iPad app with its AUv3, and
two firmware prototypes: the 203 Systems Cardenza and the M-VAVE FM-1. Dedicated to the public domain (CC0 1.0).

## Playing it

- **Pads** are the chart's chords. Tap one (or press its number, 1 to 9) to change what the ribbons offer. *Latch*
  keeps a pad sounding until the next one; turn it off for chords that last while you hold.
- **One line.** Swoop is mainly monophonic: several ribbons make one line. Fingers on the ribbons share one voice;
  the latest finger down sounds, and the line glides to it (no new attack), then back to the finger still held when
  it lifts. That is how a line crosses from ribbon to ribbon. On a ribbon at 100 % stability the line strikes each
  note anew, as it does moving between targets there. *A note per finger* (beside *Ribbons…*) makes every finger its
  own note again, as 0.3.0 played.
- **Ribbons alongside the line.** *Ribbons…* adds one or two more ribbons after the others (dashed, a little
  narrower). Their fingers sound *with* the line, on voices of their own, for a note now and then: parallel notes in a
  solo without giving up the line. Each offers one of the pad's sets (chord tones first, then guides; penta,
  tensions or the next chord's tones too), and plays either **its own notes** (a ribbon like the others, with its
  own stability) or **follows the line**: its places are then steps in its set above or below the line (+2, +1, −1,
  −2, −3), so a finger held on −1 plays the chord tone under the line and moves with it as the line moves. An edit of
  a set on a pad is shared with the line's ribbon of the same set.
- **Ribbons** run low to high. Each printed target holds still, and between two targets your finger draws a
  continuous curve. A ribbon's *stability* sets how much it holds: at 0 % there is no plateau, at 100 % only the
  targets sound.
- **Follow the changes.** A held finger glides to its nearest target in the new chord, then moves on from there: F
  over Dm7 stays put on G7, then falls to E on Cmaj7.
- **Sideways motion** bends from where you touched (one or two semitones) and brightens; *tone only* brightens
  without bending. A pen's pressure presses.
- **The keyboard** plays it too: Tab to a ribbon, choose a target with Up and Down, then hold Space or Enter to sound
  it. While it sounds, Up and Down glide to the next target and Left and Right bend; Escape lets go. The number keys
  play the chord pads from anywhere on the page, a ribbon included.
- **The ribbons are the suite's own** (`createRibbons` in packages/ui). Swoop gives them its colours, its swoops and
  its gestures from `apps/swoop/page.mjs`; no other piece draws swoops.
- **A ribbon's set** can be changed from its heading, with the suite's PCS ring or the set's number (C = 1 … B = 2048):
  the same numbers as everywhere else in the suite.

- **Ribbons…** chooses which ribbons show and in what order. Sometimes one ribbon is all you want (*Only this one*
  hides the others while they'd get in the way); sometimes the order matters, since it shapes the gestures (which
  ribbon sits under which finger, which one a slide crosses into). As built, all four show in order: guides, penta,
  tensions, next. Hidden ribbons keep their sets and come back as they were. The choice is kept with the session.

The chart is typed (*Dm7 | G7 | Cmaj7 | A7*), taken from three starters, or read from a MIDI file's markers.

## In the suite

- **Its sound** is Menagerie's: one synth lead for now (Hollow lead), for the ribbons and the pads alike, with one
  level. One sound is lighter on the CPU than the two the first build had; any of Menagerie's other sounds can take
  its place.
- **MPE out.** The line is one MPE note, and each finger alongside it another (in *A note per finger*, every finger), each with its pitch in bends, so a DAW or a hardware synth hears exactly
  what you played. In a plugin the notes go to the host's MIDI out.
- **Two plugins.** *Swoop* is an instrument (AU `aumu`): its sound goes to the host's mixer and its MPE to the MIDI
  out. *Swoop MIDI* is a MIDI effect (AU `aumi`, CLAP note effect): no sound of its own, its MPE for the instrument
  after it, so Logic Pro can put it in a MIDI FX slot in front of any instrument (Vane, Menagerie, an MPE synth).
- **The host's chords** (plugin only): chords held on the track's MIDI in become the pad, so Swoop follows a part
  another piece is playing. This is on from the start (*Follow the host's chords* turns it off); the held chords are
  neither played nor passed on.
- **Another piece's chords, and what comes next.** While another piece leads, the fourth ribbon leans into the
  *next* chord, so Swoop needs to know it. It takes it from the surest source it has: a band's **bar plan** (the
  suite's `bar-plan` message names the next bar's first chord), the chord's place in a **progression** that piece
  shared (or in Swoop's own chart, when the host plays the same changes; a chord that comes twice is placed by the
  one before it), or the **loop learned** from the chords held so far (after one pass, each chord's last follower).
  The status row says which ("next Cmaj7, learned from the loop"), the ribbon's heading says *Next (listening)*
  until it knows, and the pad matching the chord now is underlined. A progression another piece shares becomes
  Swoop's pads, with Undo. Where the chords come from:
  - **Held notes** on the plugin's MIDI input (any piece, any host): the chord now, and the loop learned from them.
  - **The suite's messages** (packages/protocol): in a browser, on the Workspace's channel, where ProgGenie's
    *→ Workspace* button and the Workspace's progression module publish (same site only, as on mtilt.ca); in the
    plugin, as the suite's SysEx frames on its MIDI input, which the core hands to the page. GloriArp's plugin sends
    them while a take loops (each chord with the next, the band's bar plans, the progression), and so does
    Progression Studio's while it plays (each chord with the next, the progression), so a Swoop after either on the
    same track follows its changes; whether they arrive depends on the format and the host (below).
- **Record a take**, then keep it in the library or export it as MIDI. *Continue with…* hands it to Practice or
  Menagerie.
- **Its frame** is the suite's plugin frame: the same top bar, status and handoffs as every other piece.

## On devices (prototypes)

Both are built by CI and checked in simulators; neither has been played on the device yet.

- **Cardenza** (`firmware/cardenza-swoop`): the three key rows are three ribbons (as built: guides or every chord
  tone, pentatonic, tensions), the number keys are pads, and two keys held side by side sound the pitch between
  them. The rows make one line as built (fn and ctrl: a voice per row); fn and tab puts the bottom row alongside the
  line, with its own notes (following the line has no key gesture there yet). Six built-in charts; a synth lead first among its sounds. Not published on the 203 community.
- **FM-1** (mvane-yard, `swoop/`): one voice already (no ribbon alongside yet); white keys play the lead and land on the lane's nearest note, so the keyboard keeps
  its register; leaning on a key slides toward the lane's next note; black keys are the chart's chords, sounding in
  the lead's sound. ALGO picks the lane, PRESET the chart. MPE out over USB.

Both firmwares get their charts from the same model as the page (`packages/swoop`), so the lanes match exactly, and
the same layout (which ribbons, in what order: `packages/swoop/cpp/swoop_layout.h`, the page's rules in C):

| | Cardenza (hold fn) | FM-1 |
| --- | --- | --- |
| focus on one | a key in that row, then let go of fn: the other rows go silent and dark, staying where they are; the same again, every row back | EDIT tapped: only this lane, ALGO stays on it; again, every lane back |
| reorder | a key in one row, then in another: the two rows trade ribbons | EDIT held while ALGO turns: this lane moves earlier or later |
| as built | fn and esc (fn alone: every row back, the order kept) | EDIT and HOME |

Each keeps its layout with its other settings (the Cardenza on its SD card, the FM-1 with SAVE).

## Which hosts pass the suite's SysEx

The chords another plugin sends (GloriArp's take, Progression Studio's progression) travel as SysEx from its MIDI output to Swoop's input. What is
known, 2026-12-27:

| Format | Out of the sender, into Swoop | Checked |
| --- | --- | --- |
| CLAP (Bitwig, Reaper, …) | yes, with the suite's DPF fix (enkerli-dpf patch 0005: DPF's CLAP dropped SysEx both ways) | the built CLAP in a test host |
| LV2 (Linux) | yes: DPF passes SysEx both ways | DPF's code, not run |
| VST3 | in, yes; out, no: DPF's VST3 sends short messages only | DPF's code |
| AU and VST3 on the Mac (clap-wrapper around the CLAP) | not known | |

Whether a host hands SysEx from one plugin to the next on a track is the host's own: not yet tried in Bitwig or
Logic. Where it doesn't, Swoop still follows the chords held on its MIDI input (the chord now, and the loop it
learns), without the next chord ahead of time.

## What isn't done yet

- Tuning beyond 12 equal steps (MTS-ESP), which Swoop 0.2 didn't have either.
- A progression kept in the suite library as Swoop's chart (today a MIDI file's markers).
- Nobody has sent the suite's SysEx from one plugin to another in a real host yet (branches `suite/chords-out`, and `proggenie/chords-out` for Progression Studio).
- Nobody has played it with sound in a browser, a host, a Cardenza or an FM-1: the checks so far are automated.
  That includes the line and the ribbons alongside it (branch `swoop/harmony-ribbons`, 2026-12-27).
- The FM-1 has no ribbon alongside the line; the Cardenza's row alongside plays its own notes only.
- Swoop MIDI on the iPad: not built yet (Swoop's own AUv3 sends its MPE out, which AUM can route). On the Mac it has
  no app of its own; Swoop.app sends MPE out already.
- The Cardenza has no gesture to bring the next chord's ribbon onto a key row; the page's layout can.
