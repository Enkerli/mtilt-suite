// SPDX-License-Identifier: GPL-3.0-only
// Consort's playflow on the Cardenza, apart from the hardware (the host test builds it as it is): what is played goes
// into an always-on history; a take is the last phrase of it; the take is split into a line and the chords under it,
// the line voiced for a section (a sax soli, a barbershop quartet, an SATB choir) in three versions, and the take then
// loops with the section in place of the line and the chords. Keeping a version teaches the taste.
//
// The engine is mvane yard's portable C core (components/mvane-core: core/rec, core/arrtake, core/arrange,
// core/intone, core/chords), a port of the suite's own arranger checked against it. This file only drives it.

#pragma once

#include <cstdint>
#include <cstring>

extern "C" {
#include "arrange.h"
#include "arrtake.h"
#include "chords.h"
#include "intone.h"
#include "rec.h"
}

namespace consort {

using Emit = void (*)(void* ctx, uint8_t status, uint8_t d1, uint8_t d2);

constexpr uint32_t kRingWords = 8192;     // the history: 32 KB of events, many minutes of playing
constexpr uint32_t kPhraseGapMs = 1500;   // a take is what follows the most recent silence this long
constexpr uint32_t kSleepMs = 2500;       // longer silences are kept this long in the history
constexpr uint32_t kSeed = 7;             // the versions' seed: the same take gives the same versions
constexpr int kMaxBars = 192;             // notes of the take kept for the screen
constexpr uint32_t kLoopRestMs = 600;     // between two passes of the loop

enum Section : uint8_t { kAsPlayed = 0, kSoli, kQuartet, kChoir, kSections };

inline const char* SectionName(int s)
{
    static const char* const names[kSections] = {"AS PLAYED", "SOLI", "QUARTET", "CHOIR"};
    return s >= 0 && s < kSections ? names[s] : "";
}

inline const arr_section* SectionOf(int s)
{
    return s == kSoli ? &ARR_SAX_SOLI : s == kQuartet ? &ARR_QUARTET : s == kChoir ? &ARR_CHOIR : nullptr;
}

// ---- What the keys play: a melody in the mode, a chord on each degree --------------------------------------------

// The seven modes the keys offer, in the order opt steps through them (indices into CHORD_SCALES).
constexpr int kModes[] = {1, 4, 3, 2, 0, 5};
constexpr int kModeCount = sizeof(kModes) / sizeof(kModes[0]);
constexpr int kMelodyBase = 60;   // the mode's tonic on the home row's first key: C4 in C
constexpr int kChordLift = -12;   // chords sit an octave under the voicer's middle: under the melody

inline const char* ModeName(int mode) { return CHORD_SCALES[kModes[mode]].name; }

/** The melody's note on degree d of the mode (0: the tonic at kMelodyBase), sharp: a semitone up. */
inline int MelodyNote(int mode, int tonic, int degree, bool sharp)
{
    const uint16_t mask = CHORD_SCALES[kModes[mode]].mask;
    int steps[12], k = 0;
    for (int s = 0; s < 12; ++s)
        if (mask >> s & 1) steps[k++] = s;
    const int octave = degree >= 0 ? degree / k : -((k - 1 - degree) / k);
    const int at = degree - octave * k;
    return kMelodyBase + tonic + 12 * octave + steps[at] + (sharp ? 1 : 0);
}

struct Chord
{
    uint8_t n = 0;
    uint8_t notes[CHORD_MAX + 1] = {};   // the bass first
    char name[12] = {};
};

/** The chord on a degree (0..6) of the mode, stacked thirds (a triad, or a seventh), voiced close and led from prev
 *  (which it updates). */
inline Chord BuildChord(int mode, int tonic, int degree, bool sevenths, chord_voicing* prev)
{
    Chord out;
    const chord_pcs c = chord_build(CHORD_SCALES[kModes[mode]].mask, static_cast<uint8_t>(tonic), static_cast<unsigned>(degree),
                                    0 /* STACK */, sevenths ? 4u : 3u);
    chord_name(c, out.name);
    chord_voicing v;
    if (!chord_voice(c, CHORD_CLOSE, kChordLift, prev != nullptr && prev->n ? prev : nullptr, &v)) return out;
    out.notes[out.n++] = v.bass;
    for (unsigned i = 0; i < v.n && out.n < CHORD_MAX + 1; ++i) out.notes[out.n++] = v.upper[i];
    if (prev != nullptr) *prev = v;
    return out;
}

// ---- The engine --------------------------------------------------------------------------------------------------

/** The engine's large memory: one block, PSRAM on the board (about 70 KB), never touched by the audio task. */
struct Memory
{
    uint32_t ring[kRingWords];
    union
    {
        arr_scratch s;              // arranging
        art_raw raw[ART_MAX_ONS];   // splitting, just before
        int16_t open[16][128];      // reading a take's notes, before that
    } work;
    arr_result res[ART_VERSIONS];
    art_take take;
};

/** A note of the take, for the screen. */
struct Bar
{
    uint32_t start, dur;
    uint8_t pitch;
};

class Engine
{
public:
    /** m: zeroed or not, the engine's. emit: where everything played back goes (the synth). */
    void Begin(Memory* m, Emit emit, void* ctx)
    {
        m_ = m;
        emit_ = emit;
        ctx_ = ctx;
        rec_init(&ring_, m_->ring, kRingWords);
        ring_.sleep_ms = kSleepMs;
        arr_default_weights(weights_);
        int_default_options(&tuneOptions_);
    }

    // -- the history

    /** Everything played live, as it sounds, at a monotonic ms clock (an earlier time counts as the last). */
    void Heard(uint32_t ms, uint8_t status, uint8_t d1, uint8_t d2)
    {
        if (started_ && static_cast<int32_t>(ms - lastMs_) < 0) ms = lastMs_;
        started_ = true;
        lastMs_ = ms;
        rec_put(&ring_, ms, status, d1, d2);
    }

    // -- the take

    /** The last phrase becomes the take (the one before is let go). Returns its notes (0: nothing played). */
    int Capture(uint32_t ms)
    {
        Stop();
        rec_unlock(&ring_);
        Forget();
        std::memset(&take_, 0, sizeof take_);
        if (rec_capture(&ring_, ms, kPhraseGapMs, &take_) == 0) return 0;
        ReadBars();
        if (nbars_ == 0)
        {
            rec_unlock(&ring_);
            std::memset(&take_, 0, sizeof take_);
        }
        return nbars_;
    }

    /** No take any more. */
    void Clear()
    {
        Stop();
        rec_unlock(&ring_);
        Forget();
        std::memset(&take_, 0, sizeof take_);
        nbars_ = 0;
    }

    bool HasTake() const { return nbars_ > 0; }
    uint32_t TakeMs() const { return take_.duration_ms; }
    int BarCount() const { return nbars_; }
    const Bar& BarAt(int i) const { return bars_[i]; }

    // -- arranging

    /** Arranges the take for a section (kAsPlayed: back to the take as it was). ART_OK, or why not. */
    int Arrange(int section, uint32_t beatMs)
    {
        if (!HasTake()) return ART_ERR_NO_LINE;
        const bool wasPlaying = playing_;
        Stop();
        if (section == kAsPlayed)
        {
            heard_ = kAsPlayed;
            busy_ = false;
            if (wasPlaying) Play(lastMs_);
            return ART_OK;
        }
        const int r = art_split(&m_->take, &take_, beatMs, m_->work.raw);
        if (r != ART_OK)
        {
            heard_ = kAsPlayed;
            busy_ = false;
            if (wasPlaying) Play(lastMs_);
            return r;
        }
        art_begin(&m_->take, SectionOf(section));
        want_ = static_cast<uint8_t>(section);
        heard_ = kAsPlayed;
        busy_ = true;
        replay_ = wasPlaying;
        return ART_OK;
    }

    bool Busy() const { return busy_; }
    int Wanted() const { return want_; }

    /** A chunk of the arranging (16 line notes, three versions): call it between frames. true while more remain. */
    bool Step(uint32_t ms)
    {
        if (!busy_) return false;
        if (art_step(&m_->take, weights_, kSeed, &m_->work.s, m_->res) > 0) return true;
        busy_ = false;
        heard_ = want_;
        if (version_ >= m_->take.nver) version_ = 0;
        if (replay_)
        {
            replay_ = false;
            Play(ms);
        }
        return false;
    }

    int Section() const { return heard_; }
    bool Arranged() const { return heard_ != kAsPlayed && !busy_; }
    const art_take& Arrangement() const { return m_->take; }
    int Versions() const { return Arranged() ? m_->take.nver : 0; }
    int Version() const { return version_; }
    /** The technique a version leans on, in the suite's words ("drop2"), or "" (none: the plain one). */
    const char* Lean(int v) const
    {
        if (!Arranged() || v < 0 || v >= m_->take.nver || m_->take.lean[v] >= ARR_NTECH) return "";
        return ARR_TECH_NAMES[m_->take.lean[v]];
    }

    void SetVersion(int v)
    {
        if (!Arranged() || v < 0 || v >= m_->take.nver || v == version_) return;
        version_ = static_cast<uint8_t>(v);
        if (playing_) art_play_version(&player_, version_, emit_, ctx_);
    }

    /** The version heard is the one kept: the taste moves toward it, away from the others (the suite's rate).
     *  false: nothing to learn (not arranged, or one version). */
    bool Keep()
    {
        if (!Arranged() || m_->take.nver < 2) return false;
        const float* rejected[ART_VERSIONS];
        unsigned n = 0;
        for (unsigned v = 0; v < m_->take.nver; ++v)
            if (v != version_) rejected[n++] = m_->take.features[v];
        arr_learn(weights_, m_->take.features[version_], rejected, n, 0.15f);
        ++picks_;
        return true;
    }

    int Picks() const { return picks_; }
    void SetPicks(int n) { picks_ = n; }
    /** The taste as whole thousandths over the defaults (what the settings keep), and back. */
    int16_t TasteAt(int f) const
    {
        float w0[ARR_NFEAT];
        arr_default_weights(w0);
        const float d = (weights_[f] - w0[f]) * 1000.0f;
        return static_cast<int16_t>(d > 32767.0f ? 32767 : d < -32767.0f ? -32767 : static_cast<int32_t>(d + (d < 0 ? -0.5f : 0.5f)));
    }
    void SetTasteAt(int f, int16_t t)
    {
        float w0[ARR_NFEAT];
        arr_default_weights(w0);
        weights_[f] = w0[f] + t * 0.001f;
    }

    // -- the loop

    void SetTuned(bool on) { tuned_ = on; }
    bool Tuned() const { return tuned_; }

    void Play(uint32_t ms)
    {
        if (!HasTake() || busy_) return;
        Stop();
        rec_play_start(&loop_, &take_, ms);
        if (Arranged()) StartArranged();
        playing_ = true;
        restAt_ = 0;
    }

    void Stop()
    {
        if (!playing_) return;
        rec_play_stop(&loop_, &Engine::FromTake, this);
        if (player_.a != nullptr) art_play_end(&player_, emit_, ctx_);
        player_.a = nullptr;
        playing_ = false;
    }

    bool Playing() const { return playing_; }
    /** Where the loop is in the take (ms), while it plays. */
    uint32_t At(uint32_t ms) const { return playing_ && restAt_ == 0 ? ms - loop_.start_ms : 0; }

    /** Everything due by ms; the loop starts again after a short rest. */
    void Poll(uint32_t ms)
    {
        lastMs_ = static_cast<int32_t>(ms - lastMs_) > 0 ? ms : lastMs_;
        if (!playing_) return;
        if (restAt_ != 0)
        {
            if (static_cast<int32_t>(ms - restAt_) < 0) return;
            restAt_ = 0;
            rec_play_start(&loop_, &take_, ms);
            if (Arranged()) StartArranged();
            return;
        }
        if (rec_play_poll(&loop_, ms, &Engine::FromTake, this)) return;
        if (player_.a != nullptr) art_play_end(&player_, emit_, ctx_);
        player_.a = nullptr;
        restAt_ = ms + kLoopRestMs;
        if (restAt_ == 0) restAt_ = 1;
    }

private:
    static void FromTake(void* self, uint8_t st, uint8_t d1, uint8_t d2)
    {
        auto* e = static_cast<Engine*>(self);
        if (e->player_.a != nullptr) art_play(&e->player_, st, d1, d2, e->emit_, e->ctx_);
        else e->emit_(e->ctx_, st, d1, d2);
    }

    void StartArranged()
    {
        art_play_start(&player_, &m_->take, version_);
        art_play_tune(&player_, tuned_ ? &tuneOptions_ : nullptr, nullptr);   // bends in the synth's MPE range (48)
    }

    void Forget()
    {
        busy_ = replay_ = false;
        heard_ = want_ = kAsPlayed;
        version_ = 0;
    }

    void ReadBars()
    {
        nbars_ = 0;
        int16_t (*open)[128] = m_->work.open;
        std::memset(m_->work.open, 0xFF, sizeof m_->work.open);
        uint32_t t = 0;
        for (uint32_t i = 0; i < take_.count; ++i)
        {
            const uint32_t w = rec_word(&take_, i);
            const uint32_t st = (w >> 16) & 0xFF;
            t += st == REC_TIME ? ((w >> 24) << 16 | (w & 0xFFFF)) : (w >> 24);
            const uint32_t kind = st & 0xF0, ch = st & 0x0F, note = (w >> 8) & 0x7F, vel = w & 0x7F;
            if (kind == 0x90 && vel > 0)
            {
                if (nbars_ >= kMaxBars) continue;
                open[ch][note] = static_cast<int16_t>(nbars_);
                bars_[nbars_++] = Bar{t, 0, static_cast<uint8_t>(note)};
            }
            else if ((kind == 0x80 || kind == 0x90) && open[ch][note] >= 0)
            {
                Bar& b = bars_[open[ch][note]];
                b.dur = t - b.start;
                open[ch][note] = -1;
            }
        }
        for (int c = 0; c < 16; ++c)
            for (int n = 0; n < 128; ++n)
                if (open[c][n] >= 0) bars_[open[c][n]].dur = take_.duration_ms - bars_[open[c][n]].start;
    }

    Memory* m_ = nullptr;
    Emit emit_ = nullptr;
    void* ctx_ = nullptr;
    rec_ring ring_{};
    rec_take take_{};
    rec_player loop_{};
    art_player player_{};
    int_options tuneOptions_{};
    float weights_[ARR_NFEAT] = {};
    Bar bars_[kMaxBars] = {};
    int nbars_ = 0;
    uint32_t lastMs_ = 0, restAt_ = 0;
    int picks_ = 0;
    uint8_t heard_ = kAsPlayed, want_ = kAsPlayed, version_ = 0;
    bool started_ = false, busy_ = false, replay_ = false, playing_ = false, tuned_ = true;
};

}  // namespace consort
