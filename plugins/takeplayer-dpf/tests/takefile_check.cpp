// SPDX-License-Identifier: CC0-1.0
// core/TakeFile.hpp from the command line, for tests/takefile.test.mjs: one request a line on stdin, one JSON
// answer a line on stdout.
//   midi <path>        the file parsed (notes, breath, expression, markers, parts, tempo map, ...) or { error }
//   take <folder>      the take folder read (its MIDI, sounds, add-on MIDI, title, curation)
//   curation <path>    the curation.json read, written back (curationText)
//   wav <path>         the WAV's header
#include "../core/TakeFile.hpp"

#include <dirent.h>
#include <sys/stat.h>

#include <cstdio>
#include <fstream>
#include <iostream>
#include <sstream>

using namespace takefile;

static std::string num(double d)
{
    char b[40];
    std::snprintf(b, sizeof b, "%.17g", d);
    return b;
}
static std::string str(const std::string& s) { return Json::string(s).dump(); }
static bool slurp(const std::string& path, std::string& out)
{
    std::ifstream f(path, std::ios::binary);
    if (!f) return false;
    std::ostringstream ss;
    ss << f.rdbuf();
    out = ss.str();
    return true;
}
static void list(const std::string& dir, const std::string& prefix, std::vector<std::string>& out)
{
    DIR* d = opendir(dir.c_str());
    if (!d) return;
    while (dirent* e = readdir(d))
    {
        const std::string n = e->d_name;
        if (n == "." || n == "..") continue;
        struct stat st;
        if (stat((dir + "/" + n).c_str(), &st) != 0) continue;
        if (S_ISDIR(st.st_mode)) { if (prefix.empty() && (n == "lanes" || n == "state")) list(dir + "/" + n, n + "/", out); }
        else out.push_back(prefix + n);
    }
    closedir(d);
    std::sort(out.begin(), out.end());
}

int main()
{
    std::string line;
    while (std::getline(std::cin, line))
    {
        const size_t sp = line.find(' ');
        const std::string cmd = line.substr(0, sp), arg = sp == std::string::npos ? "" : line.substr(sp + 1);
        std::string o;
        if (cmd == "midi")
        {
            std::string bytes, error;
            Midi m;
            if (!slurp(arg, bytes)) o = "{\"error\":\"unreadable\"}";
            else if (!parseMidi(reinterpret_cast<const uint8_t*>(bytes.data()), bytes.size(), m, &error)) o = "{\"error\":" + str(error) + "}";
            else
            {
                o = "{\"notes\":[";
                for (size_t i = 0; i < m.notes.size(); ++i)
                {
                    const Note& n = m.notes[i];
                    o += (i ? "," : "") + std::string("[") + num(n.t) + "," + num(n.end) + "," + std::to_string(n.n) + "," + std::to_string(n.vel) + "," + std::to_string(n.ch) + "," + std::to_string(n.part) + "]";
                }
                auto controls = [&](const char* key, const std::vector<Control>& v) {
                    o += std::string("],\"") + key + "\":[";
                    for (size_t i = 0; i < v.size(); ++i) o += (i ? "," : "") + std::string("[") + num(v[i].t) + "," + std::to_string(v[i].v) + "," + std::to_string(v[i].part) + "]";
                };
                controls("cc", m.breath);
                controls("expr", m.expr);
                o += "],\"markers\":[";
                for (size_t i = 0; i < m.markers.size(); ++i) o += (i ? "," : "") + std::string("[") + num(m.markers[i].t) + "," + str(m.markers[i].text) + "]";
                o += "],\"parts\":[";
                for (size_t i = 0; i < m.parts.size(); ++i) o += (i ? "," : "") + str(m.parts[i]);
                o += "],\"tempoMap\":[";
                for (size_t i = 0; i < m.tempoMap.size(); ++i) o += (i ? "," : "") + std::string("[") + num(m.tempoMap[i].sec) + "," + num(m.tempoMap[i].beat) + "," + num(m.tempoMap[i].bpm) + "]";
                o += "],\"names\":[";
                for (size_t i = 0; i < m.trackNames.size(); ++i) o += (i ? "," : "") + str(m.trackNames[i]);
                o += "],\"duration\":" + num(m.duration) + ",\"last\":" + num(m.last) + ",\"bpm\":" + num(m.bpm) + ",\"meter\":[" +
                     std::to_string(m.meterNumerator) + "," + std::to_string(m.meterDenominator) + "],\"events\":" + std::to_string(m.events.size()) + "}";
            }
        }
        else if (cmd == "take")
        {
            std::vector<std::string> names;
            list(arg, "", names);
            const size_t slash = arg.find_last_of('/');
            const std::string folder = slash == std::string::npos ? arg : arg.substr(slash + 1);
            Take t;
            const bool ok = readTake(folder, names, [&](const std::string& n, std::string& out) { return slurp(arg + "/" + n, out); }, t);
            o = "{\"ok\":" + std::string(ok ? "true" : "false") + ",\"kind\":" + str(t.kind) + ",\"title\":" + str(t.title) + ",\"midi\":" + (t.midi.empty() ? "null" : str(t.midi)) + ",\"sounds\":[";
            for (size_t i = 0; i < t.sounds.size(); ++i)
                o += (i ? "," : "") + std::string("{\"name\":") + str(t.sounds[i].name) + ",\"file\":" + str(t.sounds[i].file) + ",\"role\":" + str(t.sounds[i].role) + ",\"start\":" + num(t.sounds[i].start) + ",\"piece\":" + str(t.sounds[i].piece) + "}";
            o += "],\"extraMidi\":[";
            for (size_t i = 0; i < t.extraMidi.size(); ++i) o += (i ? "," : "") + std::string("[") + str(t.extraMidi[i].name) + "," + str(t.extraMidi[i].file) + "]";
            o += "],\"rating\":" + std::to_string(t.curation.rating) + "}";
        }
        else if (cmd == "curation")
        {
            std::string text;
            Curation c;
            o = slurp(arg, text) && readCuration(text, c) ? str(curationText(c)) : "null";
        }
        else if (cmd == "wav")
        {
            std::string bytes;
            WavInfo w;
            const bool ok = slurp(arg, bytes) && readWavHeader(reinterpret_cast<const uint8_t*>(bytes.data()), std::min<size_t>(bytes.size(), 4096), bytes.size(), w);
            o = ok ? "{\"channels\":" + std::to_string(w.channels) + ",\"rate\":" + std::to_string(w.rate) + ",\"bits\":" + std::to_string(w.bits) +
                         ",\"float\":" + (w.isFloat ? "true" : "false") + ",\"offset\":" + std::to_string(w.dataOffset) + ",\"frames\":" + std::to_string(w.frames()) + "}"
                   : "null";
        }
        std::printf("%s\n", o.c_str());
        std::fflush(stdout);
    }
    return 0;
}
