// SPDX-License-Identifier: CC0-1.0
#include "genie.h"

#include <cstdio>
#include <cstring>

#include "ProgGenie.hpp"

namespace genie {
namespace {

proggen::Corpus* g_corpus[2] = {nullptr, nullptr};

proggen::Corpus& CorpusOf(const Settings& s) { return *g_corpus[s.minor ? 1 : 0]; }

/** UTF-8 to the font: ♭ → 1, ♯ → 2, 𝄪 → "x", 𝄫 → two flats; other multi-byte characters → '?'. */
void ForScreen(const char* in, char* out, size_t size)
{
    size_t n = 0;
    auto put = [&](char c) { if (n + 1 < size) out[n++] = c; };
    for (const unsigned char* p = reinterpret_cast<const unsigned char*>(in); *p;)
    {
        if (p[0] == 0xE2 && p[1] == 0x99 && p[2] == 0xAD) { put('\x01'); p += 3; }
        else if (p[0] == 0xE2 && p[1] == 0x99 && p[2] == 0xAF) { put('\x02'); p += 3; }
        else if (p[0] == 0xF0 && p[1] == 0x9D && p[2] == 0x84 && p[3] == 0xAA) { put('x'); p += 4; }
        else if (p[0] == 0xF0 && p[1] == 0x9D && p[2] == 0x84 && p[3] == 0xAB) { put('\x01'); put('\x01'); p += 4; }
        else if (p[0] < 0x80) { put(static_cast<char>(*p)); p += 1; }
        else
        {
            put('?');
            p += 1;
            while ((*p & 0xC0) == 0x80) ++p;
        }
    }
    out[n] = 0;
}

proggen::Shape ShapeOf(const Settings& s) { return static_cast<proggen::Shape>(s.shape); }

proggen::Lead LeadOf(const Settings& s)
{
    return s.lead == kStrict ? proggen::Lead::Strict : s.lead == kLoose ? proggen::Lead::Loose : proggen::Lead::None;
}

proggen::Rhythm RhythmOf(const Settings& s)
{
    static const proggen::Rhythm r[kRhythmCount] = {proggen::Rhythm::Quarter, proggen::Rhythm::Half, proggen::Rhythm::Whole,
                                                    proggen::Rhythm::Double, proggen::Rhythm::Varied};
    return r[s.rhythm % kRhythmCount];
}

uint8_t ClampNote(int n) { return static_cast<uint8_t>(n < 0 ? 0 : n > 127 ? 127 : n); }

}  // namespace

int BarsOf(const Settings& s) { return 4 * (1 + s.bars % kBarsCount); }

double TemperatureOf(const Settings& s)
{
    static const double t[kTemperatureCount] = {0.5, 0.75, 1, 1.3, 2};
    return t[s.temperature % kTemperatureCount];
}

const char* MethodName(int m)
{
    static const char* const n[kMethodCount] = {"MARKOV", "CADENCE", "CIRCLE"};
    return n[m % kMethodCount];
}
const char* VarietyName(int v)
{
    static const char* const n[kVarietyCount] = {"FAITHFUL", "FRESH", "BOLD"};
    return n[v % kVarietyCount];
}
const char* RhythmName(int r)
{
    static const char* const n[kRhythmCount] = {"QUARTER", "HALF", "WHOLE", "2 BARS", "VARIED"};
    return n[r % kRhythmCount];
}
const char* LeadName(int l)
{
    static const char* const n[kLeadCount] = {"STRICT", "LOOSE", "NO LEADING"};
    return n[l % kLeadCount];
}
const char* ShapeName(int s)
{
    static const char* const n[kShapeCount] = {"CLOSE", "OPEN", "DROP 2", "DROP 3", "SPREAD", "ROOTLESS", "SHELL"};
    return n[s % kShapeCount];
}
const char* SmartName(int s)
{
    static const char* const n[kSmartCount] = {"OFF", "ON", "DEEP"};
    return n[s % kSmartCount];
}

const char* TonicName(const Settings& s)
{
    static char out[2][12][6];
    char* o = out[s.minor ? 1 : 0][s.tonic % 12];
    ForScreen(proggen::tables::kTonics[s.minor ? 1 : 0][s.tonic % 12], o, 6);
    return o;
}

void Begin()
{
    static proggen::Corpus major(proggen::Mode::Major), minor(proggen::Mode::Minor);
    g_corpus[0] = &major;
    g_corpus[1] = &minor;
}

void Revoice(const Settings& s, Progression& p)
{
    proggen::Corpus& c = CorpusOf(s);
    std::vector<proggen::Chord> chords;
    chords.reserve(p.count);
    for (int i = 0; i < p.count; ++i) chords.push_back(c.realize(p.slots[i].label, s.tonic % 12));
    const auto voiced = proggen::Corpus::voice(chords, LeadOf(s), ShapeOf(s));
    for (int i = 0; i < p.count; ++i)
    {
        Slot& slot = p.slots[i];
        ForScreen(chords[i].symbol, slot.symbol, sizeof slot.symbol);
        ForScreen(c.name(slot.label), slot.roman, sizeof slot.roman);
        slot.count = 0;
        for (int n : voiced[i])
            if (slot.count < kMaxNotes) slot.notes[slot.count++] = ClampNote(n);
        slot.bass = ClampNote(36 + chords[i].rootPc);
    }
}

void Generate(const Settings& s, Progression& p)
{
    proggen::Corpus& c = CorpusOf(s);
    const auto plan = proggen::rhythmPlan(BarsOf(s), RhythmOf(s), s.seed);
    proggen::GenParams g;
    g.mode = c.mode();
    g.length = proggen::chordSlots(plan);
    if (g.length > kMaxSlots) g.length = kMaxSlots;
    g.seed = s.seed;
    g.method = s.method == kCircle ? proggen::Method::Circle : s.method == kMarkovCadence ? proggen::Method::MarkovCadence : proggen::Method::Markov;
    g.temperature = TemperatureOf(s);
    g.variety = s.variety == kBold ? proggen::Variety::Bold : s.variety == kFresh ? proggen::Variety::Fresh : proggen::Variety::Faithful;
    g.smart = s.smart == 2 ? proggen::kSmartDeep : s.smart == 1 ? proggen::kSmartOn : 0;
    const auto labels = c.generate(g);
    p.count = static_cast<int>(labels.size());
    for (int i = 0; i < p.count; ++i) p.slots[i].label = static_cast<int16_t>(labels[i]);

    p.strikes = 0;
    p.beats = 0;
    p.bars = static_cast<int>(plan.size());
    int next = 0;
    for (int b = 0; b < p.bars; ++b)
    {
        const proggen::Bar& bar = plan[b];
        if (bar.repeat)
        {
            if (next > 0 && p.strikes < kMaxStrikes)
                p.strike[p.strikes++] = {static_cast<uint8_t>(next - 1), static_cast<uint8_t>(b), proggen::kBeatsPerBar, true};
            p.beats += proggen::kBeatsPerBar;
            continue;
        }
        for (int k = 0; k < bar.count && next < p.count && p.strikes < kMaxStrikes; ++k)
        {
            p.strike[p.strikes++] = {static_cast<uint8_t>(next++), static_cast<uint8_t>(b), bar.durs[k], false};
            p.beats += bar.durs[k];
        }
    }
    Revoice(s, p);
}

int Suggest(const Settings& s, const Progression& p, int slot, Suggestion out[kSuggestions])
{
    if (p.count == 0) return 0;
    proggen::Corpus& c = CorpusOf(s);
    const int before = slot > 0 ? slot - 1 : p.count - 1;
    const Slot& b = p.slots[before];
    proggen::Notes voicing(b.notes, b.notes + b.count);
    const auto list = c.next(s.tonic % 12, b.label, voicing, kSuggestions);
    int n = 0;
    for (const auto& sug : list)
    {
        Suggestion& o = out[n++];
        o.label = static_cast<int16_t>(sug.label);
        ForScreen(sug.chord.symbol, o.symbol, sizeof o.symbol);
        ForScreen(c.name(sug.label), o.roman, sizeof o.roman);
        o.weight = sug.weight;
        o.movement = sug.movement;
    }
    return n;
}

void Replace(const Settings& s, Progression& p, int slot, int label)
{
    if (slot < 0 || slot >= p.count) return;
    p.slots[slot].label = static_cast<int16_t>(label);
    Revoice(s, p);
}

}  // namespace genie
