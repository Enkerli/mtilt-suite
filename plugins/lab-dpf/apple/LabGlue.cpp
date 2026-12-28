/*
 * Lab on Apple platforms, through clap-wrapper: DPF's CLAP, with a window.
 *
 * The glue itself is shared (plugins/enkerli-dpf/apple/ClapGlue.hpp): DPF's
 * CLAP, built here without DPF's UI (LAB_APPLE), with the CLAP GUI
 * extension added, which shows the page (plugins/Lab/LabPageApple.mm)
 * in the host's view. All Lab has to say is which page and how big
 * it opens, and, before each plugin is made, to use the iPad's shared library
 * folder (SuiteLibraryApple.h). The Take Player's TakePlayerGlue.cpp, renamed.
 */

#ifndef LAB_APPLE
#define LAB_APPLE 1
#endif
#include "LabShared.hpp"

#include "ClapGlue.hpp"
#include "../../../packages/library/native/SuiteLibraryApple.h"
#include "../../../packages/library/native/SuiteLibraryCloud.h"

struct LabGlue : enkerli::dpf::GlueDefaults {
    using Page = LabPageAccess;
    static constexpr unsigned width = 900, height = 720;
    static Page*& lastCreated() { return labLastCreated(); }
    static void beforeCreate()
    {
        enkerliSuiteLibraryUseAppGroup();   // the iPad's shared library folder
        enkerliSuiteLibraryUseICloud();     // and, in the app, the suite's iCloud folder
    }
};

ENKERLI_DPF_GLUE(LabGlue, lab)
