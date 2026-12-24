/*
 * What the UI asks of the plugin (DPF's direct access): open the page in the UI's window, resize it,
 * close it. Consort's ConsortPageAccess, by name.
 */

#ifndef FLUE_SHARED_HPP_INCLUDED
#define FLUE_SHARED_HPP_INCLUDED

#include <cstdint>

class FluePageAccess
{
public:
    virtual ~FluePageAccess() {}
    virtual void uiAttach(uintptr_t window, unsigned width, unsigned height) = 0;
    virtual void uiDetach() = 0;
    virtual void uiResize(unsigned width, unsigned height) = 0;
};

#ifdef FLUE_APPLE
// The plugin made last on this thread, for the Mac entry (apple/FlueGlue.cpp). Consort's consortLastCreated.
inline FluePageAccess*& flueLastCreated()
{
    static thread_local FluePageAccess* last = nullptr;
    return last;
}
#endif

#endif
