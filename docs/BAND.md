# The band: parts that listen to each other

*Started 2026-12-21 on the `band/ensemble` branch (from `local-model/first-gain`).
Ported from Motifs Band 0.3, a browser trio prototype (CC0) built on this suite
at 748e65a. Alex asked for its band layer in the suite.*

The suite had lines, beats and progressions, but nothing that let one part
hear another. The band adds that layer: drums, bass and keys plan each bar
together before it sounds, one of them leads, and the others follow it as
much as **Follow** says.

## What plays together now

| Where | What |
|---|---|
| `@enkerli/learner` `band.ts` | The band itself: each bar planned, coupled to the leader, published as a `BarPlan`, then played. 4/4; sixteenths, or triplet eighths for Swing. Seeded. |
| `@enkerli/learner` `bandprofile.ts` | A musicker's rhythm profile, taught from MIDI clips, blended in by **My style**. Motifs Band's `motifs-band/1` profiles open too. |
| `@enkerli/protocol` `bar-plan` | The contract: what a bar agreed, sent ahead of it (validated, with a committed vector). |
| GloriArp, source **The band** | The three parts over *Play over* (or the chord channel), on channels 10 (drums), 2 (bass) and 3 (keys), in any mode. Teach the band, My style, profiles in the library, drums from the groove model. |
| `msuite band` | The band headless: a `.mid`, or each bar's plan as NDJSON, live ahead of its bar, for `msuite bridge`. |

## How a bar is made

1. **Plan.** Each part draws its onsets for the bar from its own source: the
   musicker's profile (when My style picks it this bar), the drum groove model
   (drums only, when chosen), or the band's built-in vocabulary.
2. **Listen.** One part leads. With Follow at *f*, each rule fires with a chance
   tied to *f* (Motifs Band's rules, in its order):
   - **Drums lead:** the bass joins the kick and lets go of a few of its own
     onsets; the keys step off the kick's attacks and answer one just before
     the next beat.
   - **Bass leads:** the kick picks up the bass's accents.
   - **Keys lead:** bass and kick underline the keys.
   A silent part still counts: muting is for the ears, not the plan.
3. **Publish.** The result is a `BarPlan`: the bar's chords with their steps,
   the next chord, phrase position, seed, feel, energy, leader, Follow, fill,
   and an accent mask per part (`kick`, `snare`, `bass`, `keys`; bit *i* =
   step *i*, leftmost = LSB). No pitches: each player places its own.
4. **Play.** Pitches come last. The bass plays roots on chord changes and, on
   the bar's last beat, anticipates the next root (straight feels) or leads
   into it by a half step (Swing). The keys voice-lead: rootless voicings when
   the chord has a seventh, the cheapest move from the last voicing. Timing
   settles into the drums' pocket; Energy scales loudness and busyness.

A fill puts toms and snare on the last beat of every so many bars. A beat
from two bars back often returns, so a groove remembers itself.

## The bar plan as a contract

`bar-plan` is a `SuiteMessage` type (still protocol v1). Motifs Band published
each plan about 140 ms before its bar; `msuite band --plans --live` does the
same at a tempo. What reads it today: nothing but the tests and the bridge, which
carries it to the Workspace's tabs. What could read it next, without new
formats:

- **Serpe** could hold a lane to the plan's `kick` (or `bass`) mask, through the
  same path as full beats (`playDrumsHolding`).
- **Consort** could time its comping parts off `keys` and its bass off `bass`.
- **ProgGenie** could fill `chords` and `next` from a live progression.
- A **native host** would publish from one multi-channel MIDI generator with
  the host's transport as the one clock, as Motifs Band's README advises, and
  only later spread across plugin instances once clock, reconnection and
  conflicts are checked in each host.

## Profiles and My style

Teach the band takes a 4/4 MIDI clip that starts on a downbeat, in one feel,
for one part, from one channel (drums: 10 unless chosen). Bass and keys use
`@enkerli/accompaniment`'s StyleModel accumulator (GloriArp's styles) on rhythm
alone: each one-bar grid learns onset rate, loudness, length and timing; Middle
C stands in for every note and the strongest strike stands for a chord. Drums
learn a beat vocabulary: the kit patterns seen on each beat, with loudness and
timing per step and piece. Each new active bar is one observation; silent bars
are skipped.

**My style** is the chance each part with a profile plays from it, each bar:
0 the band's own, 1 the profile every bar. A profile reveals how someone
plays, especially from few examples, so it is kept with the session and, on
*Keep my profile*, in the suite library as a **local-only** `style-model` item
(format `band-rhythm-profile`).

## Licences

- The band's code, its built-in beats and its rhythm prior are written for
  the suite and offered under **CC0**, as Motifs Band's own were. Nothing in
  them is learned from anyone's playing.
- The **Groove MIDI Dataset** (Google, CC BY 4.0) reaches the band only
  through the drum groove model that GloriArp's beats already use, with its
  credit; *Drums from the groove model* is off by default. No Groove data was
  copied in: Motifs Band's `groove.json` stays in Motifs Band, so the band
  layer is the CC0 core and the drum model is the attributed component.
- The test fixtures `band-lesson.mid` and `band-lesson-profile.motifs.json`
  are Motifs Band's practice clip and the profile it learned (CC0).

## Left out, for now

- **Live cues inside a bar:** Motifs Band's Vamp, chord pads and Web MIDI chord
  latching. GloriArp plays a loop of planned bars; it follows the chord channel
  between takes, not mid-bar.
- **Motifs' pitch model** (`modele.json`, trained on its score corpus): the
  band's pitches come from the rules above instead.
- **Meters other than 4/4**, phrase-length timing, song form.
- **A joint model of how a real group shares space.** The interactions are
  explicit rules; learning them would need synchronized ensemble recordings.
- **Readers of `bar-plan`** in Serpe, Consort and ProgGenie (see above).
