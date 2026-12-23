/*
 * Menagerie on Apple platforms, through clap-wrapper: DPF's CLAP, with a window.
 *
 * The glue itself is shared (plugins/enkerli-dpf/apple/ClapGlue.hpp): DPF's
 * CLAP, built here without DPF's UI (MENAGERIE_APPLE), with the CLAP GUI
 * extension added, which shows the page (plugins/Menagerie/MenageriePageApple.mm)
 * in the host's view. All Menagerie has to say is which page and how big
 * it opens, and, before each plugin is made, to use the iPad's shared library
 * folder (SuiteLibraryApple.h). The Take Player's TakePlayerGlue.cpp, renamed.
 */

#ifndef MENAGERIE_APPLE
#define MENAGERIE_APPLE 1
#endif
#include "MenagerieShared.hpp"

#include "ClapGlue.hpp"
#include "../../../packages/library/native/SuiteLibraryApple.h"
#include "../../../packages/library/native/SuiteLibraryCloud.h"

struct MenagerieGlue : enkerli::dpf::GlueDefaults {
    using Page = MenageriePageAccess;
    static constexpr unsigned width = 900, height = 720;
    static Page*& lastCreated() { return menagerieLastCreated(); }
    static void beforeCreate()
    {
        enkerliSuiteLibraryUseAppGroup();   // the iPad's shared library folder
        enkerliSuiteLibraryUseICloud();     // and, in the app, the suite's iCloud folder
    }
};

ENKERLI_DPF_GLUE(MenagerieGlue, menagerie)
