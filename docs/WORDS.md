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
| **bright** | brillant | neutral | sound, line, chords, groove | Energy up high: high notes, upper partials, hats and cymbals. |
| **dark** | obscur | neutral | sound, line, chords, groove | Energy down low, little up top; not the same as sad. |
| **warm** | chaud | quality | sound, chords, arrangement | Full in the low middle and soft on top. |
| **harsh** | âpre | flaw | sound, chords, line | Rough and sharp at once; can grate, or bite on purpose. |
| **rough** | rugueux | neutral | sound, line, groove, chords | Uneven grain: leaps, clashes, loose timing, noise. |
| **thick** | épais | neutral | sound, chords, arrangement | Dense and full, many things close together. |
| **thin** | mince | neutral | sound, chords, arrangement | Little body; few things, or only high ones. |
| **hollow** | creux | neutral | sound, chords | Something missing in the middle, as in open fifths or a clarinet's low notes. |
| **grainy** | granuleux | neutral | sound | Made of small rough bits, like gravel or a scratchy bow. |
| **round** | rond | quality | sound, line | Soft edges and a full middle, nothing sticking out. |
| **sparkling** | scintillant | quality | sound, line, groove | Many small bright points, quick and light. |
| **heavy** | lourd | neutral | groove, sound, line, arrangement | Weight on the low and strong beats; it lands. |
| **light** | léger | neutral | groove, sound, line, arrangement | Little weight; it floats over the beat. |
| **laid back** | détendu | neutral | groove, rhythm, line | Sits a little behind the beat, unhurried. |
| **pushing** | pressé | neutral | groove, rhythm, line | Sits a little ahead of the beat, leaning forward. |
| **driving** | entraînant | quality | groove, rhythm, line | Steady and insistent; it carries you along. |
| **stiff** | raide | flaw | groove, rhythm | Too even in time and loudness, as if typed in. |
| **loose** | lâche | neutral | groove, rhythm | Timing spread out; relaxed, or sloppy, depending. |
| **in the pocket** | bien calé | quality | groove, rhythm | Exactly where the groove wants it; makes you move. |
| **busy** | chargé | neutral | groove, rhythm, line, arrangement | Many events, little space. |
| **sparse** | dépouillé | neutral | groove, rhythm, line, arrangement | Few events, much space. |
| **fresh** | frais | quality | groove, line, chords, sound | Lively and new to the ear; the opposite of worn. |
| **restless** | agité | neutral | line, chords, rhythm, groove | Keeps moving, never settles for long. |
| **settled** | posé | neutral | line, chords, rhythm, groove | At rest, on stable notes and strong beats. |
| **floating** | flottant | neutral | line, chords, sound, arrangement | Little pull toward any rest; hangs in the air. |
| **soaring** | planant | quality | line, arrangement | Rises and holds up there. |
| **circling** | qui tourne en rond | neutral | line, chords | Keeps coming back to the same few notes or chords. |
| **tense** | tendu | neutral | line, chords, rhythm, groove, sound | Pulls toward a release that hasn't come. |
| **nostalgic** | nostalgique | neutral | line, chords, sound, arrangement | Brings back a time or a place, often with longing. |
| **tender** | tendre | neutral | line, chords, sound | Gentle and close. |
| **peaceful** | paisible | neutral | line, chords, sound, groove | Calm, nothing asks for attention. |
| **joyful** | joyeux | neutral | line, chords, groove, arrangement | Bright and active; makes you want to move. |
| **powerful** | puissant | neutral | groove, sound, chords, arrangement | Strong and full; it carries weight. |
| **sad** | triste | neutral | line, chords, sound | Low in energy and dark in colour, felt as sorrow. |
| **wondrous** | merveilleux | neutral | chords, sound, arrangement | Strange and beautiful at once; you stop to listen. |
| **sweet** | sucré | neutral | line, chords, sound, groove | High, smooth and consonant, as studies of sound and taste find. |
| **sour** | acide | neutral | line, chords, sound, groove | High, sharp and a little dissonant. |
| **bitter** | amer | neutral | line, chords, sound, groove | Low, dark and rough. |
| **salty** | salé | neutral | line, groove, sound | Crisp and detached. |
| **umami** | umami | neutral | line, chords, sound, groove | Savoury, full and round: a guess, as few studies have tried it. |
| **crunchy** | croquant | neutral | groove, sound, line, chords | Sharp, short attacks that break. |
| **creamy** | onctueux | neutral | sound, line, chords | Smooth and full, legato, no edges. |
| **sticky** | collant | neutral | line, groove | Holds on and keeps coming back. |

The first six are Alex's (2026-12-21); the rest come from [DESCRIPTORS.md](DESCRIPTORS.md) (2026-12-20).
