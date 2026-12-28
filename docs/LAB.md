# The Lab: making sounds

*Written 2026-12-27, when the Lab became a piece of its own (Alex's answer in the Claude Doc "MTILT suite: who
does what, what to decide, and the road to installers", decision 1: "Lab", CLAP `com.enkerli.lab`, AU `aumu`
`MLab`, an instrument). It was Fieldwork's Sound lab for a day, and Menagerie's breeding and modelling tabs before
that.*

The Lab makes sounds out of old ones, on Menagerie's sixteen engines. What it makes is an ordinary Menagerie sound
(`menagerie-preset`): played in Menagerie, saved as a file, or kept in the suite library. It is a workbench, on the
Study side of the suite (docs/UX_MODEL.md), between Fieldwork, which learns sound studies from recordings, and
Menagerie, which plays sounds. That is one path in, not the only one: the Lab takes any recording or sound, and
Menagerie stands on its own.

```
Fieldwork (a study) ──→ Lab (sounds from it) ──→ Menagerie (plays them)
         recording, sound file, Menagerie's sound ──↗
```

The browser page is `apps/lab` (on the site at `apps/lab/`); the plugin and app are `plugins/lab-dpf`. Both use
the same page, in the suite's frame. The layout is a plain working one; the design channel is drawing the suite's
cohesive layouts.

## What it does

- **The bench.** One sound at a time is on the bench: its name in the head, *Hear a phrase*, and the keys (C3 to
  C5, or the computer's keyboard; the host's MIDI in the plugin). Every *Hear it* puts that sound on the bench.
  *Open a sound or a study…* opens a Menagerie sound file or a Fieldwork study (which becomes a *study* engine
  sound, its six controls as settings).
- **From a recording.** An audio file (one note, held, works best), its note (or left to be guessed), the effort
  (quick, good, thorough) and the claim: "This recording is public domain or CC0", its source and why you believe
  it. Without a reason it stays private. Every engine is tried, the closest four settle longer, and the results
  come back as cards, closest first. *Match a Fieldwork study on the engines* does the same with a study as the
  target, played at three notes and two loudnesses. The matching runs in a worker (`apps/lab/work.js`).
- **Breed a family.** From one sound (the bench, any card, a sound from Menagerie): six members, each rated one to
  five stars; *Next generation* keeps the two you liked most and breeds the rest from the ratings. *Keep the
  family* saves every member together (a shared `family` facet).
- **Morph pair.** Two sounds, A and B (*Morph from it*, *Morph to it* on any card, or the bench). On one engine the
  pair is a glide; across engines it goes through a bridge, B's engine taught in the worker to sound like A. Hear
  it along the slider (*Hold a chord* keeps notes sounding while it moves; in the plugin the host's Morph parameter
  moves it too), then *Make the steps between them* (five sounds from A to B) or *Make a sound at this point*.
  This is decision 2: Menagerie keeps Morph as a play control, the Lab makes sounds and morph pairs.
- **Every sound can** be heard, bred from, morphed, sent with **Continue with Menagerie** (a handoff on the site,
  a file in the plugin), **saved as a file**, and **kept**: in the plugin and the app the suite library folder, on
  the site this browser's storage where Menagerie's page keeps its own sounds (Menagerie's "Yours").
- **Provenance.** A sound made from a private recording, or bred or morphed with a private parent, stays private
  (`inherit` in `packages/menagerie/src/preset.js`); the route is on every card and in every confirmation.

## How it is built

- **One backend, Menagerie's.** `apps/lab/lab.mjs` imports `packages/menagerie` (`match.js`, `evolve.js`,
  `morph.js`, `preset.js`, `words.js`); nothing is copied.
- **One voice, Menagerie's.** The page speaks Menagerie's voice messages (`{ preset }`, `{ plan, t }`, `{ t }`,
  `{ midi }`, `{ schedule }`, `{ stop }`). In a browser they go to Menagerie's own worklet (`apps/lab/worklet.js`
  imports `apps/menagerie/worklet.js`); in the plugin and app, to Menagerie's native side
  (`plugins/menagerie-dpf/core/MenagerieCore.hpp`), which the Lab's plugin includes as it is. So a sound heard in
  the Lab is the sound Menagerie plays, on every platform.
- **The plugin** keeps Menagerie's two state keys (`preset`, the sound on the bench; `session`, a pair being
  heard) and one parameter, Morph. No MTS-ESP: tuning is Menagerie's to follow.
- **Handoffs** (`packages/ui/handoff.js`): the Lab reads audio, Fieldwork studies and Menagerie sounds. Fieldwork
  offers *Make sounds from this study in the Lab*; Menagerie offers *Make new sounds in the Lab*.

## Not done yet

- Nobody has played it in a host, an app, an iPad or a browser. On Linux the plugin is built and its CLAP tested
  in a minimal host, the Mac code path on a stub, and the page on the site and in the plugin in a DOM. Windows, the
  Mac and the iPad are built by CI only.
- A family, the results and a pair's steps aren't kept with a project: only the sound on the bench and a pair
  being heard.
- A morph pair reaches Menagerie as its sounds, not as a pair: Menagerie would need to read a pair (a small
  follow-up once the integration week has landed in Menagerie).
- The icon: draft A (a flask with a sound in it) is the working icon; B (a family) and C (a morph pair and its
  steps) are in `packages/ui/tools/icon-drafts/` for Alex's pick.
- A bred study's settings can't be applied back to the open study in Fieldwork, as the Sound lab could: keep the
  sound, or play it in Menagerie as a study sound.
