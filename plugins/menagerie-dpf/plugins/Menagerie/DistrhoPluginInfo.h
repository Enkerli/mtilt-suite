/*
 * Menagerie on DPF: the suite's many-engine synth (packages/menagerie, docs/MENAGERIE.md). The page chooses
 * sounds and morphs between them, in its own JavaScript; the plugin plays them (packages/menagerie/cpp,
 * sample for sample the page's engines) from the host's MIDI and the page's keys, and keeps them with the
 * host's project.
 *
 * An instrument with a stereo output. Linux (LV2, CLAP, VST3, JACK) and Windows (CLAP, VST3, the app)
 * with the page in DPF's web view, as Consort; macOS and the iPad through enkerli-dpf's Apple route (apple/).
 */

#ifndef DISTRHO_PLUGIN_INFO_H_INCLUDED
#define DISTRHO_PLUGIN_INFO_H_INCLUDED

#define DISTRHO_PLUGIN_BRAND   "Enkerli"
#define DISTRHO_PLUGIN_NAME    "Menagerie"
#define DISTRHO_PLUGIN_URI     "https://enkerli.com/plugins/Menagerie"
#define DISTRHO_PLUGIN_CLAP_ID "com.enkerli.menagerie"

// AU subtype Mnag, manufacturer Enke: checked unused by the other suite pieces (Arrg, GlAr, TkPl, Fldw) in this repository
// (DPF headers and apple/CMakeLists) on 2026-12-23. Never change it.
#define DISTRHO_PLUGIN_BRAND_ID  Enke
#define DISTRHO_PLUGIN_UNIQUE_ID Mnag

#ifdef MENAGERIE_APPLE
#define DISTRHO_PLUGIN_HAS_UI           0
#else
#define DISTRHO_PLUGIN_HAS_UI           1
#endif
#define DISTRHO_PLUGIN_IS_RT_SAFE       1
#define DISTRHO_PLUGIN_NUM_INPUTS       0
#define DISTRHO_PLUGIN_NUM_OUTPUTS      2
#define DISTRHO_PLUGIN_IS_SYNTH         1
#define DISTRHO_PLUGIN_WANT_MIDI_INPUT  1
#define DISTRHO_PLUGIN_WANT_MIDI_OUTPUT 0
// MPE: a note per channel (CLAP declares the MIDI-MPE dialect, so hosts such as Bitwig send it).
#define DISTRHO_PLUGIN_WANT_MIDI_AS_MPE 1
// Two state keys: "preset" (the preset's JSON, recordings and study included, so a project opens with its sound)
// and "session" (drift, the morph's plan and place, the level). Seven parameters, for automation, in an order that
// never changes: Morph, Macro 1–4, Drift, Level (core/MenagerieCore.hpp, "The host's parameters").
#define DISTRHO_PLUGIN_WANT_STATE       1
#define DISTRHO_PLUGIN_WANT_FULL_STATE  1
#define DISTRHO_PLUGIN_WANT_DIRECT_ACCESS 1
#ifndef MENAGERIE_APPLE
#define DISTRHO_UI_WEB_VIEW             1
#define DISTRHO_UI_USE_WEB_VIEW         0
#define DISTRHO_UI_USER_RESIZABLE       1
#endif

#define DISTRHO_PLUGIN_LV2_CATEGORY    "lv2:InstrumentPlugin"
#define DISTRHO_PLUGIN_VST3_CATEGORIES "Instrument|Synth"
#define DISTRHO_PLUGIN_CLAP_FEATURES   "instrument", "synthesizer", "stereo"

#define DISTRHO_UI_DEFAULT_WIDTH  900
#define DISTRHO_UI_DEFAULT_HEIGHT 720

#endif // DISTRHO_PLUGIN_INFO_H_INCLUDED
