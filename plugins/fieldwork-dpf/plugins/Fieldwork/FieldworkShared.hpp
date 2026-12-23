/*
 * What the UI asks of the plugin (DPF's direct access): open the page in the UI's window, resize it,
 * close it. Consort's ConsortPageAccess, by name.
 */

#ifndef FIELDWORK_SHARED_HPP_INCLUDED
#define FIELDWORK_SHARED_HPP_INCLUDED

#include <cstdint>

class FieldworkPageAccess
{
public:
    virtual ~FieldworkPageAccess() {}
    virtual void uiAttach(uintptr_t window, unsigned width, unsigned height) = 0;
    virtual void uiDetach() = 0;
    virtual void uiResize(unsigned width, unsigned height) = 0;
};

#ifdef FIELDWORK_APPLE
// The plugin made last on this thread, for the Mac entry (apple/FieldworkGlue.cpp). Consort's consortLastCreated.
inline FieldworkPageAccess*& fieldworkLastCreated()
{
    static thread_local FieldworkPageAccess* last = nullptr;
    return last;
}
#endif

#endif
