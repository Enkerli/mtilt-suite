/*
 * Flue on DPF: the suite's Breath Router as a MIDI effect. A breath controller's MIDI, cleaned up before the
 * instrument hears it (smoothed 14-bit breath, dropped duplicates, key delay, bite and lip bend), with the Breath
 * Router page (examples/breath-router) as its panel. core/FlueCore.hpp is the plugin without DPF.
 *
 * It has the JUCE Flue's identity (Enkerli/Flue), which it replaces, as Consort did its own: the name, the AU codes
 * aumi Flue Enke, the CLAP id com.enkerli.flue, JUCE's VST3 class id (apple/CMakeLists.txt) and the LV2 URI. So
 * sessions saved with the JUCE build open with this one, and an installed JUCE Flue is replaced, not doubled
 * (README: "Identity").
 *
 * Linux (LV2, CLAP, VST3, JACK) and Windows (CLAP, VST3, the app) with the page in DPF's web view, as Consort;
 * macOS and the iPad through enkerli-dpf's Apple route (apple/).
 */

#ifndef DISTRHO_PLUGIN_INFO_H_INCLUDED
#define DISTRHO_PLUGIN_INFO_H_INCLUDED

#define DISTRHO_PLUGIN_BRAND   "Enkerli"
#define DISTRHO_PLUGIN_NAME    "Flue"
// The JUCE build's LV2 URI (enkerli-juce's default for its target, Flue).
#define DISTRHO_PLUGIN_URI     "https://enkerli.com/plugins/Flue"
// The JUCE build's CLAP id (enkerli-juce reuses the bundle id, com.enkerli.flue).
#define DISTRHO_PLUGIN_CLAP_ID "com.enkerli.flue"

// The JUCE Flue's AU codes. Never change them: hosts keep sessions under them.
#define DISTRHO_PLUGIN_BRAND_ID  Enke
#define DISTRHO_PLUGIN_UNIQUE_ID Flue

// On Apple platforms (apple/: clap-wrapper's CLAP, VST3, AUv2 and AUv3), the window is the wrapper's:
// apple/FlueGlue.cpp adds the CLAP GUI to DPF's CLAP and shows the page (FluePageApple.mm) in it.
#ifdef FLUE_APPLE
#define DISTRHO_PLUGIN_HAS_UI           0
#else
#define DISTRHO_PLUGIN_HAS_UI           1
#endif
#define DISTRHO_PLUGIN_IS_RT_SAFE       1
#define DISTRHO_PLUGIN_NUM_INPUTS       0
// An AU MIDI processor (aumi) needs an output bus on the iPad: hosts such as AUM fail to initialize one without
// (Consort's DistrhoPluginInfo.h). So there Flue has a silent stereo output (run() clears it).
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
// One state key, "state": {"flue":1,"config":<the page's RouterConfig>}, the JUCE build's whole state.
#define DISTRHO_PLUGIN_WANT_STATE       1
#define DISTRHO_PLUGIN_WANT_FULL_STATE  1
#define DISTRHO_PLUGIN_WANT_DIRECT_ACCESS 1
#ifndef FLUE_APPLE
#define DISTRHO_UI_WEB_VIEW             1
#define DISTRHO_UI_USE_WEB_VIEW         0
#define DISTRHO_UI_USER_RESIZABLE       1
#endif

#define DISTRHO_PLUGIN_LV2_CATEGORY    "lv2:MIDIPlugin"
#define DISTRHO_PLUGIN_VST3_CATEGORIES "Fx|Tools"
// note-effect: a MIDI effect for CLAP hosts (Bitwig puts it before an instrument).
#define DISTRHO_PLUGIN_CLAP_FEATURES   "note-effect", "utility"

// The JUCE editor's size.
#define DISTRHO_UI_DEFAULT_WIDTH  1100
#define DISTRHO_UI_DEFAULT_HEIGHT 800

#endif // DISTRHO_PLUGIN_INFO_H_INCLUDED
