# Roadmap, wishlist and backlog: where to look

*Written 2026-12-19 for the documentation review. The suite had six documents
that each looked like the roadmap. This page doesn't replace them: it says
which one answers which question, and gives the current picture in one screen.
When this page and one of those disagree, the other one wins, and this page
should be fixed.*

## Which document answers what

| Question | Read | Kept how |
|---|---|---|
| Where does each piece and each idea stand **today**? | [STATUS.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/STATUS.md) | A ledger. Each row says who confirmed it; a check runs with the tests |
| What was done lately, and what has nobody tried yet? | [RELEASE_NOTES_2026-12-19.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/RELEASE_NOTES_2026-12-19.md) | Written per stretch of work; the next notes start from 2026-12-19 |
| What is the plan for **2027**? | [PLAN_2027.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/PLAN_2027.md) | The current front map, written 2026-12-07 |
| What ideas are waiting, in Alex's words? | [BACKLOG.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/BACKLOG.md) | Added as Alex names them; each gets a row in STATUS §4 |
| What is the small local model, and how would it be built? | [MTILT_MODEL_PLAN.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/MTILT_MODEL_PLAN.md) | A plan; nothing in it is built |
| Which branches hold work that isn't on `main`? | [handoff/STATE_OF_PLAY.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/handoff/STATE_OF_PLAY.md) | Left by sessions on Alex's Mac |
| What does one piece plan for itself? | STATUS §5 lists each piece's own roadmap and whether it is current | |
| What was the plan before? | [MASTER_PLAN.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/MASTER_PLAN.md) (the summer 2026 spine), [archive/PLAN_2026-12.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/archive/PLAN_2026-12.md) (December) | Kept as records; not updated |

## The picture on 2026-12-19

### Now: try it, listen to it

Almost everything built in December has been compiled and tested, and almost
nothing has been played. The next step is people, devices and ears, not code.
[TESTING_PLAN.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/TESTING_PLAN.md) lists the sessions.

- The **Take Player** in a host and on an iPad; listening through it.
- **Keep** in each piece (Twirl, Serpe, Vane and Frankensax, Cushion, RND
  Companion, GloriArp), and finding the take in another piece.
- The **library** across a Mac and an iPad, and through iCloud.
- **Consort**'s profiles, modal harmony and the double tonic, by ear.
- The **uninstaller** on a real Mac.

### Next: what is designed and waiting

- **Group takes**: one take across several tracks, with Cushion as the end
  point ([handoff/GROUP_TAKES.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/handoff/GROUP_TAKES.md)).
- **Take folders through iCloud**, and an off switch for Cushion's memory.
- **Windows builds for the DPF pieces** (Consort, GloriArp, Take Player,
  Twirl), and the Linux and Windows installer options (enkerli-juce branch
  `installers/options-portable`).
- **TestFlight** for iPad builds from the cloud, once an App Store Connect key
  is added.
- **The last security items**: a content policy for the site's pages, and the
  testing-kit docs.
- **Consort**: legibility first ("why did it do that?"), then more styles
  (PLAN_2027 §3).

### Later: the direction

- **Takes are the centre** (Alex, 2026-12-14): takes from every piece, a take
  answering a take, sharing as a `.zip` or one HTML page.
- **One library, everywhere**, likely all of it in one iCloud location, and
  movable on a computer because storage costs.
- **The MTILT model**: small, specialised, offline, answering playing with
  playing rather than text ([MTILT_MODEL_PLAN.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/MTILT_MODEL_PLAN.md)). Its
  first phase, recording self-dialogues, needs no model at all.
- **Didactic material** built on open textbooks, with no gatekept sequence
  (BACKLOG items 2 and 19).
- **Libraries of chords, scales and curves** in the shared library (BACKLOG
  items 3, 4, 9 and 12).

### Parked, on purpose

- **The Swift AUv3 line** (MelGen and the Swift twins), archived 2026-12-13;
  the iPad route is DPF and JUCE ([SWIFT_LINE.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/SWIFT_LINE.md)).
- **Vane** is in maintenance by choice; its panel's second pass waits for a
  design direction.
- **Hardware repurposing** (ROLI, Artiphon), PWA packaging, Safari Web MIDI.

## Keeping this page honest

Update it when a release note is written, and only by pointing: a status
belongs in STATUS.md, an idea in BACKLOG.md, a plan in PLAN_2027.md.
