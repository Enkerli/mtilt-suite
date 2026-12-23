/*
 * Trace on DPF: the suite piece that traces the pitch of one melodic line as a continuous curve, never
 * snapped to a scale (packages/trace, docs/TRACE.md). The page traces, in its own JavaScript; the plugin
 * passes the host's audio through untouched, records it when the page asks, and keeps the last curve with
 * the host's project.
 *
 * An effect, stereo in and out. Linux (LV2, CLAP, VST3, JACK) and Windows (CLAP, VST3, the app) with the
 * page in DPF's web view, as Consort; macOS and the iPad through enkerli-dpf's Apple route (apple/).
 */

#ifndef DISTRHO_PLUGIN_INFO_H_INCLUDED
#define DISTRHO_PLUGIN_INFO_H_INCLUDED

#define DISTRHO_PLUGIN_BRAND   "Enkerli"
#define DISTRHO_PLUGIN_NAME    "Trace"
#define DISTRHO_PLUGIN_URI     "https://enkerli.com/plugins/Trace"
#define DISTRHO_PLUGIN_CLAP_ID "com.enkerli.trace"

// AU subtype Trce, manufacturer Enke: checked unused by the other suite pieces in this repository
// (Arrg, GlAr, TkPl, Fldw, Mnag) on 2026-12-23. Never change it.
#define DISTRHO_PLUGIN_BRAND_ID  Enke
#define DISTRHO_PLUGIN_UNIQUE_ID Trce

#ifdef TRACE_APPLE
#define DISTRHO_PLUGIN_HAS_UI           0
#else
#define DISTRHO_PLUGIN_HAS_UI           1
#endif
#define DISTRHO_PLUGIN_IS_RT_SAFE       1
#define DISTRHO_PLUGIN_NUM_INPUTS       2
#define DISTRHO_PLUGIN_NUM_OUTPUTS      2
#define DISTRHO_PLUGIN_IS_SYNTH         0
#define DISTRHO_PLUGIN_WANT_MIDI_INPUT  0
#define DISTRHO_PLUGIN_WANT_MIDI_OUTPUT 0
// One state key: "curve" (the page's last traced curve, so a project opens with it).
#define DISTRHO_PLUGIN_WANT_STATE       1
#define DISTRHO_PLUGIN_WANT_FULL_STATE  1
#define DISTRHO_PLUGIN_WANT_DIRECT_ACCESS 1
#ifndef TRACE_APPLE
#define DISTRHO_UI_WEB_VIEW             1
#define DISTRHO_UI_USE_WEB_VIEW         0
#define DISTRHO_UI_USER_RESIZABLE       1
#endif

#define DISTRHO_PLUGIN_LV2_CATEGORY    "lv2:AnalyserPlugin"
#define DISTRHO_PLUGIN_VST3_CATEGORIES "Fx|Analyzer"
#define DISTRHO_PLUGIN_CLAP_FEATURES   "audio-effect", "analyzer", "stereo"

#define DISTRHO_UI_DEFAULT_WIDTH  1000
#define DISTRHO_UI_DEFAULT_HEIGHT 760

#endif // DISTRHO_PLUGIN_INFO_H_INCLUDED
