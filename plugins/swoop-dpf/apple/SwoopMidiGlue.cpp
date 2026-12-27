/*
 * Swoop MIDI on Apple platforms, through clap-wrapper: SwoopGlue.cpp's glue under a prefix of its own (swoopmidi),
 * so Swoop and Swoop MIDI can sit in one host process. Its DistrhoPluginInfo.h is ../plugins/SwoopMIDI's.
 */

#ifndef SWOOP_APPLE
#define SWOOP_APPLE 1
#endif
#include "../plugins/Swoop/SwoopShared.hpp"

#include "ClapGlue.hpp"
#include "../../../packages/library/native/SuiteLibraryApple.h"
#include "../../../packages/library/native/SuiteLibraryCloud.h"

struct SwoopMidiGlue : enkerli::dpf::GlueDefaults {
    using Page = SwoopPageAccess;
    static constexpr unsigned width = 1100, height = 760;
    static Page*& lastCreated() { return swoopLastCreated(); }
    static void beforeCreate()
    {
        enkerliSuiteLibraryUseAppGroup();   // the iPad's shared library folder
        enkerliSuiteLibraryUseICloud();     // and, in the app, the suite's iCloud folder
    }
};

ENKERLI_DPF_GLUE(SwoopMidiGlue, swoopmidi)
