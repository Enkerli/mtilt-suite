// SPDX-License-Identifier: GPL-3.0-only
// Consort's playflow on a desktop: chords and a line played into the history, the last phrase taken, arranged for
// each section, looped. c++ -std=c++17 -I ../main -I ../components/mvane-core host_test.cpp ../components/mvane-core/*.c
#include <cstdio>
#include <cstdlib>
#include <vector>
#include "Consort.hpp"

namespace {
struct Msg { uint32_t ms; uint8_t st, d1, d2; };
std::vector<Msg> g_out;
uint32_t g_now = 0;
void Out(void*, uint8_t st, uint8_t d1, uint8_t d2) { g_out.push_back({g_now, st, d1, d2}); }
int g_fail = 0;
void Check(bool ok, const char* what) { std::printf("%s %s\n", ok ? "ok  " : "FAIL", what); g_fail += !ok; }
}

int main()
{
    using namespace consort;
    static Memory memory;
    static Engine e;
    e.Begin(&memory, Out, nullptr);

    // The keys' notes: the home row's first key is the tonic C4; chords sit under it.
    Check(MelodyNote(0, 0, 0, false) == 60 && MelodyNote(0, 0, 7, false) == 72 && MelodyNote(0, 0, 2, true) == 65, "melody degrees in C major");
    Check(MelodyNote(1, 9, 2, false) == 72, "A minor's third is C5");
    chord_voicing prev{};
    const int degrees[4] = {0, 5, 3, 4};   // I vi IV V
    Chord chords[4];
    for (int i = 0; i < 4; ++i)
    {
        chords[i] = BuildChord(0, 0, degrees[i], i == 3, &prev);
        std::printf("     %-6s", chords[i].name);
        for (int k = 0; k < chords[i].n; ++k) std::printf(" %d", chords[i].notes[k]);
        std::printf("\n");
        Check(chords[i].n >= 4 && chords[i].notes[chords[i].n - 1] < 60, "chord under the melody");
    }

    // Some noodling, then a silence, then the phrase: two bars a chord at 120 bpm, the line in quarters above.
    uint32_t t = 1000;
    e.Heard(t, 0x90, 50, 90), e.Heard(t + 300, 0x80, 50, 0);
    t = 6000;
    const int line[16] = {64, 67, 72, 71, 69, 72, 76, 72, 65, 69, 72, 69, 67, 71, 74, 72};
    for (int c = 0; c < 4; ++c)
    {
        for (int k = 0; k < chords[c].n; ++k) e.Heard(t, 0x90, chords[c].notes[k], 80);
        for (int q = 0; q < 4; ++q)
        {
            const uint32_t at = t + q * 500 + 30;
            e.Heard(at, 0x90, static_cast<uint8_t>(line[c * 4 + q]), 100);
            e.Heard(at + 450, 0x80, static_cast<uint8_t>(line[c * 4 + q]), 0);
        }
        for (int k = 0; k < chords[c].n; ++k) e.Heard(t + 1990, 0x80, chords[c].notes[k], 0);
        t += 2000;
    }
    const int bars = e.Capture(t + 400);
    std::printf("     take: %d notes, %u ms\n", bars, e.TakeMs());
    Check(bars == 16 + chords[0].n + chords[1].n + chords[2].n + chords[3].n, "the take is the last phrase");

    for (int s = kSoli; s <= kChoir; ++s)
    {
        const int r = e.Arrange(s, 500);
        Check(r == ART_OK, SectionName(s));
        int steps = 0;
        while (e.Step(t)) ++steps;
        const art_take& a = e.Arrangement();
        std::printf("     %s: %d versions, %u line notes, %u chords, %d steps\n", SectionName(s), e.Versions(), a.nline, a.nframes, steps + 1);
        for (int i = 0; i < a.nline; ++i) std::printf(" %u:%d", a.line[i].start, a.line[i].pitch); std::printf("\n");
        Check(e.Arranged() && a.nline == 16 && a.nframes >= 3, "arranged: the whole line, the chords");
        for (int v = 0; v < e.Versions(); ++v)
        {
            std::printf("     v%d %-10s", v + 1, e.Lean(v));
            for (int i = 0; i < 4; ++i)
            {
                std::printf(" |");
                for (int p = 0; p < a.section->n; ++p) std::printf(" %d", a.pitch[v][i][p]);
            }
            std::printf("\n");
        }
    }

    // The loop, arranged: the parts on channels 2-6, tuned by pitch bends there; nothing under the line.
    g_out.clear();
    e.SetVersion(1);
    g_now = 20000;
    e.Play(g_now);
    for (; g_now < 20000 + e.TakeMs() + 100; g_now += 10) e.Poll(g_now);
    int ons[16] = {}, bends = 0;
    for (const Msg& m : g_out)
    {
        if ((m.st & 0xF0) == 0x90 && m.d2) ++ons[m.st & 15];
        if ((m.st & 0xF0) == 0xE0) ++bends;
    }
    std::printf("     one pass: %zu messages, note-ons by channel:", g_out.size());
    for (int c = 0; c < 16; ++c) if (ons[c]) std::printf(" ch%d=%d", c + 1, ons[c]);
    std::printf(", bends %d\n", bends);
    Check(ons[0] == 0 && ons[1] == 16 && ons[2] == 16 && ons[3] == 16 && ons[4] == 16, "the choir's four parts strike every line note");
    Check(bends > 0, "tuned: bends");
    Check(e.Playing(), "it loops");
    g_now += kLoopRestMs + 20;
    e.Poll(g_now);
    Check(e.At(g_now) < 100, "the next pass started");
    e.Stop();
    int held = 0;
    for (const Msg& m : g_out) held += (m.st & 0xF0) == 0x90 && m.d2 ? 1 : (m.st & 0xF0) == 0x80 || ((m.st & 0xF0) == 0x90 && !m.d2) ? -1 : 0;
    Check(held == 0, "stopped: every note let go");

    Check(e.Keep() && e.Picks() == 1, "kept: the taste learned");
    int moved = 0;
    for (int f = 0; f < ARR_NFEAT; ++f) moved += e.TasteAt(f) != 0;
    std::printf("     taste: %d features moved\n", moved);
    Check(moved > 0, "the taste moved");

    // As played again: the take as it was.
    g_out.clear();
    Check(e.Arrange(kAsPlayed, 500) == ART_OK && !e.Arranged(), "as played");
    g_now = 40000;
    e.Play(g_now);
    for (; g_now < 40000 + e.TakeMs() + 100; g_now += 10) e.Poll(g_now);
    int ch1 = 0;
    for (const Msg& m : g_out) ch1 += (m.st & 0xF0) == 0x90 && m.d2 && (m.st & 15) == 0;
    Check(ch1 == bars, "as played: every note, on its channel");
    std::printf(g_fail ? "%d FAILED\n" : "all passed\n", g_fail);
    return g_fail ? 1 : 0;
}
