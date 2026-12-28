/*
 * Swoop MIDI: Swoop as a MIDI effect (Alex, 2026-12-27, decision 5: an instrument plus a MIDI-effect version).
 * The same page and plugin (../Swoop: SwoopPlugin.cpp built with SWOOP_MIDI_ONLY), with no sound of its own: its
 * ribbons and pads go out as MPE for the instrument after it (Logic's MIDI FX slot, Bitwig's note FX, AUM's MIDI
 * route), and the chords held on its MIDI input become its pad and aren't passed on.
 *
 * A MIDI effect: MIDI in and out, no audio (a silent stereo output on the iPad, which AU MIDI processors need there).
 * Linux (LV2, CLAP, VST3, JACK) and Windows (CLAP, VST3, the app) with the page in DPF's web view; macOS and the
 * iPad through enkerli-dpf's Apple route (../../apple/, the swoop-midi targets).
 */

#ifndef DISTRHO_PLUGIN_INFO_H_INCLUDED
#define DISTRHO_PLUGIN_INFO_H_INCLUDED

#define SWOOP_MIDI_ONLY 1

#define DISTRHO_PLUGIN_BRAND   "Enkerli"
#define DISTRHO_PLUGIN_NAME    "Swoop MIDI"
#define DISTRHO_PLUGIN_URI     "https://enkerli.com/plugins/SwoopMIDI"
#define DISTRHO_PLUGIN_CLAP_ID "com.enkerli.swoop-midi"

// AU: aumi Swpm Enke. Swpm checked unused by the other suite pieces (Arrg, GlAr, TkPl, Fldw, Mnag, Trce, Prct, Flue,
// Wksp, Rndc, Swop) on 2026-12-27. Never change it once a project has saved it.
#define DISTRHO_PLUGIN_BRAND_ID  Enke
#define DISTRHO_PLUGIN_UNIQUE_ID Swpm

#ifdef SWOOP_APPLE
#define DISTRHO_PLUGIN_HAS_UI           0
#else
#define DISTRHO_PLUGIN_HAS_UI           1
#endif
#define DISTRHO_PLUGIN_IS_RT_SAFE       1
#define DISTRHO_PLUGIN_NUM_INPUTS       0
// An AU MIDI processor (aumi) needs an output bus on the iPad: hosts such as AUM fail to initialize one without
// (Consort's and Flue's DistrhoPluginInfo.h). So there it has a silent stereo output.
#if defined(__APPLE__)
# include <TargetConditionals.h>
#endif
#if defined(TARGET_OS_IPHONE) && TARGET_OS_IPHONE
#define DISTRHO_PLUGIN_NUM_OUTPUTS      2
#else
#define DISTRHO_PLUGIN_NUM_OUTPUTS      0
#endif
#define DISTRHO_PLUGIN_IS_SYNTH         0
// In: the chords a host's track holds (heard, not passed on). Out: the page's MPE, for the instrument after it.
#define DISTRHO_PLUGIN_WANT_MIDI_INPUT  1
#define DISTRHO_PLUGIN_WANT_MIDI_OUTPUT 1
// One state key: "session", the page's own JSON (as Swoop's, so a session moves between the two).
#define DISTRHO_PLUGIN_WANT_STATE       1
#define DISTRHO_PLUGIN_WANT_FULL_STATE  1
#define DISTRHO_PLUGIN_WANT_DIRECT_ACCESS 1
#ifndef SWOOP_APPLE
#define DISTRHO_UI_WEB_VIEW             1
#define DISTRHO_UI_USE_WEB_VIEW         0
#define DISTRHO_UI_USER_RESIZABLE       1
#endif

#define DISTRHO_PLUGIN_LV2_CATEGORY    "lv2:MIDIPlugin"
#define DISTRHO_PLUGIN_VST3_CATEGORIES "Fx|Generator"
// note-effect: a MIDI effect for CLAP hosts (Bitwig puts it before an instrument).
#define DISTRHO_PLUGIN_CLAP_FEATURES   "note-effect", "utility"

#define DISTRHO_UI_DEFAULT_WIDTH  1100
#define DISTRHO_UI_DEFAULT_HEIGHT 760

#endif // DISTRHO_PLUGIN_INFO_H_INCLUDED
