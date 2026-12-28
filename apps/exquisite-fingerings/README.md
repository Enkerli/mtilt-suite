# Exquisite Fingerings

An interactive web application for exploring fingerings on the Intuitive Instruments Exquis controller.

## What it does

### The pads
- Exquis's sixty-one pads, on the suite's shared pitch grid: a semitone to the right, a minor third up and to the left, a major third up and to the right
- **Tall** or **On its side**, as the controller stands in front of you, or a square of pads with rows a fourth apart
- Pitch classes, note names or MIDI numbers on the pads
- One Tab stop for all the pads, arrow keys to move between them, Enter to press one

### What to light
- Pick a key and a scale or chord, or type your own pitch classes
- Lit pads have a heavy ring, and each pad's name says that it's lit

### Fingers
- Turn on **Assign fingers**, pick a hand and a finger (or press 1 to 5), then press pads. Pressing again takes the finger away
- A solid badge is the right hand, an outlined one the left
- **Suggest fingers for the lit pads** proposes a fingering, and **Check how it sits in the hand** scores one and says what looks awkward

### Keep and share
- **Save to library** keeps the fingering in the shared library, under the name you give it
- **Export to a file** and **Open a file** move fingerings between machines

### Play over MIDI
- Browsers with Web MIDI (Chrome, Brave, Edge) can send what you press, or everything that's lit, to Exquis or another instrument

### Capture a chord fingering, and handprints
- Play a chord on Exquis to record which pads you used, and give each its finger
- A **handprint** is five pads set down under your five fingers, with how comfortable it was. A few of them let the app suggest fingerings from your own reach. Without a controller, the pads on the page work too

## Browser Compatibility

- **Chrome/Brave/Edge**: Full functionality including MIDI Out
- **Safari** (macOS/iOS/iPadOS): All features except MIDI Out
- Works on desktop and tablets

## About the Exquis Layout

The Exquis uses a hex grid layout with these musical properties:

- **Chromatic rows**: Each row is staggered by a minor third (3 semitones)
- **Diagonal intervals**:
  - Northwest: Minor third up
  - Northeast: Major third up
- **Isomorphic**: Chord and scale shapes are the same in all keys
- **Compact**: Complex 5-note chords playable with one hand
- **Two "strands"**: Scales alternate between columns; root position shifts by octave

This layout is optimized for stacked thirds (triads, 7ths, 9ths, etc.) and makes chord voicings very intuitive once you learn the shapes.

## Future Plans

- Integration with the MIDIsplainer chord dictionary
- Import community-contributed patterns
- Plugin versions (AUv3, VST3, AU)
- More chord/scale presets

## Technical details

- Plain JavaScript modules, built with Vite. The look, the pads, the slider, the switches and the library come from `packages/ui`
- `src/ui/pads.js` draws the pads and the fingering overlay, `src/ui/look.js` puts the suite's controls over the page's fields, and `src/core/` holds the fingering logic
- `npm run build` writes to `docs/`

## License

Open source - feel free to use and modify for your own Exquis explorations!
