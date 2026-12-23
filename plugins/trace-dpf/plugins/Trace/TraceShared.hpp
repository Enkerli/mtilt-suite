/*
 * What the UI asks of the plugin (DPF's direct access): open the page in the UI's window, resize it,
 * close it. Consort's ConsortPageAccess, by name.
 */

#ifndef TRACE_SHARED_HPP_INCLUDED
#define TRACE_SHARED_HPP_INCLUDED

#include <cstdint>

class TracePageAccess
{
public:
    virtual ~TracePageAccess() {}
    virtual void uiAttach(uintptr_t window, unsigned width, unsigned height) = 0;
    virtual void uiDetach() = 0;
    virtual void uiResize(unsigned width, unsigned height) = 0;
};

#ifdef TRACE_APPLE
// The plugin made last on this thread, for the Mac entry (apple/TraceGlue.cpp). Consort's consortLastCreated.
inline TracePageAccess*& traceLastCreated()
{
    static thread_local TracePageAccess* last = nullptr;
    return last;
}
#endif

#endif
