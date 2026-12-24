// SPDX-License-Identifier: Unlicense
// Plays one line of notes on WindCore (Vane's physical saxophone model) and writes a mono 16-bit WAV.
// The suite's harmonizing tools (tools/harmonize-corpus.mjs) call it once per part and mix the parts.
//
//   play <notes.txt> <out.wav>
//
// notes.txt, one item a line ('#' starts a comment):
//   rate 44100              sample rate (default 44100)
//   control <id> <0..1>     a WindCore control (ids in WindCoreData.h: mouth, bite, reed, bell, ...)
//   breath <0..1> <0..1>    breath for velocity 1 and velocity 127 (default 0.3 0.85)
//   note <start s> <length s> <midi> <velocity>
// Notes are played in order. A note that starts within 10 ms of the last one's end is slurred
// (the next key goes down before the last comes up); otherwise it is tongued.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <string>
#include <vector>

#include "WindCharacter.h"

struct Note { double start, len; int midi, vel; };

static void put16 (std::FILE* f, uint16_t v) { std::fputc (v & 255, f); std::fputc (v >> 8, f); }
static void put32 (std::FILE* f, uint32_t v) { put16 (f, v & 0xffff); put16 (f, v >> 16); }

int main (int argc, char** argv)
{
    if (argc < 3) { std::fprintf (stderr, "usage: play <notes.txt> <out.wav>\n"); return 2; }
    std::FILE* in = std::fopen (argv[1], "r");
    if (in == nullptr) { std::fprintf (stderr, "play: can't read %s\n", argv[1]); return 1; }
    static windcore::Character character;
    float pos[windcore::Character::kNum];
    for (int i = 0; i < windcore::Character::kNum; ++i) pos[i] = character.get (i);
    double rate = 44100;
    float softBreath = 0.3f, loudBreath = 0.85f;
    std::vector<Note> notes;
    char line[512];
    while (std::fgets (line, sizeof line, in) != nullptr)
    {
        char word[64] = {}, id[64] = {};
        double a = 0, b = 0; int m = 0, v = 0; float x = 0;
        if (line[0] == '#' || std::sscanf (line, "%63s", word) != 1) continue;
        if (std::strcmp (word, "rate") == 0 && std::sscanf (line, "%*s %lf", &a) == 1) rate = a;
        else if (std::strcmp (word, "control") == 0 && std::sscanf (line, "%*s %63s %f", id, &x) == 2)
        {
            const int i = windcore::Character::find (id);
            if (i < 0) { std::fprintf (stderr, "play: no control %s\n", id); return 1; }
            pos[i] = x;
        }
        else if (std::strcmp (word, "breath") == 0) std::sscanf (line, "%*s %f %f", &softBreath, &loudBreath);
        else if (std::strcmp (word, "note") == 0 && std::sscanf (line, "%*s %lf %lf %d %d", &a, &b, &m, &v) == 4 && b > 0)
            notes.push_back ({ a, b, m, v });
    }
    std::fclose (in);
    character.set (pos);
    static windcore::Engine engine;
    engine.p = character.params;
    engine.shared = &character.tables;
    engine.prepare ((float) rate);

    const double end = notes.empty() ? 0.5 : notes.back().start + notes.back().len + 0.6;
    std::vector<float> out ((size_t) (end * rate) + 1, 0.0f);
    size_t next = 0;
    int sounding = -1;
    double soundingEnd = 0, soundingStart = 0;
    float base = 0;
    for (size_t s = 0; s < out.size(); ++s)
    {
        const double t = (double) s / rate;
        if (sounding >= 0 && t >= soundingEnd)
        {
            const bool slur = next < notes.size() && notes[next].start - soundingEnd < 0.010;
            if (! slur) { engine.noteOff (sounding); sounding = -1; }
        }
        if (next < notes.size() && t >= notes[next].start)
        {
            const Note& n = notes[next++];
            const int last = sounding;
            base = softBreath + (loudBreath - softBreath) * (float) (std::clamp (n.vel, 1, 127) - 1) / 126.0f;
            engine.noteOn (n.midi);
            if (last >= 0) engine.noteOff (last);
            sounding = n.midi; soundingStart = n.start; soundingEnd = n.start + n.len;
        }
        // a little shape inside each note: settle after the attack, ease off toward the end
        if (sounding >= 0)
        {
            const double into = t - soundingStart, left = soundingEnd - t, len = soundingEnd - soundingStart;
            float shape = 1.0f;
            if (len > 0.25) shape -= 0.12f * (float) std::min (1.0, into / 0.25);
            if (left < 0.08) shape -= 0.15f * (float) (1.0 - left / 0.08);
            engine.setBreath (base * shape);
        }
        out[s] = engine.tickHost();
    }
    float peak = 1e-6f;
    for (float v : out) peak = std::max (peak, std::abs (v));
    std::FILE* f = std::fopen (argv[2], "wb");
    if (f == nullptr) { std::fprintf (stderr, "play: can't write %s\n", argv[2]); return 1; }
    const uint32_t bytes = (uint32_t) out.size() * 2;
    std::fwrite ("RIFF", 1, 4, f); put32 (f, 36 + bytes); std::fwrite ("WAVEfmt ", 1, 8, f);
    put32 (f, 16); put16 (f, 1); put16 (f, 1); put32 (f, (uint32_t) rate); put32 (f, (uint32_t) rate * 2); put16 (f, 2); put16 (f, 16);
    std::fwrite ("data", 1, 4, f); put32 (f, bytes);
    // written at its own level: the mixer scales parts against each other, so keep WindCore's loudness, only guard clipping
    const float g = peak > 0.98f ? 0.98f / peak : 1.0f;
    for (float v : out) put16 (f, (uint16_t) (int16_t) std::lrint (std::clamp (v * g, -1.0f, 1.0f) * 32767.0f));
    std::fclose (f);
    std::fprintf (stdout, "%zu notes, %.2f s, peak %.3f\n", notes.size(), end, peak);
    return 0;
}
