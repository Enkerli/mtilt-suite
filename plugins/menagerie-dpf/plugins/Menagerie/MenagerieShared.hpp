/*
 * What the UI asks of the plugin (DPF's direct access): open the page in the UI's window, resize it,
 * close it. Consort's ConsortPageAccess, by name.
 */

#ifndef MENAGERIE_SHARED_HPP_INCLUDED
#define MENAGERIE_SHARED_HPP_INCLUDED

#include <cstdint>

class MenageriePageAccess
{
public:
    virtual ~MenageriePageAccess() {}
    virtual void uiAttach(uintptr_t window, unsigned width, unsigned height) = 0;
    virtual void uiDetach() = 0;
    virtual void uiResize(unsigned width, unsigned height) = 0;
};

#ifdef MENAGERIE_APPLE
// The plugin made last on this thread, for the Mac entry (apple/MenagerieGlue.cpp). Consort's consortLastCreated.
inline MenageriePageAccess*& menagerieLastCreated()
{
    static thread_local MenageriePageAccess* last = nullptr;
    return last;
}
#endif

#endif
