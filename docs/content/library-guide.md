# The shared library: a plain guide

*Written 2026-12-19 for the documentation review. The library had a
thousand-line specification ([LIBRARY_SPEC.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/LIBRARY_SPEC.md)) and no page
for the people who use it. This is that page. Where it says something works,
that means the code and its tests do it; [STATUS.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/STATUS.md) says what has
been tried on a real Mac or iPad.*

## What it is

The suite's pieces keep things: a chord progression you liked, a groove
GloriArp learned, a take of what you just played on Vane. They keep them in
**one library**, a folder that every plugin and app reads and writes. So
something you keep in one piece can show up in another: a ProgGenie
progression in MIDIcurator, a style from MIDIcurator in GloriArp, a Twirl take
in the Take Player.

Nothing in the library is ever written over. Each thing a piece keeps is its
own small file, written once.

## What goes in it

| Kind | Kept by | Read by |
|---|---|---|
| **Takes**: a stretch of what you just played, kept *after* you played it with **Keep** | Twirl, Serpe, Vane and Frankensax, Cushion (its sound joins the take), RND Companion, GloriArp | the Take Player; MIDIcurator (as clips) |
| **Progressions**, with what you liked and cut | ProgGenie | MIDIcurator |
| **Styles**: grooves a piece learned | MIDIcurator, GloriArp | GloriArp |
| **Choices**: which version you picked, a record of your taste | Consort, GloriArp, ProgGenie's tap to play | (the small local model, later: [MTILT_MODEL_PLAN.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/MTILT_MODEL_PLAN.md)) |

A take is bigger than the other kinds: notes, breath, sound, sometimes a video
or a gesture. Its files sit in a **Takes** folder of their own, and the
library holds a small item that points to it.
Which pieces keep takes, where each goes and how they travel:
[TAKES.md](https://github.com/Enkerli/mtilt-suite/blob/main/docs/TAKES.md).

## Where it is

| | Library | Takes |
|---|---|---|
| Mac | `~/Library/Application Support/MTILT/Library` | `~/Music/MTILT/Takes` |
| Linux | `~/.local/share/mtilt/library` | `~/Music/MTILT/Takes` |
| Windows | `%APPDATA%\MTILT\Library` | `%USERPROFILE%\Music\MTILT\Takes` |
| iPad | shared by every suite app and its AUv3, through the suite's App Group | `<Documents>/MTILT/Takes` |
| Browser | each web page keeps its own things in the browser; nothing leaves the device unless you export it | |

On a computer you can **move** the library and the takes together to another
drive, which is useful because takes add up. Every piece follows the move,
even the ones already open.

## Between a Mac and an iPad

If you use iCloud Drive, the library is mirrored between devices through a
folder called **MTILT Suite**. The mirror only adds: two devices that both
kept things while offline end up with everything. The library still works
with iCloud off. Take *folders* don't travel this way yet, only library
items.

## Private things

Takes, choice records and styles are marked **private**. Private means the
suite asks before sharing or exporting them, for instance before the Take
Player makes a `.zip` of a private take. Private things still mirror to your
own devices through iCloud: that was decided on 2026-12-14.

## Tidying it

You can retitle, rate (1 to 5), tag, and trash things, many at once:

- in the **Take Player**, with *Manage the library…*;
- from a terminal, with `mtilt-library` (`list`, `tag`, `rate`, `title`,
  `trash`, `restore`, `empty`, `move`);
- MIDIcurator and ProgGenie show your edits and hide what is in the trash.

An edit never changes the file a piece wrote. It is a small note kept beside
it, and the library reads the two together. **Emptying the trash** is the only
thing that removes anything, and it asks first.

## Installing and removing it

Each piece makes the library the first time it keeps something, so there is
nothing to set up. On a Mac, the installers ask whether to install for every
account or for you only, put the library in place, and add **Uninstall MTILT
Suite**, which moves the suite's pieces, and the library if you ask, to the
Trash, and keeps the newest copy of a piece installed in both places. `mtilt-library pieces` lists the suite's
plugins and apps on a Mac, and `mtilt-library uninstall` moves the library to
the Trash. On Linux, `uninstall.sh` in the download does the same for every
place a piece can be; on Windows, Settings, Apps removes each install.

## What has not been tried

As of 2026-12-19: keeping something in one piece and finding it in another on
a real iPad and Mac since the library work merged; the iCloud mirror between
two devices; the uninstaller on a real Mac desktop. These are on the
[testing plan](https://github.com/Enkerli/mtilt-suite/blob/main/docs/TESTING_PLAN.md).
