/*
 * Fieldwork on Apple platforms, through clap-wrapper: DPF's CLAP, with a window.
 *
 * The glue itself is shared (plugins/enkerli-dpf/apple/ClapGlue.hpp): DPF's
 * CLAP, built here without DPF's UI (FIELDWORK_APPLE), with the CLAP GUI
 * extension added, which shows the page (plugins/Fieldwork/FieldworkPageApple.mm)
 * in the host's view. All Fieldwork has to say is which page and how big
 * it opens, and, before each plugin is made, to use the iPad's shared library
 * folder (SuiteLibraryApple.h). The Take Player's TakePlayerGlue.cpp, renamed.
 */

#ifndef FIELDWORK_APPLE
#define FIELDWORK_APPLE 1
#endif
#include "FieldworkShared.hpp"

#include "ClapGlue.hpp"
#include "../../../packages/library/native/SuiteLibraryApple.h"
#include "../../../packages/library/native/SuiteLibraryCloud.h"

struct FieldworkGlue : enkerli::dpf::GlueDefaults {
    using Page = FieldworkPageAccess;
    static constexpr unsigned width = 900, height = 720;
    static Page*& lastCreated() { return fieldworkLastCreated(); }
    static void beforeCreate()
    {
        enkerliSuiteLibraryUseAppGroup();   // the iPad's shared library folder
        enkerliSuiteLibraryUseICloud();     // and, in the app, the suite's iCloud folder
    }
};

ENKERLI_DPF_GLUE(FieldworkGlue, fieldwork)
