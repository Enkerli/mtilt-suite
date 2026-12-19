# The MTILT Suite — the story

*A plain-language tour of the whole set of tools, no music theory or coding required.*

## Several tools to play **with** music

This suite lets you explore different dimensions of music. You can use these tools to **play with** musical ideas. There are aspects you can see or read. Mostly, though, you should be able to listen to things in a different way.

You can learn about harmony by exploring chords and chord progressions. You can learn about rhythm by exploring patterns. You can also draw music and change it in unusual ways.

Each of these tools is the result of a separate [vibecoding](https://en.wikipedia.org/wiki/Vibe_coding) process. Each time, I started with an idea and interacted with Generative AI tools like Claude Code to make that idea into a usable tool. In other words, designing and developing these tools, like using them, is a form of open exploration.

At the same time, I’m making these tools look and feel similar to one another. Plus there’s some interaction between them. For instance, a chord progression from ProgGenie can be used in MIDIcurator and you can create an expressive “qurve” in DrawnQurve and play with it in the Vane synth.
 
## The shared foundation

Underneath every app sits a single **music-theory core** — a  library for knowledge about notes, chords, scales, rhythms, and how they relate. Every app draws on the same brain, so a chord named in one place means exactly the same thing everywhere. (That core is also the *reference*: its answers match regardless of version. In this way, the suite can grow without drifting.)

Most of these apps also share a look and feel: a calm **"paper & ink"** style, using the same colours and typography throughout. At some point, moving between tools should feel like staying in the same room.

## The pieces

They come in groups, by what you do with them. The [front page](index.html) has a card for each, with where it runs.

- **Breath and wind.** **Vane** is an expressive synth for wind controllers and anything with breath, pressure and slide. **Flue** (and its page, the **Breath Router**) cleans up and shapes what a breath controller sends before it reaches a synth. **Cushion** is a warm room for wind and voice sections. **mvane yard** is a firmware that puts much of the suite on a small handheld synth, the M-VAVE FM-1. **Manifold** records what expressive controllers actually send.
- **Gesture.** **Twirl** turns a drawn gesture into loops with a life of their own. **DrawnQurve** draws curves that play notes or move a synth's controls.
- **Takes.** Most pieces have a **Keep** button: it saves the last stretch you played, after the fact, so you never have to remember to press record. The **Take Player** shows every take from every piece side by side, plays it, and lets you rate, tag and share it.
- **Rhythm and grooves.** **Serpe** explores rhythmic patterns, typed in a small notation (UPI) or tapped in. **GloriArp** learns a groove from what you play and plays it over new chords.
- **Chords to a section.** **ProgGenie** *(aka Progression Studio)* writes jazz chord progressions drawn from the habits of 2,611 jazz standards, lets you edit them on a leadsheet, and quietly explains what's going on. **Consort** takes chords and a melody and voices them for a section: five saxes, a barbershop quartet, a choir. **MIDIcurator** collects MIDI clips, names their chords, and makes variations.
- **Where they meet.** The **Workspace** puts small modules from many pieces on one page and wires them together. The **shared library** is one place where everything you keep is found again by every piece.
- **References and side quests.** **PickPCS** (sets of notes on a ring), the **Chord Dictionary**, **Exquisite Fingerings** (chords and scales on pad grids), **PitchFold** (snaps notes to a scale), **RND Companion** (for the Cymaforma RND synth), and the **Style Gallery**, the "paper & ink" look every app shares.

## How they fit together

Material travels between the pieces in three ways. **MIDI** carries musical instructions (play this note, this hard, now), not sound; most of the pieces send and receive it. The **shared library** holds what you keep: a progression from ProgGenie shows up in MIDIcurator, a groove MIDIcurator learned goes to GloriArp, a take from Twirl opens in the Take Player. And the **Workspace**'s bus lets modules pass chords, patterns and notes on one page.

Here are a few ways to go, none of them required:

> **breath → sound → room → keep**
>
> Play a wind controller through **Flue** into **Vane**, with **Cushion** around it, and **Keep** what you liked.

> **chords → melody → section**
>
> Write a progression in **ProgGenie**, find a melody over it in **Consort**, hear it as a section, keep the versions you like.

> **gesture → loop → take**
>
> Draw in **Twirl**, let the loops drift, keep a take, and open it in the **Take Player**.

> **rhythm → groove**
>
> Tap a rhythm into **Serpe** and let **GloriArp** play a groove over your chords beside it. On the command line, a GloriArp phrase can take a Serpe rhythm (`msuite accompany --rhythm`).

## A standing promise

ProgGenie uses information derived from the leadsheets of 2,611 Jazz standards. It only
ever keeps the “habits” from these chord progressions: which chords tend to follow which. It doesn’t keep the songs
themselves. The original charts never left the machine and will never get published. The suggestions carry the collective data from thousands of tunes without copying any single one.

## Where they run

Most pieces open in a web browser with nothing to install. Most are also plugins for studio software (DAWs) on a Mac, an iPad, Linux and, for many, Windows, with a small standalone app beside each. Some run from the command line, and the FM-1 firmware runs on the device. They're the same tools in different places. [Where each tool runs](doc.html?p=platforms) has the whole table, piece by piece.

---

Want to go deeper on chord progressions? Read **[ProgGenie's own
story](doc.html?p=proggenie-story)**, its **[user guide](doc.html?p=user-guide)**,
the **[architecture](doc.html?p=architecture)**, or the
**[history & roadmap](doc.html?p=history)**. For the whole suite: the **[roadmap](doc.html?p=roadmap)** and the **[shared library](doc.html?p=library-guide)**.
