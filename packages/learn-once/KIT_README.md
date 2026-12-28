# MTILT · Learn once, play locally

**First listen** — Open `example/Together.html` in a browser that runs local JavaScript. No server, network, microphone, MIDI access or Python is needed for playback. If a file preview is inert, use a browser or a local static web server. On an iPad the two self-contained Pd files and the MIDI take also work independently of the HTML.

## Three ways to hear a decision

1. In **Bass + kit**, leave the take number alone. Move Timing and Drum accents to zero. Play. Raise Timing alone, play, then restore accents. The circles on the drum chart mark the straight grid. The dots show the actual hits. The bass follows matching kit hits where available.
2. Tap bar 2. Change bar 3 from Cmaj7 to Am7 and apply the chords. Inspect bar 2 again. The enclosure now aims at A. The bass has to know what comes next. The guides retain common pitches where the voicing allows it. Use **Guide tones** to hear them alone. The note names use flats for display.
3. Under **One breath**, try a G at 30, 70 and 110. Compare **Steady only** and **Follow breath** at the same value. The orange bars show the early partials. Green shows the settled ones. This model starts with a synthetic example. A new fit replaces the same data in the Pd and browser versions.

The separate MP3 preview has bass and kit on a straight grid at 0 s, measured offsets at 5 s, offsets plus drum accents at 10 s and all eight bars at 15 s. It uses the same events with a separate offline synthesis pass. All pitched parts retain their own articulation in all three comparisons.

## What's portable

| File in example | What travels |
|---|---|
| groove.json | Five representative whole bars, the first cell and the transition counts |
| voice.json | Three notes × three breath levels × two time windows × six amplitudes |
| Pocket.pd | Standalone generative kit, on MIDI channel 10. Connect a drum instrument. |
| Breath.pd | Standalone mono additive instrument. Turn DSP on. Click a note, change breath, click OFF. MIDI channel 1 also accepts notes and CC2. |
| Together.html | Both models in one offline player with arrangement rules and MIDI export |
| Together-73.mid | Eight bars, 104 bpm. Channels 1 bass, 2 and 3 guides, 4 lead, 5 bass approaches, 10 kit. Assign 1 and 5 the same instrument. |
| WindCore-probe.mid | Controlled MIDI input for recording one sound |
| Authored-drums.mid | Original 16-bar, deliberately offset drum fixture. No human playing was captured. |
| validation.json | Interpolation error on the synthetic reed exercise |

Each Pd file contains its own data. Click the **text define** objects to edit it. In Pocket, use **0** to stop, then RESET and SEED before starting again for an A/B comparison. The first row in the destinations table belongs to cell 0. Repeating a number makes it more likely. Each group of four numbers in the hits table is pitch, velocity, signed ticks, sixteenth slot. In the JSON the order is printed in the fields key. Pd adds 64 ticks of lead time so a downbeat can arrive early. The patch runs its own clock. It is not host-synchronized.

In Breath, each row contains six attack amplitudes followed by six steady amplitudes. Edit the third number on the middle row, reselect G3 and compare only the onset. Keep gains low when editing. The subpatches show the interpolation and oscillator for each harmonic. MIDI uses last-note priority without restoring earlier held notes. Start at low monitor volume.

The browser generates one finite pass. The final approach assumes another loop. Save MIDI exports multichannel type 0 at 480 PPQ with tempo, note lengths and velocities. It excludes the synth, CC2 and MPE. Assign the lead to a synth with velocity response or provide breath separately. In the browser, lead velocity scales the CC2 setting. The test button uses that setting directly. High lead notes fold by octave for choosing the spectral profile. The Pd voice clamps to the nearest recorded register. Both play at the requested pitch.

## Fit locally

Use Python 3.10+ and NumPy for audio. The band fit and rebuilding saved models use the standard library. From this folder, use a fresh output directory for each study. Commands replace generated files in that directory. Preserve manual edits elsewhere. The example folder holds the fallback model if you fit only one part.

```sh
python3 -m pip install numpy
python3 selftest.py
python3 lab.py demo --out practice
python3 lab.py band my-loop.mid --channel 10 --cells 5 --out my-study
python3 lab.py wind dry.wav --out my-study
python3 lab.py build --out my-study
```

The last command regenerates both Pd files and the HTML after edits to the JSON or to `player.html.in`. Fitting just one part preserves the other JSON in the chosen output folder. Editing the compiled HTML or Pd is local to that copy. Neither feeds changes back automatically. Source for the arrangement lives in `compose()` inside `player.html.in`. Patch generation lives in `voice.py`. Fitting lives in `lab.py`.

### Fit a groove

Export a short, tightly cropped 4/4 drum loop with no count-in, ideally 8 to 64 bars of type 0 or 1 MIDI. One channel carries the kit. Keep original note starts and velocities. Use similar tempo and meter across the take. The browser recognizes kick 35/36 and snare 37/38/40. It approximates other sounds as hats. MIDI export preserves the original drum pitches.

The analyser assigns hits to the nearest sixteenth, retaining signed offsets at 480 PPQ. It clusters whole bars by absolute differences in hit counts, velocities and offsets at each slot and pitch. It selects a real bar near each cluster centre, then counts transitions including the loop seam. Simultaneous relationships survive. Drum note lengths are replaced with short gates. The sixteenth grid can misdescribe triplets. Try a different grid before calling those residuals expressive timing. With a tiny corpus, a first-order chain can simply repeat the loop.

The kit is fitted. The bass approaches, voice leading, phrase shapes, scale weights and seed are authored decisions. The two scale masks are root-relative. PCO is 3542 and Noodling is 3314. Chord tones can override the selected collection. Use material you have permission to analyse and distribute, since representative bars preserve actual events.

### Fit a voice

1. Import `example/WindCore-probe.mid` at beat one. Set the session to **60 bpm**, no swing or humanization. On channel 1 use real CC2 for WindCore. Disable Synthetic Breath, open the filter, bypass noise blend, fold, ambience and other effects. Keep the same patch for the full pass. Note the preset, Vane version, tuning, gain and settings.
2. Render from beat one, preserving the opening silence. Use mono or in-phase stereo 16/24/32-bit **integer PCM WAV** at 44.1 or 48 kHz. Leave at least 15 seconds. Avoid clipping, limiting and per-note normalization. If the entire render is 12 ms late, add `--offset-ms 12`. Check that every breath level speaks. A near-silent low anchor needs a revised probe or patch.
3. Run `python3 lab.py wind dry.wav --out my-study`. Open the resulting Breath.pd or Together.html. Evaluate validation.json against fixed CC2 70. The measure is total absolute error divided by total reference amplitude, summed across the six held-out sounds, separately for attack and sustain. Lower is better. It does not measure perceived similarity.

The probe cycles MIDI notes 48, 55, 62. At each pitch it sends CC2 30, 50, 70, 90, 110. Each one-second slot sets breath at 62.5 ms, begins the note at 125 ms with velocity 94, releases at 875 ms and clears breath at 900 ms. Fitting uses 30, 70, 110 only. A Hann window measures the six harmonic amplitudes at 25–90 ms and 360–560 ms after note-on. A ±40-cent search estimates the sustained tuning. Check repeated boundary values in measuredCents for poor alignment or tuning. Mono averaging can cancel stereo signals. Only amplitudes survive in the synthesizer. Pitch deviations, noise, phase, true attack timing, legato, reed history and the acoustic space are outside this first model. The fade time is a design parameter.

### Find an editable native preset

For a different question, record a target and a small family of WindCore candidates using the **identical** probe. Give each candidate WAV the same stem as its saved Vane preset. Keep a list of the settings used. Change one parameter at first, for instance Bloom. Put only candidate WAVs in the renders folder.

```sh
python3 lab.py rank target.wav --candidates renders --out comparison
```

The program fits one gain trim per candidate on the training notes. It ranks candidates by average absolute dB difference across the two harmonic windows at the training levels, with a common soft floor 60 dB below the target peak. The check columns report 50 and 90 separately from selection, pooled across those two levels and broken down by window. The selected filename points back to a **real editable preset you kept**. Apply the trim separately for comparison. Ranking cannot recover a unique parameter vector. It does not operate the plugin or write a preset. Do not optimize repeatedly against the check levels and call them independent tests.

Before extending the grid, play one fresh phrase through the target, selected preset and Pd voice. Include a slur, a tongued repeat and a long rise in breath. Compare without looking at the labels. If the Pd voice loses the tonguing, preserve a short onset trajectory or a noise envelope next. If a slur changes the result, a static note table has missed an important dependency. For the native route, a more powerful machine can render many more saved candidates while the destination only needs the winning preset and its engine.

See [WindCore model and fitting notes](https://github.com/Enkerli/Vane/blob/main/WindCore/README.md) and [Vane playing controls](https://github.com/Enkerli/Vane/blob/main/docs/windcore.md).

## Scope and reuse

Original scripts, teaching data and examples in this kit are offered under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Bringing your own recordings or patches does not change their rights. Nothing in the kit requires uploading them. The included voice is synthetic and no WindCore recording or preset is bundled.
