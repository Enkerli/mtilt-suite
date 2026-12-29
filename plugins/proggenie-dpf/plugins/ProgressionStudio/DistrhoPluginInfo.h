/*
 * ProgGenie (until 2026-12-28 named Progression Studio) on DPF: the suite's corpus-driven progression generator as a MIDI effect. The page
 * (apps/progression-studio, built into WebUI/index.html) generates and curates; the plugin plays the voiced
 * progression with the host's transport and keeps the session (core/ProgGenieCore.hpp).
 *
 * It has the JUCE Progression Studio's identity (Enkerli/progression-studio-plugin), which it replaces, as Consort
 * and Flue did theirs: the name, the AU codes aumi Prst Enke, the CLAP id com.enkerli.progressionstudio, JUCE's
 * VST3 class id (apple/CMakeLists.txt) and the LV2 URI. So sessions saved with the JUCE build open with this one
 * (README: "Identity").
 */

#ifndef DISTRHO_PLUGIN_INFO_H_INCLUDED
#define DISTRHO_PLUGIN_INFO_H_INCLUDED

#define DISTRHO_PLUGIN_BRAND   "Enkerli"
#define DISTRHO_PLUGIN_NAME    "ProgGenie"   // shown to musickers; was "Progression Studio" (ids below unchanged)
// The JUCE build's LV2 URI (enkerli-juce's default for its target, ProgressionStudio).
#define DISTRHO_PLUGIN_URI     "https://enkerli.com/plugins/ProgressionStudio"
// The JUCE build's CLAP id (enkerli-juce reuses the bundle id, the product name without its space).
#define DISTRHO_PLUGIN_CLAP_ID "com.enkerli.progressionstudio"

// The JUCE Progression Studio's AU codes. Never change them: hosts keep sessions under them.
#define DISTRHO_PLUGIN_BRAND_ID  Enke
#define DISTRHO_PLUGIN_UNIQUE_ID Prst

#ifdef PROGGENIE_APPLE
#define DISTRHO_PLUGIN_HAS_UI           0
#else
#define DISTRHO_PLUGIN_HAS_UI           1
#endif
#define DISTRHO_PLUGIN_IS_RT_SAFE       1
#define DISTRHO_PLUGIN_NUM_INPUTS       0
// An AU MIDI processor (aumi) needs an output bus on the iPad (Consort's DistrhoPluginInfo.h): a silent stereo one.
#if defined(__APPLE__)
# include <TargetConditionals.h>
#endif
#if defined(TARGET_OS_IPHONE) && TARGET_OS_IPHONE
#define DISTRHO_PLUGIN_NUM_OUTPUTS      2
#else
#define DISTRHO_PLUGIN_NUM_OUTPUTS      0
#endif
#define DISTRHO_PLUGIN_WANT_MIDI_INPUT  1
#define DISTRHO_PLUGIN_WANT_MIDI_OUTPUT 1
#define DISTRHO_PLUGIN_WANT_TIMEPOS     1
// One state key, "session": {"sessionFormat":2,"ui":…,"clip":…}, the JUCE build's whole state.
#define DISTRHO_PLUGIN_WANT_STATE       1
#define DISTRHO_PLUGIN_WANT_FULL_STATE  1
#define DISTRHO_PLUGIN_WANT_DIRECT_ACCESS 1
#ifndef PROGGENIE_APPLE
#define DISTRHO_UI_WEB_VIEW             1
#define DISTRHO_UI_USE_WEB_VIEW         0
#define DISTRHO_UI_USER_RESIZABLE       1
#endif

#define DISTRHO_PLUGIN_LV2_CATEGORY    "lv2:MIDIPlugin"
#define DISTRHO_PLUGIN_VST3_CATEGORIES "Fx|Generator"
#define DISTRHO_PLUGIN_CLAP_FEATURES   "note-effect", "utility"

// The JUCE editor's size.
#define DISTRHO_UI_DEFAULT_WIDTH  900
#define DISTRHO_UI_DEFAULT_HEIGHT 700

#endif // DISTRHO_PLUGIN_INFO_H_INCLUDED
