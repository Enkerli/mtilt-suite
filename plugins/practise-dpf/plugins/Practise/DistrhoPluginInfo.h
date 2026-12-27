/*
 * Practise on DPF (a working name): a practice partner. A musicker plays a line, a bass line, a comping
 * pattern or a groove at a tempo they set, along with it or trading phrases with a partner that answers
 * what they play (docs/PRACTICE.md). The partner, the clock and the sound are the page (page/, around
 * docs/excerpts/practice-panel.mjs); the native side (core/PractiseCore.hpp) hears the notes coming in
 * (core/HeardNotes.hpp), keeps the page's settings with the host's project, and reads the suite library
 * and the takes folders for the page.
 *
 * An instrument with MIDI in and out, as the Take Player is (where Practise began): it sits on a MIDI or
 * instrument track and on the iPad's slots, and the MIDI coming in passes through untouched. Its sound is the
 * page's own for now, through the computer's output, not through the host (README.md).
 *
 * Linux (LV2, CLAP, VST3, JACK) and Windows (CLAP, VST3, the app) with the page in DPF's web view, as
 * Consort; macOS and the iPad through enkerli-dpf's Apple route (apple/).
 */

#ifndef DISTRHO_PLUGIN_INFO_H_INCLUDED
#define DISTRHO_PLUGIN_INFO_H_INCLUDED

#define DISTRHO_PLUGIN_BRAND   "Enkerli"
#define DISTRHO_PLUGIN_NAME    "Practise"
#define DISTRHO_PLUGIN_URI     "https://enkerli.com/plugins/Practise"
#define DISTRHO_PLUGIN_CLAP_ID "com.enkerli.practise"

// AU subtype Prct, manufacturer Enke: checked unused by the other suite pieces (this repository's DPF
// headers and enkerli-juce's tools/suite-build: Arrg, GlAr, TkPl, Fldw, Mnag, Trce, Flue, Mcur, Prst, Pqf1,
// VAne, Cush, RPEd, Dqau, Wksp, Rndc, Twrl) on 2026-12-24. Never change it once a project has saved it.
#define DISTRHO_PLUGIN_BRAND_ID  Enke
#define DISTRHO_PLUGIN_UNIQUE_ID Prct

// On Apple platforms the window is the wrapper's: apple/PractiseGlue.cpp adds the CLAP GUI to DPF's CLAP
// and shows the page (PractisePageApple.mm) in it.
#ifdef PRACTISE_APPLE
#define DISTRHO_PLUGIN_HAS_UI           0
#else
#define DISTRHO_PLUGIN_HAS_UI           1
#endif
#define DISTRHO_PLUGIN_IS_RT_SAFE       1
#define DISTRHO_PLUGIN_NUM_INPUTS       0
// A stereo output, silent for now: it lets the Mac app open the output device without the "No audio input
// or output device" warning, and an iPad host needs one to initialize an audio unit at all (AUM: OSStatus
// -10875), as for the Take Player.
#define DISTRHO_PLUGIN_NUM_OUTPUTS      2
#define DISTRHO_PLUGIN_IS_SYNTH         1
#define DISTRHO_PLUGIN_WANT_MIDI_INPUT  1
#define DISTRHO_PLUGIN_WANT_MIDI_OUTPUT 1
// One state key, "session": the page's settings, taught feel and vocabulary (core/PractiseCore.hpp).
#define DISTRHO_PLUGIN_WANT_STATE       1
#define DISTRHO_PLUGIN_WANT_FULL_STATE  1
#define DISTRHO_PLUGIN_WANT_DIRECT_ACCESS 1
#ifndef PRACTISE_APPLE
#define DISTRHO_UI_WEB_VIEW             1
#define DISTRHO_UI_USE_WEB_VIEW         0
#define DISTRHO_UI_USER_RESIZABLE       1
#endif

// An instrument (AU aumu), so a host gives it a track that hears MIDI and has an output.
#define DISTRHO_PLUGIN_LV2_CATEGORY    "lv2:InstrumentPlugin"
#define DISTRHO_PLUGIN_VST3_CATEGORIES "Instrument|Tools"
#define DISTRHO_PLUGIN_CLAP_FEATURES   "instrument", "utility"

// The panel wants room: the controls, the grid, and the optional views under it.
#define DISTRHO_UI_DEFAULT_WIDTH  900
#define DISTRHO_UI_DEFAULT_HEIGHT 720

#endif // DISTRHO_PLUGIN_INFO_H_INCLUDED
