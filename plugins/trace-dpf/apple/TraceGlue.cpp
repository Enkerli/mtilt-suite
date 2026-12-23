/*
 * Trace on Apple platforms, through clap-wrapper: DPF's CLAP, with a window.
 *
 * The glue itself is shared (plugins/enkerli-dpf/apple/ClapGlue.hpp): DPF's
 * CLAP, built here without DPF's UI (TRACE_APPLE), with the CLAP GUI
 * extension added, which shows the page (plugins/Trace/TracePageApple.mm)
 * in the host's view. All Trace has to say is which page and how big
 * it opens, and, before each plugin is made, to use the iPad's shared library
 * folder (SuiteLibraryApple.h). The Take Player's TakePlayerGlue.cpp, renamed.
 */

#ifndef TRACE_APPLE
#define TRACE_APPLE 1
#endif
#include "TraceShared.hpp"

#include "ClapGlue.hpp"
#include "../../../packages/library/native/SuiteLibraryApple.h"
#include "../../../packages/library/native/SuiteLibraryCloud.h"

struct TraceGlue : enkerli::dpf::GlueDefaults {
    using Page = TracePageAccess;
    static constexpr unsigned width = 1000, height = 760;
    static Page*& lastCreated() { return traceLastCreated(); }
    static void beforeCreate()
    {
        enkerliSuiteLibraryUseAppGroup();   // the iPad's shared library folder
        enkerliSuiteLibraryUseICloud();     // and, in the app, the suite's iCloud folder
    }
};

ENKERLI_DPF_GLUE(TraceGlue, trace)
