/*
 * The Lab on DPF: the suite's sound maker (apps/lab, docs/LAB.md). The page makes sounds from a recording, breeds
 * families and builds morph pairs, on Menagerie's engines, in its own JavaScript; the plugin plays them
 * (Menagerie's native side, menagerie-dpf/core, sample for sample the page's engines) from the host's MIDI and the
 * page's keys, and keeps the sound being heard with the host's project.
 *
 * An instrument with a stereo output. Linux (LV2, CLAP, VST3, JACK) and Windows (CLAP, VST3, the app)
 * with the page in DPF's web view, as Consort; macOS and the iPad through enkerli-dpf's Apple route (apple/).
 */

#ifndef DISTRHO_PLUGIN_INFO_H_INCLUDED
#define DISTRHO_PLUGIN_INFO_H_INCLUDED

#define DISTRHO_PLUGIN_BRAND   "Enkerli"
#define DISTRHO_PLUGIN_NAME    "Lab"
#define DISTRHO_PLUGIN_URI     "https://enkerli.com/plugins/Lab"
#define DISTRHO_PLUGIN_CLAP_ID "com.enkerli.lab"

// AU type aumu, subtype MLab, manufacturer Enke: Alex's pick (2026-12-27, the decision on the Lab's name and codes),
// checked unused by the other suite pieces in this repository and enkerli-juce on 2026-12-27. Never change it.
#define DISTRHO_PLUGIN_BRAND_ID  Enke
#define DISTRHO_PLUGIN_UNIQUE_ID MLab

#ifdef LAB_APPLE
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
// Two state keys, Menagerie's: "preset" (the sound being heard, recordings and study included, so a project opens
// with it) and "session" (a morph pair being heard, and its place). One parameter: that place, for automation.
#define DISTRHO_PLUGIN_WANT_STATE       1
#define DISTRHO_PLUGIN_WANT_FULL_STATE  1
#define DISTRHO_PLUGIN_WANT_DIRECT_ACCESS 1
#ifndef LAB_APPLE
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
