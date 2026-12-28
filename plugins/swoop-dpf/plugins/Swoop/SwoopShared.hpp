/*
 * What the UI asks of the plugin (DPF's direct access): open the page in the UI's window, resize it,
 * close it. Consort's ConsortPageAccess, by name.
 */

#ifndef SWOOP_SHARED_HPP_INCLUDED
#define SWOOP_SHARED_HPP_INCLUDED

#include <cstdint>

class SwoopPageAccess
{
public:
    virtual ~SwoopPageAccess() {}
    virtual void uiAttach(uintptr_t window, unsigned width, unsigned height) = 0;
    virtual void uiDetach() = 0;
    virtual void uiResize(unsigned width, unsigned height) = 0;
};

#ifdef SWOOP_APPLE
// The plugin made last on this thread, for the Mac entry (apple/SwoopGlue.cpp). Consort's consortLastCreated.
inline SwoopPageAccess*& swoopLastCreated()
{
    static thread_local SwoopPageAccess* last = nullptr;
    return last;
}
#endif

#endif
