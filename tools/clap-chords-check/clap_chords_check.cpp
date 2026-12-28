// clap-chords-check: does a CLAP plug-in send the suite's chords, and does another take them in?
//
// A small CLAP host, no DAW: it loads a sender (GloriArp, Progression Studio), restores a saved state (a Bitwig
// .clap-preset, or the plug-in's own state bytes), plays the host transport for a while, and lists what came out:
// notes, the suite's SysEx frames (F0 7D 45 4B ... F7, packages/protocol), and the chords they carry. Then, given a
// receiver (Cushion), it feeds those events to it block by block and reports whether its note port takes MIDI and
// whether it processed every block.
//
// It splits "the sender doesn't send" from "the DAW drops SysEx between plug-ins": if the chords come out here, the
// sender works and the DAW is where they are lost.
//
//   clap_chords_check <sender.clap> [--state <file>] [--seconds 16] [--bpm 110] [--receiver <receiver.clap>]
//                     [--chord-notes on]
//
// It checks the three ways the chords can leave the sender (hosts such as Bitwig drop SysEx between plug-ins):
//   SysEx        the suite's chord messages, frame by frame
//   channel 16   the chord held as notes on channel 16 (GloriArp's "Chords as notes on 16"; --chord-notes on turns it
//                on in the saved state for this run)
//   the folder   the chord now, left in the suite library folder (<library>/chords/), which Cushion and Swoop read: the
//                run points the sender at a folder of its own (ENKERLI_LIBRARY_DIR) and reads it as it plays
//
// A .clap is a file on Linux and Windows, a bundle (folder) on macOS: both are taken. Build: a C++17 compiler and the
// CLAP headers (free-audio/clap's include/); no other library.
//   c++ -std=c++17 -O1 clap_chords_check.cpp -I clap/include -o clap_chords_check -ldl

#include "../../packages/library/native/SuiteChords.hpp"
#include <chrono>
#include <ctime>
#include <filesystem>
#include <thread>
#include <clap/clap.h>

#include <dlfcn.h>
#include <dirent.h>
#include <sys/stat.h>

#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <fstream>
#include <map>
#include <string>
#include <vector>

namespace
{
// ── the host side: nothing offered, nothing asked ──
const void* hostExtension (const clap_host_t*, const char*) { return nullptr; }
void hostNoop (const clap_host_t*) {}
clap_host_t gHost { CLAP_VERSION, nullptr, "clap-chords-check", "Enkerli", "", "0.1", hostExtension, hostNoop, hostNoop, hostNoop };

struct Event { long frame = 0; std::vector<uint8_t> bytes; };   // a MIDI message (short or SysEx), at a frame

struct Input
{
    std::vector<const clap_event_header_t*> list;
    static uint32_t size (const clap_input_events_t* l) { return (uint32_t) ((Input*) l->ctx)->list.size(); }
    static const clap_event_header_t* get (const clap_input_events_t* l, uint32_t i) { return ((Input*) l->ctx)->list[i]; }
};
struct Output
{
    long blockStart = 0;
    std::vector<Event>* sink = nullptr;
    static bool push (const clap_output_events_t* l, const clap_event_header_t* h)
    {
        auto* self = (Output*) l->ctx;
        if (h->space_id != CLAP_CORE_EVENT_SPACE_ID) return true;
        const long at = self->blockStart + (long) h->time;
        if (h->type == CLAP_EVENT_MIDI_SYSEX)
        {
            auto* x = (const clap_event_midi_sysex_t*) h;
            self->sink->push_back ({ at, std::vector<uint8_t> (x->buffer, x->buffer + x->size) });
        }
        else if (h->type == CLAP_EVENT_MIDI)
        {
            auto* m = (const clap_event_midi_t*) h;
            self->sink->push_back ({ at, { m->data[0], m->data[1], m->data[2] } });
        }
        else if (h->type == CLAP_EVENT_NOTE_ON || h->type == CLAP_EVENT_NOTE_OFF)
        {
            auto* n = (const clap_event_note_t*) h;
            const uint8_t st = (uint8_t) ((h->type == CLAP_EVENT_NOTE_ON ? 0x90 : 0x80) | (n->channel & 15));
            self->sink->push_back ({ at, { st, (uint8_t) n->key, (uint8_t) std::lround (n->velocity * 127) } });
        }
        return true;
    }
};

struct Stream
{
    std::string data; size_t at = 0;
    static int64_t read (const clap_istream_t* s, void* buf, uint64_t size)
    {
        auto* self = (Stream*) s->ctx;
        const size_t n = std::min ((size_t) size, self->data.size() - self->at);
        std::memcpy (buf, self->data.data() + self->at, n);
        self->at += n;
        return (int64_t) n;
    }
};

bool isDir (const std::string& p) { struct stat st {}; return stat (p.c_str(), &st) == 0 && S_ISDIR (st.st_mode); }

// The file to dlopen: the .clap itself, the executable inside a macOS bundle (Contents/MacOS/<one file>), or the
// file of the same name inside a folder (DPF's Linux build).
std::string binaryOf (const std::string& clap)
{
    if (! isDir (clap)) return clap;
    const std::string dir = clap + "/Contents/MacOS";
    if (DIR* d = opendir (dir.c_str()))
    {
        std::string found;
        while (dirent* e = readdir (d)) if (e->d_name[0] != '.') { found = dir + "/" + e->d_name; break; }
        closedir (d);
        return found;
    }
    // DPF's Linux build: a folder GloriArp.clap holding the file GloriArp.clap
    const auto slash = clap.find_last_of ('/');
    const std::string inner = clap + "/" + (slash == std::string::npos ? clap : clap.substr (slash + 1));
    return isDir (inner) ? std::string() : inner;
}

// A saved state: a Bitwig .clap-preset ("clap", the id's length as 4 bytes big-endian, the id, then the plug-in's
// own state), or the plug-in's state as it is.
std::string stateFrom (const std::string& file, std::string& id)
{
    std::ifstream in (file, std::ios::binary);
    std::string s ((std::istreambuf_iterator<char> (in)), std::istreambuf_iterator<char>());
    if (s.size() > 8 && s.compare (0, 4, "clap") == 0)
    {
        const uint32_t n = ((uint32_t) (uint8_t) s[4] << 24) | ((uint32_t) (uint8_t) s[5] << 16) | ((uint32_t) (uint8_t) s[6] << 8) | (uint8_t) s[7];
        if (8 + n <= s.size()) { id = s.substr (8, n); return s.substr (8 + n); }
    }
    return s;
}

// The suite's frames read back (packages/protocol: decodeFrame, Reassembler): each message's JSON text.
std::vector<std::string> suiteMessages (const std::vector<Event>& events, int& frames)
{
    std::map<int, std::map<int, std::string>> parts;
    std::map<int, int> totals;
    std::vector<std::string> out;
    frames = 0;
    for (const auto& e : events)
    {
        const auto& f = e.bytes;
        if (f.size() < 12 || f[0] != 0xf0 || f.back() != 0xf7 || f[1] != 0x7d || f[2] != 0x45 || f[3] != 0x4b || f[4] != 1) continue;
        ++frames;
        const int id = (f[5] << 7) | f[6], idx = (f[7] << 7) | f[8], total = (f[9] << 7) | f[10];
        std::string data;
        for (size_t i = 11; i + 1 < f.size();)
        {
            const uint8_t msb = f[i++];
            for (int j = 0; j < 7 && i + 1 < f.size(); ++j, ++i) data += (char) (f[i] | (((msb >> j) & 1) ? 0x80 : 0));
        }
        if (totals[id] != total) { parts[id].clear(); totals[id] = total; }
        parts[id][idx] = data;
        if ((int) parts[id].size() == total)
        {
            std::string msg;
            for (int i = 0; i < total; ++i) msg += parts[id][i];
            out.push_back (msg);
            parts.erase (id); totals.erase (id);
        }
    }
    return out;
}

std::string field (const std::string& json, const std::string& key)
{
    const auto k = json.find ("\"" + key + "\":\"");
    if (k == std::string::npos) return {};
    const auto from = k + key.size() + 4, to = json.find ('"', from);
    return json.substr (from, to - from);
}

struct Plugin
{
    void* lib = nullptr;
    const clap_plugin_entry_t* entry = nullptr;
    const clap_plugin_t* p = nullptr;
    std::string id, name;
    std::vector<std::vector<float>> inBufs, outBufs;
    std::vector<clap_audio_buffer_t> ins, outs;
    std::vector<std::vector<float*>> inPtrs, outPtrs;

    bool open (const std::string& clap, const std::string& wantId)
    {
        const auto bin = binaryOf (clap);
        lib = bin.empty() ? nullptr : dlopen (bin.c_str(), RTLD_NOW | RTLD_LOCAL);
        if (! lib) { std::printf ("  cannot load %s: %s\n", clap.c_str(), bin.empty() ? "no binary inside" : dlerror()); return false; }
        entry = (const clap_plugin_entry_t*) dlsym (lib, "clap_entry");
        if (! entry || ! entry->init (clap.c_str())) { std::printf ("  %s has no CLAP entry\n", clap.c_str()); return false; }
        auto* f = (const clap_plugin_factory_t*) entry->get_factory (CLAP_PLUGIN_FACTORY_ID);
        if (! f || f->get_plugin_count (f) == 0) { std::printf ("  %s offers no plug-in\n", clap.c_str()); return false; }
        const clap_plugin_descriptor_t* d = f->get_plugin_descriptor (f, 0);
        for (uint32_t i = 0; i < f->get_plugin_count (f); ++i)
            if (! wantId.empty() && wantId == f->get_plugin_descriptor (f, i)->id) d = f->get_plugin_descriptor (f, i);
        id = d->id; name = d->name;
        p = f->create_plugin (f, &gHost, d->id);
        if (! p || ! p->init (p)) { std::printf ("  %s would not start\n", name.c_str()); return false; }
        return true;
    }

    bool loadState (const std::string& state)
    {
        auto* st = (const clap_plugin_state_t*) p->get_extension (p, CLAP_EXT_STATE);
        if (! st) return false;
        Stream s { state, 0 };
        clap_istream_t is { &s, Stream::read };
        return st->load (p, &is);
    }

    bool takesMidi()
    {
        auto* np = (const clap_plugin_note_ports_t*) p->get_extension (p, CLAP_EXT_NOTE_PORTS);
        if (! np || np->count (p, true) == 0) return false;
        clap_note_port_info_t info {};
        return np->get (p, 0, true, &info) && (info.supported_dialects & CLAP_NOTE_DIALECT_MIDI);
    }

    bool start (double sr, uint32_t block)
    {
        // a buffer for every audio port, in and out, each its own channels
        auto* ap = (const clap_plugin_audio_ports_t*) p->get_extension (p, CLAP_EXT_AUDIO_PORTS);
        for (int dir = 0; dir < 2; ++dir)
        {
            const bool isInput = dir == 0;
            auto& bufs = isInput ? inBufs : outBufs;
            auto& ptrs = isInput ? inPtrs : outPtrs;
            auto& list = isInput ? ins : outs;
            const uint32_t n = ap ? ap->count (p, isInput) : 0;
            for (uint32_t i = 0; i < n; ++i)
            {
                clap_audio_port_info_t info {};
                ap->get (p, i, isInput, &info);
                for (uint32_t c = 0; c < info.channel_count; ++c) { bufs.emplace_back (block, 0.0f); }
                ptrs.emplace_back();
            }
            size_t b = 0;
            for (uint32_t i = 0; i < n; ++i)
            {
                clap_audio_port_info_t info {};
                ap->get (p, i, isInput, &info);
                for (uint32_t c = 0; c < info.channel_count; ++c) ptrs[i].push_back (bufs[b++].data());
                clap_audio_buffer_t ab {};
                ab.data32 = ptrs[i].data(); ab.channel_count = info.channel_count;
                list.push_back (ab);
            }
        }
        return p->activate (p, sr, 1, block) && p->start_processing (p);
    }

    // One block: the transport, the events given (frames from the block's start), what comes out into `out`.
    bool process (long frame, uint32_t n, double bpm, double quarters, const std::vector<Event>& events, std::vector<Event>& out)
    {
        clap_event_transport_t tr {};
        tr.header = { sizeof (tr), 0, CLAP_CORE_EVENT_SPACE_ID, CLAP_EVENT_TRANSPORT, 0 };
        tr.flags = CLAP_TRANSPORT_HAS_TEMPO | CLAP_TRANSPORT_HAS_BEATS_TIMELINE | CLAP_TRANSPORT_HAS_TIME_SIGNATURE | CLAP_TRANSPORT_IS_PLAYING;
        tr.tempo = bpm; tr.tsig_num = 4; tr.tsig_denom = 4;
        tr.song_pos_beats = (clap_beattime) std::llround (quarters * (double) CLAP_BEATTIME_FACTOR);
        tr.bar_start = (clap_beattime) std::llround (std::floor (quarters / 4.0) * 4.0 * (double) CLAP_BEATTIME_FACTOR);
        tr.bar_number = (int32_t) (quarters / 4.0);
        std::vector<clap_event_midi_t> shorts;
        std::vector<clap_event_midi_sysex_t> longs;
        shorts.reserve (events.size()); longs.reserve (events.size());
        Input in;
        in.list.push_back (&tr.header);
        for (const auto& e : events)
        {
            const uint32_t t = (uint32_t) std::max (0L, e.frame - frame);
            if (! e.bytes.empty() && e.bytes[0] == 0xf0)
            {
                clap_event_midi_sysex_t x {};
                x.header = { sizeof (x), t, CLAP_CORE_EVENT_SPACE_ID, CLAP_EVENT_MIDI_SYSEX, 0 };
                x.buffer = e.bytes.data(); x.size = (uint32_t) e.bytes.size();
                longs.push_back (x); in.list.push_back (&longs.back().header);
            }
            else if (e.bytes.size() <= 3)
            {
                clap_event_midi_t m {};
                m.header = { sizeof (m), t, CLAP_CORE_EVENT_SPACE_ID, CLAP_EVENT_MIDI, 0 };
                for (size_t i = 0; i < e.bytes.size(); ++i) m.data[i] = e.bytes[i];
                shorts.push_back (m); in.list.push_back (&shorts.back().header);
            }
        }
        std::stable_sort (in.list.begin(), in.list.end(), [] (auto* a, auto* b) { return a->time < b->time; });
        clap_input_events_t inList { &in, Input::size, Input::get };
        Output oe; oe.blockStart = frame; oe.sink = &out;
        clap_output_events_t outList { &oe, Output::push };
        clap_process_t pr {};
        pr.steady_time = frame; pr.frames_count = n; pr.transport = &tr;
        pr.audio_inputs = ins.data(); pr.audio_inputs_count = (uint32_t) ins.size();
        pr.audio_outputs = outs.data(); pr.audio_outputs_count = (uint32_t) outs.size();
        pr.in_events = &inList; pr.out_events = &outList;
        return p->process (p, &pr) != CLAP_PROCESS_ERROR;
    }

    void close()
    {
        if (p) { p->stop_processing (p); p->deactivate (p); p->destroy (p); }
        if (entry) entry->deinit();
        // (not dlclose: some plug-ins leave threads behind for a moment)
    }
};
} // namespace

int main (int argc, char** argv)
{
    std::setvbuf (stdout, nullptr, _IONBF, 0);
    if (argc < 2) { std::printf ("usage: %s <sender.clap> [--state file] [--seconds 16] [--bpm 110] [--receiver receiver.clap] [--chord-notes on]\n", argv[0]); return 2; }
    std::string sender = argv[1], stateFile, receiver;
    double seconds = 16, bpm = 110;
    bool chordNotes = false;
    for (int i = 2; i + 1 < argc; i += 2)
    {
        const std::string k = argv[i], v = argv[i + 1];
        if (k == "--state") stateFile = v;
        else if (k == "--seconds") seconds = std::atof (v.c_str());
        else if (k == "--bpm") bpm = std::atof (v.c_str());
        else if (k == "--receiver") receiver = v;
        else if (k == "--chord-notes") chordNotes = v == "on" || v == "1" || v == "true";
    }
    // the suite library folder the sender writes to, for this run only
    const auto lib = std::filesystem::temp_directory_path() / ("clap-chords-check-" + std::to_string ((long) std::time (nullptr)));
    std::filesystem::remove_all (lib);
    std::filesystem::create_directories (lib);
    struct Tidy { std::filesystem::path p; ~Tidy() { std::error_code e; std::filesystem::remove_all (p, e); } } tidy { lib };
#if defined(_WIN32)
    _putenv_s ("ENKERLI_LIBRARY_DIR", lib.string().c_str());
#else
    setenv ("ENKERLI_LIBRARY_DIR", lib.string().c_str(), 1);
#endif
    enkerli::suitelib::setLibraryDir (lib);
    constexpr double sr = 48000;
    constexpr uint32_t block = 256;

    // 1. the sender, playing
    std::string stateId, state;
    if (! stateFile.empty()) state = stateFrom (stateFile, stateId);
    if (chordNotes && ! state.empty())
    {
        // GloriArp's session keeps its settings as JSON inside the DPF state (keys and values split by 0xff)
        const std::string off = "\"chordNotes\":false", on = "\"chordNotes\":true";
        if (const auto at = state.find (off); at != std::string::npos) state.replace (at, off.size(), on);
        else if (const auto at2 = state.find ("\"settings\":{"); at2 != std::string::npos) state.insert (at2 + 12, on + ",");
        else std::printf ("  (--chord-notes: no settings found in the saved state to turn it on in)\n");
    }
    Plugin s;
    std::printf ("Sender: %s\n", sender.c_str());
    if (! s.open (sender, stateId)) return 2;
    std::printf ("  %s (%s)\n", s.name.c_str(), s.id.c_str());
    if (! state.empty())
        std::printf ("  saved state (%zu bytes%s): %s\n", state.size(), stateId.empty() ? "" : (", from a preset for " + stateId).c_str(),
                     s.loadState (state) ? "loaded" : "NOT loaded");
    if (! s.start (sr, block)) { std::printf ("  would not start processing\n"); return 2; }
    std::vector<Event> sent;
    const long total = (long) (seconds * sr);
    bool ok = true;
    // the folder, read as it plays: each change of the chord now (the sender's worker writes it in real time, so the
    // run pauses a little every quarter second of music to let it)
    std::vector<std::string> folderChords;
    int64_t lastAt = 0;
    bool folderFile = false;
    const auto readFolder = [&] {
        for (const auto& c : enkerli::suitechords::recent (60.0))
        {
            folderFile = true;
            if (c.playing && c.at != lastAt) { lastAt = c.at; if (folderChords.empty() || folderChords.back() != c.symbol) folderChords.push_back (c.symbol); }
            break;
        }
    };
    long nextLook = 0;
    for (long f = 0; f < total && ok; f += block)
    {
        const uint32_t n = (uint32_t) std::min<long> (block, total - f);
        ok = s.process (f, n, bpm, (double) f / sr * bpm / 60.0, {}, sent);
        if (f >= nextLook)
        {
            nextLook = f + (long) (0.25 * sr);
            std::this_thread::sleep_for (std::chrono::milliseconds (60));
            readFolder();
        }
    }
    std::this_thread::sleep_for (std::chrono::milliseconds (200));
    readFolder();
    s.close();
    bool folderLeft = false;
    std::error_code ec;
    if (std::filesystem::is_directory (lib / "chords", ec))
        for (const auto& e : std::filesystem::directory_iterator (lib / "chords", ec)) folderLeft = folderLeft || e.path().extension() == ".json";
    int notes = 0, frames = 0, notes16 = 0;
    for (const auto& e : sent) if (e.bytes.size() == 3 && (e.bytes[0] & 0xf0) == 0x90 && e.bytes[2] > 0) { ++notes; if ((e.bytes[0] & 0x0f) == 15) ++notes16; }
    // channel 16: the notes held there at each note-on, named (three or more)
    std::vector<std::string> chords16;
    {
        bool held[128] {};
        for (size_t i = 0; i < sent.size();)
        {
            const long at = sent[i].frame;
            bool started = false;
            for (; i < sent.size() && sent[i].frame - at <= 64; ++i)
            {
                const auto& b = sent[i].bytes;
                if (b.size() != 3 || (b[0] & 0x0f) != 15) continue;
                if ((b[0] & 0xf0) == 0x90 && b[2] > 0) { held[b[1] & 127] = true; started = true; }
                else if ((b[0] & 0xf0) == 0x80 || (b[0] & 0xf0) == 0x90) held[b[1] & 127] = false;
            }
            if (! started) continue;
            int pcs = 0, count = 0, bass = -1;
            for (int k = 0; k < 128; ++k) if (held[k]) { pcs |= 1 << (k % 12); ++count; if (bass < 0) bass = k % 12; }
            if (count < 3) continue;
            const auto name = enkerli::suitechords::nameOf (pcs, bass);
            if (chords16.empty() || chords16.back() != name) chords16.push_back (name);
        }
    }
    const auto msgs = suiteMessages (sent, frames);
    std::vector<std::string> chords;
    int chordMsgs = 0, otherMsgs = 0;
    for (const auto& m : msgs)
    {
        if (field (m, "type") == "chord") { ++chordMsgs; const auto sym = field (m, "symbol"); if (chords.empty() || chords.back() != sym) chords.push_back (sym); }
        else ++otherMsgs;
    }
    std::printf ("  played %.0f s at %.0f bpm, transport running: %d notes, %d suite SysEx frames, %d chord messages, %d other suite messages%s\n",
                 seconds, bpm, notes, frames, chordMsgs, otherMsgs, ok ? "" : " (it reported an error)");
    if (! chords.empty())
    {
        std::printf ("  chords:");
        for (size_t i = 0; i < chords.size() && i < 16; ++i) std::printf (" %s", chords[i].c_str());
        std::printf ("\n");
    }

    const auto list = [] (const std::vector<std::string>& v) { std::string o; for (size_t i = 0; i < v.size() && i < 16; ++i) o += " " + v[i]; return o; };
    std::printf ("  channel 16: %d notes%s%s\n", notes16, chords16.empty() ? "" : ", chords:", list (chords16).c_str());
    std::printf ("  the suite folder (%s): %s%s%s\n", (lib / "chords").string().c_str(),
                 folderChords.empty() ? (folderFile ? "a file, but no chord playing" : "nothing written") : "chords:",
                 list (folderChords).c_str(), folderLeft ? " (its file was still there after it closed)" : (folderFile ? " (its file went when it closed)" : ""));

    // the sender's verdict, before the receiver runs (a receiver that fails to start can't hide it)
    std::printf ("Routes around a DAW that drops SysEx:\n");
    std::printf ("  channel 16: %s\n", ! chords16.empty() ? "chords held there; Cushion names them in its takes, Swoop follows them."
                                       : chordNotes ? "no chords held there, even with the setting on (does its take have chords?)."
                                                    : "off (GloriArp's \"Chords as notes on 16\"; try --chord-notes on).");
    std::printf ("  the suite folder: %s\n", ! folderChords.empty() ? "the chord now is left there; Cushion and Swoop read it."
                                             : "nothing there (a build from before this route, or no chords playing).");
    std::printf ("Sender verdict: ");
    if (notes == 0 && frames == 0)
        std::printf ("it sent nothing. Its take didn't play here: check the saved state (a take kept, playing on) "
                     "or give it longer with --seconds.\n");
    else if (frames == 0)
        std::printf ("it plays notes but sends no SysEx from this build. The chords are lost in the sender, before any DAW: "
                     "its CLAP doesn't carry SysEx out, or its take has no chords to send.\n");
    else if (chordMsgs == 0)
        std::printf ("it sends the suite's SysEx but no chord messages (only %d other messages): its take carries no chords.\n", otherMsgs);
    else
        std::printf ("it sends its chords (%d messages). If a DAW shows none arriving after it, the DAW drops SysEx between plug-ins.\n", chordMsgs);

    // 2. the receiver, fed what the sender sent
    bool received = false, midiIn = false;
    (void) received;
    if (! receiver.empty())
    {
        Plugin r;
        std::printf ("Receiver: %s\n", receiver.c_str());
        if (r.open (receiver, {}))
        {
            midiIn = r.takesMidi();
            std::printf ("  %s (%s): its note port %s MIDI\n", r.name.c_str(), r.id.c_str(), midiIn ? "takes" : "does NOT take");
            if (r.start (sr, block))
            {
                std::vector<Event> sink;
                size_t k = 0;
                received = true;
                for (long f = 0; f < total && received; f += block)
                {
                    const uint32_t n = (uint32_t) std::min<long> (block, total - f);
                    std::vector<Event> now;
                    while (k < sent.size() && sent[k].frame < f + (long) n) now.push_back (sent[k++]);
                    received = r.process (f, n, bpm, (double) f / sr * bpm / 60.0, now, sink);
                }
                std::printf ("  fed %zu events (%d SysEx frames): %s\n", sent.size(), frames, received ? "every block processed" : "it reported an error");
            }
            r.close();
        }
        std::printf ("Receiver verdict: %s\n", ! midiIn ? "no MIDI input in this build, so no chords can reach it."
                                              : received ? "it takes MIDI and processed every block of what the sender sent."
                                                         : "it takes MIDI but reported an error while taking the sender's events.");
    }

    return 0;
}
