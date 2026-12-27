/*
 * Practice on Apple platforms, through clap-wrapper: DPF's CLAP, with a window.
 *
 * The glue itself is shared (plugins/enkerli-dpf/apple/ClapGlue.hpp): DPF's
 * CLAP, built here without DPF's UI (PRACTICE_APPLE), with the CLAP GUI
 * extension added, which shows the page (plugins/Practice/PracticePageApple.mm)
 * in the host's view. All Practice has to say is which page and how big
 * it opens, and, before each plugin is made, to use the iPad's shared library
 * folder (SuiteLibraryApple.h), whose container also holds Takes/
 * (TakeMessages.hpp). The Take Player's TakePlayerGlue.cpp, renamed.
 */

#ifndef PRACTICE_APPLE
#define PRACTICE_APPLE 1
#endif
#include "PracticeShared.hpp"

#include "ClapGlue.hpp"
#include "../../../packages/library/native/SuiteLibraryApple.h"
#include "../../../packages/library/native/SuiteLibraryCloud.h"

struct PracticeGlue : enkerli::dpf::GlueDefaults {
    using Page = PracticePageAccess;
    static constexpr unsigned width = 900, height = 720;
    static Page*& lastCreated() { return practiceLastCreated(); }
    static void beforeCreate()
    {
        enkerliSuiteLibraryUseAppGroup();   // the iPad's shared library folder
        enkerliSuiteLibraryUseICloud();     // and, in the app, the suite's iCloud folder
    }
};

ENKERLI_DPF_GLUE(PracticeGlue, practice)
