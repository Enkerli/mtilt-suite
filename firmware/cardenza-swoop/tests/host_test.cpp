// SPDX-License-Identifier: CC0-1.0
// Swoop for the Cardenza on a computer (main/Swoop.hpp, no hardware): a key row strikes, glides, sits between two
// neighbours, bends with tab; the rows bend apart on their own channels; a pad latches and lets go; the layout
// focuses a row and swaps rows (packages/swoop/cpp/swoop_layout.h, the page's rules); the targets are
// the page's (charts.h, from packages/swoop); and the MPE it sends sounds in Menagerie's engines as on the board.
//
//   c++ -std=c++17 -O1 -DMENAGERIE_NO_STUDY=1 -Imain -I../../packages/menagerie/cpp -I../../packages/clair/cpp \
//       -I../../packages/swoop/cpp tests/host_test.cpp -o build-host/host_test && build-host/host_test   (make -C tests)
#include "Swoop.hpp"
#include "MenagerieBorrowed.hpp"

#include <cstdio>
#include <cstring>
#include <vector>

static int gFailures = 0, gChecks = 0;
#define CHECK(cond, ...) do { ++gChecks; if (!(cond)) { ++gFailures; std::printf("  FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

struct Msg { uint8_t d[3]; int n; };
static std::vector<Msg> gSent;
static auto sink = [](const uint8_t* d, int n) { Msg m {}; std::memcpy(m.d, d, n); m.n = n; gSent.push_back(m); };
static float bendOf(const std::vector<Msg>& v, int ch, float root)
{
    for (auto it = v.rbegin(); it != v.rend(); ++it)
        if (it->d[0] == (0xE0 | ch)) return root + (((it->d[2] << 7) | it->d[1]) - 8192) * 48.0f / 8192.0f;
    return root;
}

int main()
{
    namespace mg = menagerie;
    swoop::Player p;
    p.setup(sink);
    CHECK(gSent.size() == 5 * 17, "the zone and sixteen bend ranges (%zu messages)", gSent.size());

    std::puts("the targets are the page's: Dm7's guides, F and C, rising");
    CHECK(std::strcmp(p.padInfo().symbol, "Dm7") == 0, "the first pad");
    CHECK(p.targetAt(0, 0) == 53 && p.targetAt(0, 1) == 60 && p.targetAt(0, 2) == 65, "F3 C4 F4 (%d %d %d)", p.targetAt(0, 0), p.targetAt(0, 1), p.targetAt(0, 2));
    CHECK(std::strcmp(p.ribbon(0).names[0], "F") == 0 && std::strcmp(p.ribbon(0).degrees[0], "b3") == 0, "named F, b3");
    CHECK(p.targetAt(0, 12) == -1, "no target past the row's end");

    std::puts("a key strikes, a second glides, letting go glides back");
    gSent.clear();
    p.keyDown(0, 2, sink);                        // F4 on the guides row, channel 2
    bool struck = false; for (auto& m : gSent) struck = struck || (m.d[0] == 0x91 && m.d[1] == 65 && m.d[2] > 0);
    CHECK(struck, "a note on F4, channel 2");
    p.keyDown(0, 3, sink);                        // C5, the neighbour: between them
    for (int i = 0; i < 100; ++i) p.step(10, sink);
    CHECK(std::fabs(p.pitchOf(0) - 68.5f) < 0.01f, "between F4 and C5 (%g)", p.pitchOf(0));
    CHECK(std::fabs(bendOf(gSent, 1, 65) - 68.5f) < 0.02f, "as bend on channel 2 (%g)", bendOf(gSent, 1, 65));
    p.keyUp(0, 2, sink);
    for (int i = 0; i < 100; ++i) p.step(10, sink);
    CHECK(std::fabs(p.pitchOf(0) - 72) < 0.01f, "the remaining key, C5 (%g)", p.pitchOf(0));
    p.keyDown(0, 1, sink);                        // C4: not a neighbour of C5's column? (col 1 and 3): the latest wins
    for (int i = 0; i < 100; ++i) p.step(10, sink);
    CHECK(std::fabs(p.pitchOf(0) - 60) < 0.01f, "the latest key, C4 (%g)", p.pitchOf(0));

    std::puts("tab bends every sounding row a semitone; rows bend apart (a voice per row)");
    p.allOff(sink);
    p.setLine(false, sink);                       // as 0.1 played: every row its own voice
    p.keyDown(0, 1, sink);                        // C4 again, on its own voice
    p.keyDown(1, 4, sink);                        // penta row
    const float penta = p.pitchOf(1);
    p.bend(true, sink);
    for (int i = 0; i < 100; ++i) p.step(10, sink);
    CHECK(std::fabs(p.pitchOf(0) - 61) < 0.01f && std::fabs(p.pitchOf(1) - (penta + 1)) < 0.01f, "both up a semitone (%g, %g)", p.pitchOf(0), p.pitchOf(1));
    p.bend(false, sink);
    for (int i = 0; i < 100; ++i) p.step(10, sink);
    CHECK(std::fabs(p.pitchOf(0) - 60) < 0.01f, "and back (%g)", p.pitchOf(0));

    std::puts("a pad latches; a held key glides to its column's new target; the same pad again lets go");
    gSent.clear();
    p.choosePad(1, sink);                         // G7
    CHECK(p.padSounding() && std::strcmp(p.padInfo().symbol, "G7") == 0, "G7 sounds");
    int ons = 0; for (auto& m : gSent) if ((m.d[0] & 0xF0) == 0x90) ++ons;
    CHECK(ons == p.padInfo().padCount, "its %d notes (%d)", p.padInfo().padCount, ons);
    for (int i = 0; i < 100; ++i) p.step(10, sink);
    CHECK(std::fabs(p.pitchOf(0) - p.targetAt(0, 1)) < 0.01f, "the held C4 key now plays G7's column 1 (%g, %d)", p.pitchOf(0), p.targetAt(0, 1));
    p.choosePad(1, sink);
    CHECK(! p.padSounding(), "the same pad again lets it go");

    std::puts("the layout: as built, a row focused (the others silent, the hand stays), two rows swapped, the next chord's row");
    {
        swoop::Player l;
        std::vector<Msg> got;
        auto out = [&](const uint8_t* d, int n) { Msg m {}; std::memcpy(m.d, d, n); m.n = n; got.push_back(m); };
        CHECK(l.layoutIsDefault() && l.rowLane(0) == 0 && l.rowLane(1) == 1 && l.rowLane(2) == 2, "guides, penta, tensions");
        l.keyDown(1, 3, out);
        CHECK(l.pitchOf(1) > 0, "the penta row sounds");
        l.focusRow(1, out);
        CHECK(l.pitchOf(1) < 0, "a layout change lets the rows go");
        CHECK(l.rowLane(0) == -1 && l.rowLane(1) == 1 && l.rowLane(2) == -1, "only penta, still on its row (%d %d %d)", l.rowLane(0), l.rowLane(1), l.rowLane(2));
        CHECK(l.targetAt(0, 1) == -1 && l.targetAt(2, 1) == -1 && l.targetAt(1, 1) > 0, "the other rows are silent");
        got.clear();
        l.keyDown(0, 1, out);
        CHECK(got.empty() && l.pitchOf(0) < 0, "a key in a silent row plays nothing");
        l.focusRow(1, out);
        CHECK(l.layoutIsDefault(), "the same again: every row back");
        l.swapRows(0, 2, out);
        CHECK(l.rowLane(0) == 2 && l.rowLane(2) == 0, "guides and tensions trade rows");
        CHECK(l.targetAt(0, 0) == l.padInfo().rows[swoopcharts::kTensions].notes[0], "the top row plays tensions now");
        l.resetLayout(out);
        l.setLayout(uint8_t(3 | 1 << 2 | 2 << 4 | 0 << 6), uint8_t(1 << 0), out);   // order next, penta, tensions, guides; guides hidden
        CHECK(l.rowLane(0) == 3 && l.rowLane(1) == 1 && l.rowLane(2) == 2, "the next chord's ribbon on the top row (%d %d %d)", l.rowLane(0), l.rowLane(1), l.rowLane(2));
        CHECK(l.targetAt(0, 0) == l.padInfo().rows[swoopcharts::kNext].notes[0], "playing the next pad's tones");
        sw_layout_t back = l.layout();
        CHECK(sw_layout_pack_order(&back) == 0x27 && back.hidden == 1, "kept as the settings keep it (%d, %d)", sw_layout_pack_order(&back), back.hidden);
        l.setLayout(0, 15, out);
        CHECK(l.layoutIsDefault(), "nonsense from a card reads as built");
    }

    std::puts("one line, as built: the rows share one voice, the latest leads, the one before takes it back");
    {
        swoop::Player l;
        std::vector<Msg> got;
        auto out = [&](const uint8_t* d, int n) { Msg m {}; std::memcpy(m.d, d, n); m.n = n; got.push_back(m); };
        auto count = [&](int status) { int n = 0; for (auto& m : got) n += (m.d[0] & 0xF0) == status && (status != 0x90 || m.d[2] > 0); return n; };
        CHECK(l.line() && ! l.alongside(), "one line, nothing alongside");
        l.keyDown(0, 2, out);                     // F4 on the guides row
        l.keyDown(1, 4, out);                     // a penta key: the line glides there
        for (int i = 0; i < 100; ++i) l.step(10, out);
        const int penta = l.targetAt(1, 4);
        CHECK(count(0x90) == 1, "one attack (%d)", count(0x90));
        CHECK(l.leader() == 1 && std::fabs(l.linePitch() - penta) < 0.01f, "penta leads (%d, %g)", l.leader(), l.linePitch());
        CHECK(l.pitchOf(0) < 0 && std::fabs(l.pitchOf(1) - penta) < 0.01f, "the guides row is quiet, holding its key");
        CHECK(std::fabs(bendOf(got, swoop::Player::kLineChannel, 65) - penta) < 0.02f, "as bend on the line's channel (%g)", bendOf(got, swoop::Player::kLineChannel, 65));
        l.keyUp(1, 4, out);
        for (int i = 0; i < 100; ++i) l.step(10, out);
        CHECK(count(0x80) == 0 && l.leader() == 0 && std::fabs(l.linePitch() - 65) < 0.01f, "back to F4, no new attack (%g)", l.linePitch());
        l.keyUp(0, 2, out);
        CHECK(count(0x80) == 1 && l.linePitch() < 0, "the last key lets the line go");

        std::puts("the bottom row alongside: its own voice, sounding with the line");
        got.clear();
        l.setAlongside(true, out);
        CHECK(l.inLine(0) && l.inLine(1) && ! l.inLine(2), "the top rows make the line; the bottom row is alongside");
        l.keyDown(0, 2, out);
        l.keyDown(2, 1, out);                     // a tensions key, alongside
        CHECK(count(0x90) == 2, "two attacks: the line and the note alongside (%d)", count(0x90));
        CHECK(l.pitchOf(0) > 0 && l.pitchOf(2) > 0 && l.leader() == 0, "both sound; the line keeps its leader");
        l.keyUp(2, 1, out);
        CHECK(count(0x80) == 1 && l.pitchOf(0) > 0, "letting the note alongside go leaves the line");
        l.setLine(false, out);
        CHECK(l.linePitch() < 0 && ! l.inLine(0), "a voice per row again: everything let go");
    }

    std::puts("esc: everything off");
    p.allOff(sink);
    CHECK(p.pitchOf(0) < 0 && p.pitchOf(1) < 0 && ! p.padSounding(), "silent");

    std::puts("the MPE sounds in Menagerie's engines (subtractive, the Hollow lead), bend and all");
    mg::useBorrowed(); mg::prepare();
    mg::Host h; h.setEngine(mg::engineIndex("subtractive"), 44100, 6);
    {
        const mg::EngineInfo& e = mg::kEngines[mg::engineIndex("subtractive")];
        int lead = 0;
        for (int k = 0; k < e.presetCount; ++k) if (std::strcmp(e.presets[k].name, "Hollow lead") == 0) lead = k;
        CHECK(std::strcmp(e.presets[lead].name, "Hollow lead") == 0, "the Hollow lead is there");
        h.setPreset(lead);
    }
    std::vector<Msg> to;
    auto host = [&](const uint8_t* d, int n) { h.midi(d, n); };
    swoop::Player q;
    q.setup(host);
    q.keyDown(0, 2, host);
    std::vector<float> out(44100 / 2, 0.f);
    for (int b = 0; b < int(out.size()) / 441; ++b) { q.step(10, host); h.render(out.data(), b * 441, (b + 1) * 441); }
    float peak = 0; for (float x : out) peak = std::max(peak, std::fabs(x));
    CHECK(peak > 0.01f, "it sounds (peak %g)", peak);

    std::printf("%d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
