// A minimal CLAP host for Progression Studio (bin/ProgressionStudio.clap), with the page closed, as when a project
// opens: its identity (the JUCE build's), its ports, the host's MIDI passed through, and a session kept with the
// project that plays the progression on the host's transport and comes back when the project is saved; on the Mac
// code path also a session saved with the JUCE build. The harness is Flue's (Trace's, Consort's).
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
#include <algorithm>
#include <chrono>
#include <thread>

static int gFailures = 0, gChecks = 0;
#define CHECK(cond, ...) do { ++gChecks; if (!(cond)) { ++gFailures; std::printf("  FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

struct Out { long frame; uint8_t s, d1, d2; };

// ---- host side ----------------------------------------------------------
static const void* hostGetExtension(const clap_host_t*, const char*) { return nullptr; }
static void hostNoop(const clap_host_t*) {}
static clap_host_t gHost = {
    CLAP_VERSION, nullptr, "proggenie-test-host", "test", "", "0.1",
    hostGetExtension, hostNoop, hostNoop, hostNoop,
};

struct InEvents
{
    std::vector<const clap_event_header_t*> list;
    static uint32_t size(const clap_input_events_t* l) { return (uint32_t) ((InEvents*) l->ctx)->list.size(); }
    static const clap_event_header_t* get(const clap_input_events_t* l, uint32_t i) { return ((InEvents*) l->ctx)->list[i]; }
};

static std::vector<std::vector<uint8_t>> gSysexOut;   // the suite's SysEx the plug-in sent (CLAP_EVENT_MIDI_SYSEX)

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
        if (h->space_id == CLAP_CORE_EVENT_SPACE_ID && h->type == CLAP_EVENT_MIDI_SYSEX)
        {
            auto* x = (const clap_event_midi_sysex_t*) h;
            gSysexOut.emplace_back(x->buffer, x->buffer + x->size);
        }
        else if (h->space_id == CLAP_CORE_EVENT_SPACE_ID && h->type == CLAP_EVENT_MIDI)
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
    double beats = 0.0;           // the host's song position, in quarters

    /** Run `frames` in blocks of `block`, with `in` (absolute sample, bytes) given to the block it falls in. With
        `transport`, the host says its tempo and position (and whether it plays); without, it says nothing. */
    void run(long frames, uint32_t block, const std::vector<Out>& in = {}, bool transport = false, bool playing = false,
             double bpm = 120.0)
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
            clap_event_transport_t tr {};
            tr.header = { sizeof(tr), 0, CLAP_CORE_EVENT_SPACE_ID, CLAP_EVENT_TRANSPORT, 0 };
            tr.flags = CLAP_TRANSPORT_HAS_TEMPO | CLAP_TRANSPORT_HAS_BEATS_TIMELINE | CLAP_TRANSPORT_HAS_TIME_SIGNATURE
                     | (playing ? CLAP_TRANSPORT_IS_PLAYING : 0);
            tr.tempo = bpm;
            tr.tsig_num = 4; tr.tsig_denom = 4;
            tr.song_pos_beats = (clap_beattime) std::llround(beats * (double) CLAP_BEATTIME_FACTOR);
            clap_process_t pr {};
            pr.steady_time = frame; pr.frames_count = n;
            pr.transport = transport ? &tr : nullptr;
            pr.in_events = &inList; pr.out_events = &outList;
            const clap_process_status st = p->process(p, &pr);
            CHECK(st != CLAP_PROCESS_ERROR, "process error");
            ordered = ordered && oe.ordered;
            frame += n; done += n;
            if (transport && playing) beats += n * bpm / 60.0 / sr;
        }
    }
};

static bool isOn(const Out& e) { return (e.s & 0xF0) == 0x90 && e.d2 > 0; }
static bool isOff(const Out& e) { return (e.s & 0xF0) == 0x80 || ((e.s & 0xF0) == 0x90 && e.d2 == 0); }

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
    s += "session"; s += '\0'; s += json; s += '\0';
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

/** A session as this build and the JUCE build save it: the page's state and the clip it scheduled (Dm7 | G7). */
static std::string session(const char* key)
{
    return std::string("{\"sessionFormat\":2,\"ui\":{\"key\":\"") + key + "\",\"seed\":42},\"clip\":{\"notes\":["
           "{\"startBeat\":0,\"lengthBeats\":4,\"pitch\":50,\"velocity\":90,\"channel\":1},"
           "{\"startBeat\":0,\"lengthBeats\":4,\"pitch\":53,\"velocity\":90,\"channel\":1},"
           "{\"startBeat\":4,\"lengthBeats\":4,\"pitch\":55,\"velocity\":90,\"channel\":1},"
           "{\"startBeat\":4,\"lengthBeats\":4,\"pitch\":59,\"velocity\":90,\"channel\":1}],"
           "\"lengthBeats\":8,\"loop\":true}}";
}

static int countOns(const std::vector<Out>& v, int pitch)
{
    int n = 0;
    for (const Out& o : v) if (isOn(o) && o.d1 == pitch) ++n;
    return n;
}

int main(int argc, char** argv)
{
    const char* path = argc > 1 ? argv[1] : "bin/ProgressionStudio.clap/ProgressionStudio.clap";
    void* lib = dlopen(path, RTLD_NOW | RTLD_LOCAL);
    if (! lib) { std::printf("cannot load %s: %s\n", path, dlerror()); return 2; }
    auto* entry = (const clap_plugin_entry_t*) dlsym(lib, "clap_entry");
    CHECK(entry && entry->init(path), "clap_entry init");
    auto* factory = (const clap_plugin_factory_t*) entry->get_factory(CLAP_PLUGIN_FACTORY_ID);
    CHECK(factory && factory->get_plugin_count(factory) == 1, "one plugin in the factory");
    const clap_plugin_descriptor_t* d = factory->get_plugin_descriptor(factory, 0);
    std::printf("plugin: %s (%s) %s\n", d->name, d->id, d->version);
    CHECK(! std::strcmp(d->id, "com.enkerli.progressionstudio"), "CLAP id: the JUCE build's bundle id");
    CHECK(! std::strcmp(d->name, "Progression Studio"), "its name, %s", d->name);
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
#ifndef PROGGENIE_TEST_STUB_PAGE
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
        CHECK(gui->get_size(s.p, &w, &h) && w == 900 && h == 700, "the JUCE editor's size, got %ux%u", w, h);
        int view = 0;
        clap_window_t win {}; win.api = CLAP_WINDOW_API_COCOA; win.cocoa = &view;
        CHECK(gui->set_parent(s.p, &win), "shown in the host's view");
        gui->destroy(s.p);
    }

    CHECK(s.p->activate(s.p, s.sr, 1, 4096), "activate");
    CHECK(s.p->start_processing(s.p), "start processing");

    std::puts("the host's MIDI passes through, nothing added while there's no progression");
    std::vector<Out> played = { { 300, 0x90, 60, 100 }, { 400, 0x90, 64, 90 }, { 9000, 0x80, 60, 0 },
                                { 9100, 0x80, 64, 0 }, { 9200, 0xB0, 1, 70 } };
    s.run(12000, 256, played, true, true);
    CHECK(s.out.size() == played.size(), "as many messages out as in, got %zu", s.out.size());
    bool same = s.out.size() == played.size();
    for (size_t i = 0; same && i < played.size(); ++i)
        same = s.out[i].frame == played[i].frame && s.out[i].s == played[i].s && s.out[i].d1 == played[i].d1 && s.out[i].d2 == played[i].d2;
    CHECK(same, "  ...the same messages at the same frames");
    CHECK(s.ordered, "every block's output in time order");

    std::puts("a session kept with the project plays on the host's transport, window closed");
    CHECK(loadState(s, st, session("Eb")), "the session loads");
    s.out.clear(); s.beats = 0.0;
    s.run(48000, 512, {}, true, false);
    CHECK(s.out.empty(), "the host stopped: silent, got %zu", s.out.size());
    s.run(48000 * 5, 512, {}, true, true);                 // 5 s at 120 bpm: 10 beats
    CHECK(countOns(s.out, 50) == 2 && countOns(s.out, 53) == 2, "Dm7 on beats 0 and 8, got %d", countOns(s.out, 50));
    CHECK(countOns(s.out, 55) == 1 && countOns(s.out, 59) == 1, "G7 on beat 4, got %d", countOns(s.out, 55));
    long firstD = -1, firstG = -1;
    for (const Out& o : s.out)
    {
        if (isOn(o) && o.d1 == 50 && firstD < 0) firstD = o.frame;
        if (isOn(o) && o.d1 == 55 && firstG < 0) firstG = o.frame;
    }
    CHECK(firstD >= 0 && std::labs(firstG - firstD - 4 * 24000) <= 1, "four beats between them at 120 bpm, to a frame (%ld frames)", firstG - firstD);
    CHECK(s.ordered, "  ...in time order");
    s.run(48000, 512, {}, true, false);
    int sounding = 0;
    for (const Out& o : s.out) { if (isOn(o)) ++sounding; else if (isOff(o)) --sounding; }
    CHECK(sounding == 0, "the host stops: every note ends (%d left)", sounding);
    s.out.clear();
    s.run(48000, 512, {}, false, false);
    CHECK(s.out.empty(), "no host transport at all: silent (the page plays itself there)");

    std::puts("the progression's chords go out as the suite's SysEx (the page's cues, with the clip)");
    {
        std::string cued = session("Eb");
        cued.erase(cued.size() - 2);   // into the clip: "...\"loop\":true" + cues + "}}"
        cued += ",\"cues\":[{\"q\":0,\"bytes\":[240,125,69,75,1,0,1,0,0,0,1,0,65,247]},"
                "{\"q\":4,\"bytes\":[240,125,69,75,1,0,2,0,0,0,1,0,66,247]}],"
                "\"once\":[[240,125,69,75,1,0,3,0,0,0,1,0,80,247]]}}";
        gSysexOut.clear();
        CHECK(loadState(s, st, cued), "a session with the clip's cues loads");
        s.beats = 0.0;
        s.run(48000 * 3, 512, {}, true, true);             // 3 s at 120 bpm: 6 beats
        s.run(2048, 512, {}, true, false);
        std::vector<int> got;
        for (auto& b : gSysexOut) got.push_back(b.size() >= 2 ? b[b.size() - 2] : -1);
        CHECK((got == std::vector<int> { 80, 65, 66 }), "the progression, then each chord as the loop reaches it (%zu sent)", got.size());
        CHECK(! gSysexOut.empty() && gSysexOut[0].front() == 0xF0 && gSysexOut[0].back() == 0xF7 && gSysexOut[0].size() == 14, "whole frames");
        CHECK(loadState(s, st, session("Eb")), "back to the session without them");
    }

    const std::string saved = saveState(s, st);
    CHECK(saved.find("\"sessionFormat\":2") != std::string::npos && saved.find("\"key\":\"Eb\"") != std::string::npos
          && saved.find("\"clip\":{") != std::string::npos, "the session comes back when the project is saved");

    std::puts("an older session (the page's state alone) loads, with no progression");
    CHECK(loadState(s, st, "{\"key\":\"Ab\",\"engine\":\"markov\"}"), "it loads");
    s.out.clear();
    s.run(48000, 512, {}, true, true);
    CHECK(s.out.empty(), "  ...nothing plays until the page sends a progression");
    CHECK(saveState(s, st).find("\"ui\":{\"key\":\"Ab\"") != std::string::npos, "  ...and saves in today's format");

#ifdef PROGGENIE_TEST_STUB_PAGE
    std::puts("a session saved with the JUCE build opens (the Mac glue reads JUCE's state)");
    CHECK(loadBytes(s, st, session("from-juce")), "the JUCE build's CLAP or AU state loads");
    CHECK(saveState(s, st).find("from-juce") != std::string::npos, "  ...and is the session now");
    s.out.clear(); s.beats = 0.0;
    s.run(48000, 512, {}, true, true);
    CHECK(countOns(s.out, 50) == 1, "  ...and its progression plays");
    std::string vst3 = session("from-juce-vst3");
    vst3 += std::string(8, '\0'); vst3 += "VC2!junk"; vst3 += "JUCEPrivateData";
    CHECK(loadBytes(s, st, vst3), "the JUCE build's VST3 state (with JUCE's private data after it) loads");
    CHECK(saveState(s, st).find("from-juce-vst3") != std::string::npos, "  ...and is the session now");
    CHECK(loadBytes(s, st, "{\"key\":\"from-juce-old\"}"), "an older JUCE state (the page's alone) loads too");
    CHECK(saveState(s, st).find("from-juce-old") != std::string::npos, "  ...and is the session now");
#endif

    s.p->stop_processing(s.p);
    s.p->deactivate(s.p);
    s.p->destroy(s.p);
    entry->deinit();
    dlclose(lib);
    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
