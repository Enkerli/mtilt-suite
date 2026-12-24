// A minimal CLAP host for Flue (bin/Flue.clap), with the page closed, as when a project opens: its identity (the
// JUCE Flue's), its ports, a played phrase through the router, and the config kept with the project, which comes
// back when the project is saved; on the Mac code path also a project saved with the JUCE Flue. The harness is
// Trace's (Fieldwork's, the Take Player's, GloriArp's, Consort's).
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
    CLAP_VERSION, nullptr, "flue-test-host", "test", "", "0.1",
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
    bool ordered = true;
    std::vector<Out> out;

    /** Run `frames` in blocks of `block`, with `in` (absolute sample, bytes) given to the block it falls in. */
    void run(long frames, uint32_t block, const std::vector<Out>& in = {})
    {
        long done = 0;
        size_t next = 0;
        while (next < in.size() && in[next].frame < frame) ++next;
        while (done < frames)
        {
            const uint32_t n = (uint32_t) std::min<long>(block, frames - done);
            std::vector<clap_event_midi_t> evs;
            for (; next < in.size() && in[next].frame < frame + (long) n; ++next)
            {
                clap_event_midi_t m {};
                m.header.size = sizeof m; m.header.time = (uint32_t) (in[next].frame - frame);
                m.header.space_id = CLAP_CORE_EVENT_SPACE_ID; m.header.type = CLAP_EVENT_MIDI;
                m.port_index = 0; m.data[0] = in[next].s; m.data[1] = in[next].d1; m.data[2] = in[next].d2;
                evs.push_back(m);
            }
            InEvents ie;
            for (const auto& e : evs) ie.list.push_back(&e.header);
            clap_input_events_t inList { &ie, InEvents::size, InEvents::get };
            OutEvents oe; oe.blockStart = frame; oe.sink = &out;
            clap_output_events_t outList { &oe, OutEvents::push };
            clap_process_t pr {};
            pr.steady_time = frame; pr.frames_count = n;
            pr.in_events = &inList; pr.out_events = &outList;
            const clap_process_status st = p->process(p, &pr);
            CHECK(st != CLAP_PROCESS_ERROR, "process error");
            ordered = ordered && oe.ordered;
            frame += n; done += n;
        }
    }
};

/** A phrase on channel 5, the Diosynth's way: breath on CC2 in steps, its duplicate on CC11, two legato notes. */
static std::vector<Out> phrase(long at, double sr)
{
    std::vector<Out> v;
    const auto ms = [&](double t) { return at + (long) std::lround(t * sr / 1000.0); };
    v.push_back({ ms(0), 0x94, 62, 90 });
    for (int i = 0; i <= 40; ++i)
    {
        const uint8_t b = (uint8_t) std::min(127, 20 + i * 2);
        v.push_back({ ms(2 + i * 6), 0xB4, 2, b });
        v.push_back({ ms(2 + i * 6), 0xB4, 11, b });
    }
    v.push_back({ ms(150), 0x94, 64, 90 });
    v.push_back({ ms(151), 0x84, 62, 0 });
    v.push_back({ ms(260), 0x84, 64, 0 });
    for (int i = 0; i <= 10; ++i)
        v.push_back({ ms(262 + i * 6), 0xB4, 2, (uint8_t) (100 - i * 10) });
    return v;
}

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
    s += "state"; s += '\0'; s += json; s += '\0';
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

[[maybe_unused]] static bool loadBytes(Session& s, const clap_plugin_state_t* st, const std::string& bytes)
{
    Bytes in; in.data = bytes;
    clap_istream_t is { &in, Bytes::read };
    return st && st->load(s.p, &is);
}

static bool loadState(Session& s, const clap_plugin_state_t* st, const std::string& json)
{
    Bytes in; in.data = dpfState(json);
    clap_istream_t is { &in, Bytes::read };
    return st && st->load(s.p, &is);
}

int main(int argc, char** argv)
{
    const char* path = argc > 1 ? argv[1] : "bin/Flue.clap/Flue.clap";
    void* lib = dlopen(path, RTLD_NOW | RTLD_LOCAL);
    if (! lib) { std::printf("cannot load %s: %s\n", path, dlerror()); return 2; }
    auto* entry = (const clap_plugin_entry_t*) dlsym(lib, "clap_entry");
    CHECK(entry && entry->init(path), "clap_entry init");
    auto* factory = (const clap_plugin_factory_t*) entry->get_factory(CLAP_PLUGIN_FACTORY_ID);
    CHECK(factory && factory->get_plugin_count(factory) == 1, "one plugin in the factory");
    const clap_plugin_descriptor_t* d = factory->get_plugin_descriptor(factory, 0);
    std::printf("plugin: %s (%s) %s\n", d->name, d->id, d->version);
    CHECK(! std::strcmp(d->id, "com.enkerli.flue"), "CLAP id: the JUCE Flue's");
    CHECK(! std::strcmp(d->name, "Flue"), "its name");
    bool noteEffect = false, instrument = false;
    for (const char* const* f = d->features; f && *f; ++f)
    {
        if (! std::strcmp(*f, CLAP_PLUGIN_FEATURE_NOTE_EFFECT)) noteEffect = true;
        if (! std::strcmp(*f, CLAP_PLUGIN_FEATURE_INSTRUMENT)) instrument = true;
    }
    CHECK(noteEffect && ! instrument, "a note effect: before the instrument");

    Session s;
    s.p = factory->create_plugin(factory, &gHost, d->id);
    CHECK(s.p && s.p->init(s.p), "create and init");
    auto* ap = (const clap_plugin_audio_ports_t*) s.p->get_extension(s.p, CLAP_EXT_AUDIO_PORTS);
    CHECK(! ap || (ap->count(s.p, true) == 0 && ap->count(s.p, false) == 0), "no audio ports");
    auto* np = (const clap_plugin_note_ports_t*) s.p->get_extension(s.p, CLAP_EXT_NOTE_PORTS);
    CHECK(np && np->count(s.p, true) == 1 && np->count(s.p, false) == 1, "MIDI in and out");
    auto* st = (const clap_plugin_state_t*) s.p->get_extension(s.p, CLAP_EXT_STATE);
    CHECK(st != nullptr, "state extension");

    // The Mac's window: only on the Mac code path built on Linux (`make glue`), whose page is a stand-in.
    auto* gui = (const clap_plugin_gui_t*) s.p->get_extension(s.p, CLAP_EXT_GUI);
#ifndef FLUE_TEST_STUB_PAGE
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
        CHECK(gui->get_size(s.p, &w, &h) && w == 1100 && h == 800, "Flue's size, got %ux%u", w, h);
        int view = 0;
        clap_window_t win {}; win.api = CLAP_WINDOW_API_COCOA; win.cocoa = &view;
        CHECK(gui->set_parent(s.p, &win), "shown in the host's view");
        gui->destroy(s.p);
    }

    CHECK(s.p->activate(s.p, s.sr, 1, 4096), "activate");
    CHECK(s.p->start_processing(s.p), "start processing");

    std::puts("a phrase through the Diosynth preset: notes pass, breath goes out as 14-bit CC2 on channel 1, CC11 dropped");
    s.run(9600, 256);
    s.run(24000, 333, phrase(9600 + 100, s.sr));
    int notesOn = 0, notesOff = 0, msb = 0, lsb = 0, cc11 = 0, breathIn = 0;
    for (const Out& o : s.out)
    {
        if ((o.s & 0xF0) == 0x90 && o.d2 > 0) ++notesOn;
        if ((o.s & 0xF0) == 0x80 || ((o.s & 0xF0) == 0x90 && o.d2 == 0)) ++notesOff;
        if (o.s == 0xB0 && o.d1 == 2) ++msb;
        if (o.s == 0xB0 && o.d1 == 34) ++lsb;
        if ((o.s & 0xF0) == 0xB0 && o.d1 == 11) ++cc11;
        if (o.s == 0xB4 && o.d1 == 2) ++breathIn;
    }
    CHECK(notesOn == 2 && notesOff == 2, "both notes on and off, got %d on, %d off", notesOn, notesOff);
    CHECK(msb > 10 && lsb > 10, "smoothed breath out as CC2 and CC34, got %d and %d", msb, lsb);
    CHECK(cc11 == 0, "the duplicate CC11 dropped, got %d", cc11);
    CHECK(breathIn == 0, "the raw breath not passed on, got %d", breathIn);
    CHECK(s.ordered, "every block's output in time order");
    long lastOn = -1;
    bool offAfterOn = true;
    for (const Out& o : s.out)
    {
        if ((o.s & 0xF0) == 0x90 && o.d1 == 62) lastOn = o.frame;
        if ((o.s & 0xF0) == 0x80 && o.d1 == 62 && (lastOn < 0 || o.frame < lastOn)) offAfterOn = false;
    }
    CHECK(offAfterOn, "the first note's off after its on");

    std::puts("the config kept with the project comes back when it is saved");
    const std::string zefiro = "{\"flue\":1,\"config\":{\"sourceChannel\":1,\"source\":2,\"gateCc\":1,\"dropCcs\":[1],"
        "\"destinations\":[{\"kind\":\"cc7\",\"channel\":3,\"cc\":11,\"min\":0,\"max\":1}],\"label\":\"zefiro-test\"}}";
    CHECK(loadState(s, st, zefiro), "a config loads");
    const std::string saved = saveState(s, st);
    CHECK(saved.find("zefiro-test") != std::string::npos && saved.find("\"flue\":1") != std::string::npos, "and saves with the project");
    s.out.clear();
    std::vector<Out> zin;
    for (int i = 0; i < 30; ++i) zin.push_back({ s.frame + 200 + i * 300, 0xB0, 2, (uint8_t) (30 + i * 3) });
    s.run(20000, 512, zin);
    int cc11on3 = 0;
    for (const Out& o : s.out) if (o.s == 0xB2 && o.d1 == 11) ++cc11on3;
    CHECK(cc11on3 > 5, "the loaded config routes: breath from channel 1 out as CC11 on channel 3, got %d", cc11on3);

#ifdef FLUE_TEST_STUB_PAGE
    std::puts("a project saved with the JUCE Flue opens (the Mac glue reads JUCE's state)");
    const std::string juce = "{\"flue\":1,\"config\":{\"sourceChannel\":5,\"source\":2,\"label\":\"from-juce\"}}";
    CHECK(loadBytes(s, st, juce), "the JUCE Flue's CLAP or AU state loads");
    CHECK(saveState(s, st).find("from-juce") != std::string::npos, "and is the config now");
    std::string vst3 = "{\"flue\":1,\"config\":{\"label\":\"from-juce-vst3\"}}";
    vst3 += std::string(8, '\0'); vst3 += "VC2!junk"; vst3 += "JUCEPrivateData";
    CHECK(loadBytes(s, st, vst3), "the JUCE Flue's VST3 state (with JUCE's private data after it) loads");
    CHECK(saveState(s, st).find("from-juce-vst3") != std::string::npos, "and is the config now");
#endif

    s.p->stop_processing(s.p);
    s.p->deactivate(s.p);
    s.p->destroy(s.p);
    entry->deinit();
    dlclose(lib);
    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
