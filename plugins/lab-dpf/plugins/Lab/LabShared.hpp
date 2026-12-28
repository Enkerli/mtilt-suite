/*
 * What the UI asks of the plugin (DPF's direct access): open the page in the UI's window, resize it,
 * close it. Consort's ConsortPageAccess, by name.
 */

#ifndef LAB_SHARED_HPP_INCLUDED
#define LAB_SHARED_HPP_INCLUDED

#include <cstdint>

class LabPageAccess
{
public:
    virtual ~LabPageAccess() {}
    virtual void uiAttach(uintptr_t window, unsigned width, unsigned height) = 0;
    virtual void uiDetach() = 0;
    virtual void uiResize(unsigned width, unsigned height) = 0;
};

#ifdef LAB_APPLE
// The plugin made last on this thread, for the Mac entry (apple/LabGlue.cpp). Consort's consortLastCreated.
inline LabPageAccess*& labLastCreated()
{
    static thread_local LabPageAccess* last = nullptr;
    return last;
}
#endif

#endif
