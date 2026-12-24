// SPDX-License-Identifier: Unlicense
// Vane for the Cardenza, its hardware-free part on a computer: the sounds, the player, the breath, the control grid,
// and every sound rendered through the Cardenza's WindCore and Vane's room.
//   c++ -std=c++17 -O2 -I main -I components/windcore tests/host_test.cpp -o vane_test && ./vane_test
#include <algorithm>
#include <cmath>
#include <cstring>
#include <cstdio>
#include <vector>

#include "Room.h"
#include "Vane.hpp"
#include "WindCore.h"

namespace {

int g_checks = 0, g_failures = 0;

void Check(bool ok, const char* what)
{
    ++g_checks;
    if (!ok)
    {
        ++g_failures;
        std::printf("FAIL: %s\n", what);
    }
}

/** An engine that remembers what the player asked of it. */
struct FakeEngine
{
    float pitch = -1, bend = 0;
    bool gate = false;
    int gates = 0;   // times the gate opened (a tongued start)
    void setPitch(float note, float b) { pitch = note; bend = b; }
    void setGate(bool on)
    {
        if (on && !gate) ++gates;
        gate = on;
    }
    void setBend(float b) { bend = b; }
};

void TestPresets()
{
    for (int p = 0; p < vane::kPresetCount; ++p)
    {
        const vane::Preset& preset = vane::kPresets[p];
        for (const vane::Preset::Set* s = preset.sets; s->id != nullptr; ++s)
        {
            Check(windcore::Character::find(s->id) >= 0, "every preset setting names a WindCore control");
            Check(s->value >= 0 && s->value <= 1, "every preset setting is a position (0..1)");
        }
        if (preset.breathTo != nullptr) Check(windcore::Character::find(preset.breathTo) >= 0, "breath routes to a control");
        Check(preset.roomMix >= 0 && preset.roomMix <= 1, "room mix 0..1");
        float positions[vane::kControls];
        vane::PresetPositions(p, positions);
        for (float v : positions) Check(v >= 0 && v <= 1, "positions 0..1");
    }
    // the default sound is WindCore's own defaults
    float positions[vane::kControls];
    vane::PresetPositions(0, positions);
    for (int i = 0; i < vane::kControls; ++i)
        Check(std::fabs(positions[i] - windcore::Character::defaultPosition(i)) < 1e-6f, "WindCore is the defaults");
    // Attack's air as in Vane's preset
    vane::PresetPositions(1, positions);
    Check(std::fabs(positions[windcore::Character::find("air")] - 0.2576f) < 1e-6f, "Attack's air");
}

void TestPlayer()
{
    FakeEngine e;
    vane::Player<FakeEngine> player(e);
    player.Press(60);
    Check(e.gate && e.pitch == 60 && e.gates == 1, "a first note opens the gate on its pitch");
    player.Press(64);
    Check(e.gate && e.pitch == 64 && e.gates == 1, "a second note slurs (no new gate)");
    player.Press(67);
    player.Release(64);
    Check(e.pitch == 67 && e.gate, "letting go of a note under the top one changes nothing");
    player.Release(67);
    Check(e.pitch == 60 && e.gate, "letting go of the top note slurs back to the one held");
    player.Release(60);
    Check(!e.gate && player.Sounding() == -1, "the last note let go closes the gate");
    player.Press(62);
    Check(e.gates == 2, "a note after silence is tongued");
    player.Press(62);
    Check(player.Held() == 1, "the same note twice is held once");
    player.Bend(2);
    Check(e.bend == 2, "bend reaches the engine");
    player.Press(65);
    Check(e.bend == 2, "a new note keeps the bend");
    player.AllOff();
    Check(!e.gate && player.Held() == 0, "all off");
    for (int n = 0; n < 40; ++n) player.Press(40 + n);
    Check(player.Held() == vane::Player<FakeEngine>::kStack && e.pitch == 79, "a full stack drops the oldest note");
    for (int n = 0; n < 40; ++n) player.Release(40 + n);
    Check(!e.gate && player.Held() == 0, "and still lets go of everything");
}

void TestBreath()
{
    vane::Breath b;
    b.SetLevel(0);
    Check(std::fabs(b.Tick(0, 0.003f) - vane::kLevels[0]) < 1e-6f, "the keys' level");
    b.Swell(true);
    float v = 0;
    for (int i = 0; i < 400; ++i) v = b.Tick(i * 3, 0.003f);
    Check(std::fabs(v - 1) < 1e-4f, "a held swell reaches full breath");
    b.Swell(false);
    for (int i = 0; i < 400; ++i) v = b.Tick(1200 + i * 3, 0.003f);
    Check(std::fabs(v - vane::kLevels[0]) < 1e-4f, "and goes back");
    b.Controller(0.4f, 5000);
    Check(b.FromController(5000) && std::fabs(b.Tick(5001, 0.003f) - 0.4f) < 1e-6f, "a breath controller takes over");
    Check(b.FromController(6999), "and keeps it while it talks");
    Check(!b.FromController(7001) && std::fabs(b.Tick(7001, 0.003f) - vane::kLevels[0]) < 1e-6f,
          "two silent seconds give it back to the keys");
    b.SetLevel(9);
    Check(b.LevelIndex() == 3, "levels clamp");
}

void TestLimiter()
{
    vane::Limiter limiter;
    limiter.Prepare(44100);
    std::vector<float> l(4410), r(4410);
    for (int i = 0; i < 4410; ++i) l[i] = r[i] = 0.5f * std::sin(i * 0.05f);
    Check(limiter.Process(l.data(), r.data(), 4410) == 1.0f && std::fabs(l[100] - 0.5f * std::sin(5.0f)) < 1e-6f,
          "quiet signals pass untouched");
    float peak = 0;
    for (int i = 0; i < 4410; ++i) l[i] = r[i] = 2.0f * std::sin(i * 0.05f);
    limiter.Process(l.data(), r.data(), 4410);
    for (float v : l) peak = std::max(peak, std::fabs(v));
    Check(peak <= vane::Limiter::kCeiling + 1e-6f, "loud signals held under the ceiling");
}

void TestGrid()
{
    bool seen[vane::kControls] = {};
    for (int y = 1; y <= 3; ++y)
        for (int x = 1; x <= 13; ++x)
        {
            const int c = vane::ControlAt(x, y);
            if (c < 0) continue;
            Check(!seen[c], "one key per control");
            seen[c] = true;
            Check(vane::CellOf(c).x == x && vane::CellOf(c).y == y, "the cell and the key agree");
        }
    for (bool s : seen) Check(s, "every control has a key");
    for (int i = 0; i < vane::kControls; ++i)
    {
        Check(std::strlen(vane::kShort[i]) == 2, "two-letter tags");
        for (int k = 0; k < i; ++k) Check(std::strcmp(vane::kShort[i], vane::kShort[k]) != 0, "tags differ");
    }
    char name[16];
    Check(std::strcmp(vane::NoteName(48, name, sizeof name), "C3") == 0, "C3");
    Check(std::strcmp(vane::NoteName(70, name, sizeof name), "Bb4") == 0, "Bb4");
    Check(vane::IsAccidental(61) && !vane::IsAccidental(62), "accidentals");
}

/** Every sound through the Cardenza's WindCore and the room: finite, audible, inside full scale. */
void TestRender()
{
    const float rate = 44100;
    for (int p = 0; p < vane::kPresetCount; ++p)
    {
        static windcore::Character character;
        static windcore::Engine engine;
        static Room room;
        vane::Limiter limiter;
        limiter.Prepare(rate);
        float positions[vane::kControls];
        vane::PresetPositions(p, positions);
        character.set(positions);
        engine.p = character.params;
        engine.shared = &character.tables;
        engine.prepare(rate);
        room.prepare(rate);
        room.setParams(vane::kPresets[p].roomMix, vane::kPresets[p].roomSize, vane::kPresets[p].roomTone);
        vane::Player<windcore::Engine> player(engine);
        const int route = vane::kPresets[p].breathTo ? windcore::Character::find(vane::kPresets[p].breathTo) : -1;
        float peak = 0, energy = 0;
        bool finite = true;
        std::vector<float> l(128), r(128);
        const int melody[] = {48, 55, 60, 64, 67, 72, 60};
        for (int step = 0; step < 7; ++step)
        {
            player.Press(melody[step]);
            if (step > 0) player.Release(melody[step - 1]);
            for (int block = 0; block < 120; ++block)
            {
                const float breath = 0.3f + 0.6f * block / 120.0f;
                engine.setBreath(breath);
                if (route >= 0 && block % 2 == 0)
                {
                    float moved[vane::kControls];
                    std::memcpy(moved, positions, sizeof moved);
                    moved[route] = std::min(1.0f, positions[route] + vane::kPresets[p].breathAmount * breath);
                    if (character.set(moved)) engine.p = character.params;
                }
                for (int i = 0; i < 128; ++i) l[i] = r[i] = engine.tickHost() * 0.6f;
                room.process(l.data(), r.data(), 128);
                limiter.Process(l.data(), r.data(), 128);
                for (int i = 0; i < 128; ++i)
                {
                    finite = finite && std::isfinite(l[i]) && std::isfinite(r[i]);
                    peak = std::max(peak, std::max(std::fabs(l[i]), std::fabs(r[i])));
                    energy += l[i] * l[i];
                }
            }
        }
        player.AllOff();
        char what[96];
        std::snprintf(what, sizeof what, "%s: finite", vane::kPresets[p].name);
        Check(finite, what);
        std::snprintf(what, sizeof what, "%s: audible (peak %.3f)", vane::kPresets[p].name, peak);
        Check(peak > 0.05f, what);
        std::snprintf(what, sizeof what, "%s: inside full scale (peak %.3f)", vane::kPresets[p].name, peak);
        Check(peak <= vane::Limiter::kCeiling + 1e-6f, what);
        std::printf("%-14s peak %.3f, rms %.3f\n", vane::kPresets[p].name, peak, std::sqrt(energy / (7 * 120 * 128)));
    }
}

}  // namespace

int main()
{
    TestPresets();
    TestPlayer();
    TestBreath();
    TestLimiter();
    TestGrid();
    TestRender();
    std::printf("%d checks, %d failures: %s\n", g_checks, g_failures, g_failures ? "FAIL" : "PASS");
    return g_failures ? 1 : 0;
}
