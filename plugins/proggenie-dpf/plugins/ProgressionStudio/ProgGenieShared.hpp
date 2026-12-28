/*
 * What the UI asks of the plugin (DPF's direct access): open the page in the UI's window, resize it,
 * close it. Consort's ConsortPageAccess, by name.
 */

#ifndef PROGGENIE_SHARED_HPP_INCLUDED
#define PROGGENIE_SHARED_HPP_INCLUDED

#include <cstdint>

class ProgGeniePageAccess
{
public:
    virtual ~ProgGeniePageAccess() {}
    virtual void uiAttach(uintptr_t window, unsigned width, unsigned height) = 0;
    virtual void uiDetach() = 0;
    virtual void uiResize(unsigned width, unsigned height) = 0;
};

#ifdef PROGGENIE_APPLE
// The plugin made last on this thread, for the Mac entry (apple/ProgGenieGlue.cpp). Consort's consortLastCreated.
inline ProgGeniePageAccess*& proggenieLastCreated()
{
    static thread_local ProgGeniePageAccess* last = nullptr;
    return last;
}
#endif

#endif
