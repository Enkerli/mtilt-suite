// A minimal CLAP host for Trace (bin/Trace.clap), with the page closed, as when a project opens: its
// identity, its ports, the track passing through untouched, and a curve kept with the project that comes
// back when the project is saved. The harness is Fieldwork's (the Take Player's, GloriArp's, Consort's).
//
// Build and run: make -C tests clap
#include "../../consort-dpf/dpf/distrho/src/clap/entry.h"
#include "../../consort-dpf/dpf/distrho/src/clap/plugin-factory.h"
#include "../../consort-dpf/dpf/distrho/src/clap/ext/note-ports.h"
#include "../../consort-dpf/dpf/distrho/src/clap/ext/audio-ports.h"
#include "../../consort-dpf/dpf/distrho/src/clap/ext/state.h"
#include "../../consort-dpf/dpf/distrho/src/clap/ext/gui.h"
#include "../../consort-dpf/dpf/distrho/src/clap/stream.h"

#include <dlfcn.h>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <string>
#include <vector>
#include <chrono>
#include <thread>

static int gFailures = 0, gChecks = 0;
#define CHECK(cond, ...) do { ++gChecks; if (!(cond)) { ++gFailures; std::printf("  FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

struct Out { long frame; uint8_t s, d1, d2; };

// ---- host side ----------------------------------------------------------
static const void* hostGetExtension(const clap_host_t*, const char*) { return nullptr; }
static void hostNoop(const clap_host_t*) {}
static clap_host_t gHost = {
    CLAP_VERSION, nullptr, "trace-test-host", "test", "", "0.1",
    hostGetExtension, hostNoop, hostNoop, hostNoop,
};

struct InEvents
{
    std::vector<const clap_event_header_t*> list;
    static uint32_t size(const clap_input_events_t* l) { return (uint32_t) ((InEvents*) l->ctx)->list.size(); }
    static const clap_event_header_t* get(const clap_input_events_t* l, uint32_t i) { return ((InEvents*) l->ctx)->list[i]; }
};

struct OutEvents
{
    long blockStart = 0;
    std::vector<Out>* sink = nullptr;
    uint32_t lastTime = 0;
    bool ordered = true;
    static bool push(const clap_output_events_t* l, const clap_event_header_t* h)
    {
        auto* self = (OutEvents*) l->ctx;
        if (h->time < self->lastTime) self->ordered = false;
        self->lastTime = h->time;
        if (h->space_id == CLAP_CORE_EVENT_SPACE_ID && h->type == CLAP_EVENT_MIDI)
        {
            auto* m = (const clap_event_midi_t*) h;
            self->sink->push_back({ self->blockStart + (long) h->time, m->data[0], m->data[1], m->data[2] });
        }
        else if (h->space_id == CLAP_CORE_EVENT_SPACE_ID && (h->type == CLAP_EVENT_NOTE_ON || h->type == CLAP_EVENT_NOTE_OFF))
        {
            auto* n = (const clap_event_note_t*) h;
            const uint8_t st = (uint8_t) ((h->type == CLAP_EVENT_NOTE_ON ? 0x90 : 0x80) | (n->channel & 15));
            self->sink->push_back({ self->blockStart + (long) h->time, st, (uint8_t) n->key, (uint8_t) std::lround(n->velocity * 127) });
        }
        return true;
    }
};

struct Session
{
    const clap_plugin_t* p = nullptr;
    double sr = 48000.0;
    long frame = 0;
    float maxDiff = 0.0f;   // the largest difference between what went in and what came out

    /** Play `frames` of a test tone through the plug-in, in blocks of `block`. */
    void run(long frames, uint32_t block)
    {
        long done = 0;
        while (done < frames)
        {
            const uint32_t n = (uint32_t) std::min<long>(block, frames - done);
            std::vector<float> inL(n), inR(n), L(n, 9.0f), R(n, 9.0f);
            for (uint32_t i = 0; i < n; ++i)
            {
                const double t = (double) (frame + (long) i) / sr;
                inL[i] = (float) (0.4 * std::sin(2 * M_PI * 220.0 * t));
                inR[i] = (float) (0.3 * std::sin(2 * M_PI * 330.0 * t));
            }
            float* ins[2] = { inL.data(), inR.data() };
            float* outs[2] = { L.data(), R.data() };
            clap_audio_buffer_t ib {}, ob {};
            ib.data32 = ins; ib.channel_count = 2;
            ob.data32 = outs; ob.channel_count = 2;
            InEvents in;
            clap_input_events_t inList { &in, InEvents::size, InEvents::get };
            std::vector<Out> sink;
            OutEvents oe; oe.blockStart = frame; oe.sink = &sink;
            clap_output_events_t outList { &oe, OutEvents::push };
            clap_process_t pr {};
            pr.steady_time = frame; pr.frames_count = n;
            pr.audio_inputs = &ib; pr.audio_inputs_count = 1;
            pr.audio_outputs = &ob; pr.audio_outputs_count = 1;
            pr.in_events = &inList; pr.out_events = &outList;
            const clap_process_status st = p->process(p, &pr);
            CHECK(st != CLAP_PROCESS_ERROR, "process error");
            for (uint32_t i = 0; i < n; ++i) maxDiff = std::max(maxDiff, std::max(std::fabs(L[i] - inL[i]), std::fabs(R[i] - inR[i])));
            frame += n; done += n;
        }
    }
};

struct Bytes
{
    std::string data; size_t pos = 0;
    static int64_t read(const clap_istream_t* s, void* buf, uint64_t n)
    {
        auto* b = (Bytes*) s->ctx;
        const size_t k = std::min<size_t>((size_t) n, b->data.size() - b->pos);
        std::memcpy(buf, b->data.data() + b->pos, k); b->pos += k; return (int64_t) k;
    }
    static int64_t write(const clap_ostream_t* s, const void* buf, uint64_t n)
    {
        ((Bytes*) s->ctx)->data.append((const char*) buf, (size_t) n); return (int64_t) n;
    }
};

/** DPF's CLAP state: "__dpf_state_begin__", key, value, "__dpf_state_end__", NUL-separated, then 0xFE. */
static std::string dpfState(const std::string& json)
{
    std::string s = "__dpf_state_begin__"; s += '\0';
    s += "curve"; s += '\0'; s += json; s += '\0';
    s += "__dpf_state_end__"; s += '\0'; s += '\xfe'; s += '\0';
    return s;
}

static std::string saveState(Session& s, const clap_plugin_state_t* st)
{
    Bytes out;
    clap_ostream_t os { &out, Bytes::write };
    CHECK(st && st->save(s.p, &os), "session saves");
    return out.data;
}

static bool loadState(Session& s, const clap_plugin_state_t* st, const std::string& json)
{
    Bytes in; in.data = dpfState(json);
    clap_istream_t is { &in, Bytes::read };
    return st && st->load(s.p, &is);
}

int main(int argc, char** argv)
{
    const char* path = argc > 1 ? argv[1] : "bin/Trace.clap/Trace.clap";
    void* lib = dlopen(path, RTLD_NOW | RTLD_LOCAL);
    if (! lib) { std::printf("cannot load %s: %s\n", path, dlerror()); return 2; }
    auto* entry = (const clap_plugin_entry_t*) dlsym(lib, "clap_entry");
    CHECK(entry && entry->init(path), "clap_entry init");
    auto* factory = (const clap_plugin_factory_t*) entry->get_factory(CLAP_PLUGIN_FACTORY_ID);
    CHECK(factory && factory->get_plugin_count(factory) == 1, "one plugin in the factory");
    const clap_plugin_descriptor_t* d = factory->get_plugin_descriptor(factory, 0);
    std::printf("plugin: %s (%s) %s\n", d->name, d->id, d->version);
    CHECK(! std::strcmp(d->id, "com.enkerli.trace"), "CLAP id");
    CHECK(! std::strcmp(d->name, "Trace"), "its name");
    bool effect = false, instrument = false;
    for (const char* const* f = d->features; f && *f; ++f)
    {
        if (! std::strcmp(*f, CLAP_PLUGIN_FEATURE_AUDIO_EFFECT)) effect = true;
        if (! std::strcmp(*f, CLAP_PLUGIN_FEATURE_INSTRUMENT)) instrument = true;
    }
    CHECK(effect && ! instrument, "an audio effect: the track goes through it");

    Session s;
    s.p = factory->create_plugin(factory, &gHost, d->id);
    CHECK(s.p && s.p->init(s.p), "create and init");
    auto* ap = (const clap_plugin_audio_ports_t*) s.p->get_extension(s.p, CLAP_EXT_AUDIO_PORTS);
    clap_audio_port_info_t ai {}, ao {};
    CHECK(ap && ap->count(s.p, true) == 1 && ap->count(s.p, false) == 1
          && ap->get(s.p, 0, true, &ai) && ap->get(s.p, 0, false, &ao) && ai.channel_count == 2 && ao.channel_count == 2,
          "one stereo in, one stereo out");
    auto* np = (const clap_plugin_note_ports_t*) s.p->get_extension(s.p, CLAP_EXT_NOTE_PORTS);
    CHECK(! np || (np->count(s.p, true) == 0 && np->count(s.p, false) == 0), "no MIDI ports");
    auto* st = (const clap_plugin_state_t*) s.p->get_extension(s.p, CLAP_EXT_STATE);
    CHECK(st != nullptr, "state extension");

    // The Mac's window: only on the Mac code path built on Linux (`make glue`), whose page is a stand-in.
    auto* gui = (const clap_plugin_gui_t*) s.p->get_extension(s.p, CLAP_EXT_GUI);
#ifndef TRACE_TEST_STUB_PAGE
    if (gui && gui->is_api_supported(s.p, CLAP_WINDOW_API_COCOA, false))
        std::puts("the Mac window: not opened (a real page needs a real view)");
    gui = nullptr;
#endif
    if (gui && gui->is_api_supported(s.p, CLAP_WINDOW_API_COCOA, false))
    {
        std::puts("the Mac window: created, sized, shown, closed");
        const char* api = nullptr; bool floating = true;
        CHECK(gui->get_preferred_api(s.p, &api, &floating) && ! std::strcmp(api, CLAP_WINDOW_API_COCOA) && ! floating, "cocoa, embedded");
        CHECK(gui->create(s.p, CLAP_WINDOW_API_COCOA, false), "gui create");
        uint32_t w = 0, h = 0;
        CHECK(gui->get_size(s.p, &w, &h) && w == 1000 && h == 760, "Trace's size, got %ux%u", w, h);
        int view = 0;
        clap_window_t win {}; win.api = CLAP_WINDOW_API_COCOA; win.cocoa = &view;
        CHECK(gui->set_parent(s.p, &win), "shown in the host's view");
        gui->destroy(s.p);
    }

    CHECK(s.p->activate(s.p, s.sr, 1, 4096), "activate");
    CHECK(s.p->start_processing(s.p), "start processing");

    std::puts("the track passes through untouched");
    s.run(24000, 512);
    s.run(5000, 333);
    CHECK(s.maxDiff == 0.0f, "out is in, sample for sample (largest difference %g)", s.maxDiff);

    std::puts("a curve kept with the project comes back when it is saved");
    const std::string curve = "{\"name\":\"take.wav\",\"preset\":\"voice\",\"curve\":\"{\\\"format\\\":\\\"trace-curve\\\"}\"}";
    CHECK(loadState(s, st, curve), "a curve loads");
    const std::string saved = saveState(s, st);
    CHECK(saved.find("trace-curve") != std::string::npos && saved.find("take.wav") != std::string::npos, "and saves with the project");

    s.p->stop_processing(s.p);
    s.p->deactivate(s.p);
    s.p->destroy(s.p);
    entry->deinit();
    dlclose(lib);
    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
