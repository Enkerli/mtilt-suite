# Words for curating material

*Started 2026-12-21 ([ECOSYSTEM.md](ECOSYSTEM.md)), after Alex asked for word labels in curation and model
training, neutral and negative ones included. The list lives in `@enkerli/learner` `words.ts`; the Take
Player carries a checked copy (`docs/excerpts/take-words.mjs`).*

## How a word is used

- **Said of something:** "it is cheesy", "it isn't". Or **compared:** "this one is cheesier than that one",
  "about the same". In the Take Player, under a take or a line: *A word for it*, *It is* / *It isn't*,
  *Compare with*.
- **In a setting.** *Heard* takes the setting in your words ("on its own", "under the sax soli"), and what it
  was heard with travels too. A cheesy melody can serve a cool arrangement, so a word belongs to material in
  a setting: standings for a word weigh each saying by how close its setting is to the one asked about.
- **A word describes; it doesn't judge.** Saying "cheesy" doesn't say you want less of it. Wanting less, or
  going all in until it's so cheesy it's good, is for the model to steer from these sayings (the local model
  work), and a word weighs nothing in a taste profile.
- **Every saying is a choice record** (`choice.ts`, signal `word`, with `word` and `amount`; a
  comparison keeps the one that is more so), kept in the library as a private `choice-log` item. That is
  the one format the model reads.
- **A word of your own is welcome:** it is kept as you wrote it.

## Definitions grow from examples

The definitions below are a few words each. What a word means for you is what you said it of: the Take
Player shows the takes and lines most so far, and `wordExamples` gives the most and least of each word for
the glossary and the model. Over time, each entry here can carry those examples.

## The words

The French labels are first guesses, to check against Québec usage. *Lean* is how the word is usually
heard, not a verdict.

| Word | Français | Lean | Said of | Definition |
|---|---|---|---|---|
| **cheesy** | quétaine | flaw | line, chords, sound, arrangement, groove | Obvious and sentimental, a cliché played straight; it can be the fun of it. |
| **muddy** | brouillé | flaw | chords, sound, arrangement, groove | Parts blur together, often low notes too close or too many at once. |
| **childish** | puéril | flaw | line, chords, arrangement | Too simple for where it is, as in a nursery tune; simple isn't childish everywhere. |
| **meandering** | décousu | flaw | line, chords, arrangement | Wanders without going anywhere: no goal, no return, no shape. |
| **sombre** | sombre | neutral | line, chords, sound, arrangement, tuning | Dark and serious in mood. |
| **unsettled** | instable | neutral | line, chords, rhythm, groove, tuning | Doesn't come to rest; tension that hasn't resolved yet. |
| **funky** | funky | quality | line, rhythm, groove | Syncopated and tight, with space between the hits. |
| **glassy** | cristallin | neutral | sound | Bright, clear and a little cold, like struck glass. |
| **smooth** | fluide | neutral | line, chords, arrangement | Moves by small steps, nothing jars. |
| **spicy** | relevé | quality | chords, line | Added tension: extensions, alterations, unexpected colours. |
| **surprising** | surprenant | neutral | line, chords, rhythm, arrangement | Goes where you didn't expect. |
| **inspiring** | inspirant | quality | line, groove, chords, sound | Makes you want to play along or answer. |
| **cinematic** | cinématographique | neutral | arrangement, chords, sound | Wide, slow and dramatic, as under a film. |
| **woody** | boisé | neutral | sound | Warm and hollow, like a wooden body or room. |
| **rich** | riche | quality | chords, sound, tuning, arrangement | Many things sounding at once, and they blend. |

The first six are Alex's (2026-12-21); the rest come from [DESCRIPTORS.md](DESCRIPTORS.md) (2026-12-20).
