/*
 * Swoop on DPF: ribbons that follow a chord chart, played between their targets (packages/swoop, docs/SWOOP.md).
 * The page turns fingers, a pen or the keyboard into MPE; the plugin plays it in two of the suite's own voices
 * (Menagerie's engines, Clair's included: core/SwoopCore.hpp), sends it on as MPE on its MIDI output, hears the
 * chords held on its MIDI input, and keeps the page's session with the host's project.
 *
 * An instrument with a stereo output and MIDI in and out. Linux (LV2, CLAP, VST3, JACK) and Windows (CLAP, VST3,
 * the app) with the page in DPF's web view, as Consort; macOS and the iPad through enkerli-dpf's Apple route (apple/).
 */

#ifndef DISTRHO_PLUGIN_INFO_H_INCLUDED
#define DISTRHO_PLUGIN_INFO_H_INCLUDED

#define DISTRHO_PLUGIN_BRAND   "Enkerli"
#define DISTRHO_PLUGIN_NAME    "Swoop"
#define DISTRHO_PLUGIN_URI     "https://enkerli.com/plugins/Swoop"
#define DISTRHO_PLUGIN_CLAP_ID "com.enkerli.swoop"

// AU subtype Swop, manufacturer Enke: checked unused by the other suite pieces (Arrg, GlAr, TkPl, Fldw, Mnag, Trce,
// Prct, Flue, Wksp, Rndc) in this repository on 2026-12-27. Never change it once a project has saved it.
#define DISTRHO_PLUGIN_BRAND_ID  Enke
#define DISTRHO_PLUGIN_UNIQUE_ID Swop

#ifdef SWOOP_APPLE
#define DISTRHO_PLUGIN_HAS_UI           0
#else
#define DISTRHO_PLUGIN_HAS_UI           1
#endif
#define DISTRHO_PLUGIN_IS_RT_SAFE       1
#define DISTRHO_PLUGIN_NUM_INPUTS       0
#define DISTRHO_PLUGIN_NUM_OUTPUTS      2
#define DISTRHO_PLUGIN_IS_SYNTH         1
// In: the chords a host's track holds (heard, not played). Out: the page's MPE, for another instrument to play.
#define DISTRHO_PLUGIN_WANT_MIDI_INPUT  1
#define DISTRHO_PLUGIN_WANT_MIDI_OUTPUT 1
// One state key: "session", the page's own JSON (the chart and its sets, the ribbons' stability, the sounds, levels).
#define DISTRHO_PLUGIN_WANT_STATE       1
#define DISTRHO_PLUGIN_WANT_FULL_STATE  1
#define DISTRHO_PLUGIN_WANT_DIRECT_ACCESS 1
#ifndef SWOOP_APPLE
#define DISTRHO_UI_WEB_VIEW             1
#define DISTRHO_UI_USE_WEB_VIEW         0
#define DISTRHO_UI_USER_RESIZABLE       1
#endif

#define DISTRHO_PLUGIN_LV2_CATEGORY    "lv2:InstrumentPlugin"
#define DISTRHO_PLUGIN_VST3_CATEGORIES "Instrument|Synth"
#define DISTRHO_PLUGIN_CLAP_FEATURES   "instrument", "synthesizer", "stereo"

#define DISTRHO_UI_DEFAULT_WIDTH  1100
#define DISTRHO_UI_DEFAULT_HEIGHT 760

#endif // DISTRHO_PLUGIN_INFO_H_INCLUDED
