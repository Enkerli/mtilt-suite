// SPDX-License-Identifier: CC0-1.0
// A minimal CLAP host for Swoop (bin/Swoop.clap) and Swoop MIDI (bin/SwoopMIDI.clap), with the page closed, as when
// a project opens: its identity, its ports (a note port in for the host's chords, one out for its MPE; Swoop a stereo
// output, Swoop MIDI none: a note effect), no parameters, the host's notes heard but neither played nor passed on
// (every sample written, silence), and the session kept with the project, which comes back when the project is
// saved. The harness is Menagerie's (the Take Player's, GloriArp's, Consort's). Which one it checks comes from the
// plugin's own id.
//
// Build and run: make -C tests clap   (both)
#include "../../consort-dpf/dpf/distrho/src/clap/entry.h"
#include "../../consort-dpf/dpf/distrho/src/clap/plugin-factory.h"
#include "../../consort-dpf/dpf/distrho/src/clap/ext/note-ports.h"
#include "../../consort-dpf/dpf/distrho/src/clap/ext/audio-ports.h"
#include "../../consort-dpf/dpf/distrho/src/clap/ext/state.h"
#include "../../consort-dpf/dpf/distrho/src/clap/ext/params.h"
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
    CLAP_VERSION, nullptr, "swoop-test-host", "test", "", "0.1",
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
    std::vector<Out> out;
    std::vector<clap_event_midi_t> pendingMidi;
    struct Timed { long frame; uint8_t s, d1, d2; };
    std::vector<Timed> timed;

    float peak = 0.0f;   // the loudest sample out since it was last reset
    bool audio = true;   // a stereo output (Swoop) or none (Swoop MIDI)
    /** Play `frames` in blocks of `block`, transport as given (nullptr: none). */
    void run(long frames, uint32_t block, bool playing, double bpm, int num, int den, double* songQuarters)
    {
        long done = 0;
        while (done < frames)
        {
            const uint32_t n = (uint32_t) std::min<long>(block, frames - done);
            clap_event_transport_t tr {};
            tr.header = { sizeof(tr), 0, CLAP_CORE_EVENT_SPACE_ID, CLAP_EVENT_TRANSPORT, 0 };
            tr.flags = CLAP_TRANSPORT_HAS_TEMPO | CLAP_TRANSPORT_HAS_BEATS_TIMELINE | CLAP_TRANSPORT_HAS_TIME_SIGNATURE
                     | (playing ? CLAP_TRANSPORT_IS_PLAYING : 0);
            tr.tempo = bpm;
            tr.tsig_num = (uint16_t) num; tr.tsig_denom = (uint16_t) den;
            if (songQuarters) tr.song_pos_beats = (clap_beattime) std::llround(*songQuarters * (double) CLAP_BEATTIME_FACTOR);

            for (const Timed& t : timed)
                if (t.frame >= frame && t.frame < frame + (long) n)
                {
                    clap_event_midi_t m {};
                    m.header = { sizeof(m), (uint32_t) (t.frame - frame), CLAP_CORE_EVENT_SPACE_ID, CLAP_EVENT_MIDI, 0 };
                    m.data[0] = t.s; m.data[1] = t.d1; m.data[2] = t.d2;
                    pendingMidi.push_back(m);
                }
            InEvents in;
            for (auto& e : pendingMidi) in.list.push_back(&e.header);
            clap_input_events_t inList { &in, InEvents::size, InEvents::get };
            OutEvents oe; oe.blockStart = frame; oe.sink = &out;
            clap_output_events_t outList { &oe, OutEvents::push };

            // The stereo output, filled with a value no silence has, to see that every sample is written.
            std::vector<float> L(n, 9.0f), R(n, 9.0f);
            float* chans[2] = { L.data(), R.data() };
            clap_audio_buffer_t ob {};
            ob.data32 = chans; ob.channel_count = 2;
            clap_process_t pr {};
            pr.steady_time = frame; pr.frames_count = n;
            pr.audio_outputs = audio ? &ob : nullptr; pr.audio_outputs_count = audio ? 1 : 0;
            pr.transport = songQuarters ? &tr : nullptr;
            pr.in_events = &inList; pr.out_events = &outList;
            const clap_process_status st = p->process(p, &pr);
            CHECK(st != CLAP_PROCESS_ERROR, "process error");
            CHECK(oe.ordered, "output events not in time order");
            if (audio) for (uint32_t i = 0; i < n; ++i) peak = std::max(peak, std::max(std::fabs(L[i]), std::fabs(R[i])));
            pendingMidi.clear();

            frame += n; done += n;
            if (songQuarters && playing) *songQuarters += n * bpm / 60.0 / sr;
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

static bool loadState(Session& s, const clap_plugin_state_t* st, const std::string& json)
{
    Bytes in; in.data = dpfState(json);
    clap_istream_t is { &in, Bytes::read };
    return st && st->load(s.p, &is);
}


int main(int argc, char** argv)
{
    const char* path = argc > 1 ? argv[1] : "bin/Swoop.clap/Swoop.clap";
    void* lib = dlopen(path, RTLD_NOW | RTLD_LOCAL);
    if (! lib) { std::printf("cannot load %s: %s\n", path, dlerror()); return 2; }
    auto* entry = (const clap_plugin_entry_t*) dlsym(lib, "clap_entry");
    CHECK(entry && entry->init(path), "clap_entry init");
    auto* factory = (const clap_plugin_factory_t*) entry->get_factory(CLAP_PLUGIN_FACTORY_ID);
    CHECK(factory && factory->get_plugin_count(factory) == 1, "one plugin in the factory");
    const clap_plugin_descriptor_t* d = factory->get_plugin_descriptor(factory, 0);
    std::printf("plugin: %s (%s) %s\n", d->name, d->id, d->version);
    const bool midiOnly = ! std::strcmp(d->id, "com.enkerli.swoop-midi");
    CHECK(midiOnly || ! std::strcmp(d->id, "com.enkerli.swoop"), "CLAP id");
    CHECK(! std::strcmp(d->name, midiOnly ? "Swoop MIDI" : "Swoop"), "its name");
    CHECK(! std::strcmp(d->version, "0.3.0"), "0.3.0");
    bool instrument = false, noteEffect = false;
    for (const char* const* f = d->features; f && *f; ++f)
    {
        if (! std::strcmp(*f, CLAP_PLUGIN_FEATURE_INSTRUMENT)) instrument = true;
        if (! std::strcmp(*f, CLAP_PLUGIN_FEATURE_NOTE_EFFECT)) noteEffect = true;
    }
    if (midiOnly) CHECK(noteEffect && ! instrument, "a note effect: its MPE goes to the instrument after it");
    else CHECK(instrument && ! noteEffect, "an instrument: its sound goes into the host");

    Session s;
    s.audio = ! midiOnly;
    s.p = factory->create_plugin(factory, &gHost, d->id);
    CHECK(s.p && s.p->init(s.p), "create and init");
    auto* np = (const clap_plugin_note_ports_t*) s.p->get_extension(s.p, CLAP_EXT_NOTE_PORTS);
    CHECK(np && np->count(s.p, true) == 1, "one note port in: the host's chords");
    CHECK(np && np->count(s.p, false) == 1, "one note port out: Swoop's MPE");
    auto* ap = (const clap_plugin_audio_ports_t*) s.p->get_extension(s.p, CLAP_EXT_AUDIO_PORTS);
    clap_audio_port_info_t api {};
    if (midiOnly)
        CHECK(ap == nullptr || (ap->count(s.p, true) == 0 && ap->count(s.p, false) == 0), "no audio at all");
    else
        CHECK(ap && ap->count(s.p, true) == 0 && ap->count(s.p, false) == 1 && ap->get(s.p, 0, false, &api) && api.channel_count == 2,
              "no audio in, one stereo out");
    auto* st = (const clap_plugin_state_t*) s.p->get_extension(s.p, CLAP_EXT_STATE);
    CHECK(st != nullptr, "state extension");
    auto* params = (const clap_plugin_params_t*) s.p->get_extension(s.p, CLAP_EXT_PARAMS);
    CHECK(params == nullptr || params->count(s.p) == 0, "no parameters");

    // The Mac's window: only on the Mac code path built on Linux (`make glue`), whose page is a stand-in.
    auto* gui = (const clap_plugin_gui_t*) s.p->get_extension(s.p, CLAP_EXT_GUI);
#ifndef SWOOP_TEST_STUB_PAGE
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
        CHECK(gui->get_size(s.p, &w, &h) && w == 1100 && h == 760, "Swoop's size, got %ux%u", w, h);
        int view = 0;
        clap_window_t win {}; win.api = CLAP_WINDOW_API_COCOA; win.cocoa = &view;
        CHECK(gui->set_parent(s.p, &win), "shown in the host's view");
        gui->destroy(s.p);
    }

    CHECK(s.p->activate(s.p, s.sr, 1, 4096), "activate");
    CHECK(s.p->start_processing(s.p), "start processing");

    // 1. The host's chord track: heard, not played; every sample written (silence), nothing sent out.
    std::puts("the host's notes are heard as a chord, neither played nor passed on");
    s.timed = { { 0, 0x90, 55, 100 }, { 10, 0x90, 59, 100 }, { 20, 0x90, 62, 100 }, { 30, 0x90, 65, 100 }, { 6000, 0x80, 55, 0 } };
    s.peak = 0;
    s.run(8192, 512, false, 120.0, 4, 4, nullptr);
    CHECK(s.peak == 0.0f, "silent: every sample written, no sound from the host's notes (peak %g)", s.peak);
    CHECK(s.out.empty(), "and nothing out until the page plays: the held chord isn't passed on (%zu)", s.out.size());

    // 2. The session kept with the project comes back as it was saved.
    std::puts("the session is kept with the project");
    const std::string session = "{\"v\":1,\"chart\":\"Fm9 | B♭13 | Emaj9 | A13\",\"level\":{\"lead\":0.5,\"pad\":0.2}}";
    CHECK(loadState(s, st, session), "a session loads");
    const std::string saved = saveState(s, st);
    CHECK(saved.find("Emaj9") != std::string::npos, "and saves with the project");
    CHECK(loadState(s, st, "not json"), "a broken session still loads");
    CHECK(saveState(s, st).find("Emaj9") != std::string::npos, "and leaves the session as it was");

    s.p->stop_processing(s.p);
    s.p->deactivate(s.p);
    s.p->destroy(s.p);
    entry->deinit();
    dlclose(lib);
    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
