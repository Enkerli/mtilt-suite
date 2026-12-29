// SPDX-License-Identifier: CC0-1.0
/*
 * The three engines Menagerie borrows, in C++ from their own headers (shared, never copied): Clair
 * (packages/clair/cpp/Clair.hpp), a Fieldwork study (packages/fieldwork/cpp/FieldworkVoice.hpp) and WindCore
 * (packages/windcore/cpp, Vane's). Include this instead of Menagerie.hpp, then call menagerie::useBorrowed() once,
 * and Host plays all seventeen engines. A board that can't afford WindCore at this precision defines
 * MENAGERIE_NO_WINDCORE (the Cardenza's own copy of it is firmware/cardenza-vane's).
 *
 * A study comes in as an asset: Assets::study points at a ::fieldwork::Study (FieldworkStudyJson.hpp reads
 * one from its JSON). Each voice keeps its own copy, made in setAssets (off the audio thread).
 *
 * Include paths: this folder, packages/clair/cpp, packages/fieldwork/cpp and packages/windcore/cpp (or the suite
 * checkout's top folder, with the relative includes below).
 */
#pragma once

#include "Menagerie.hpp"
#include "../../clair/cpp/Clair.hpp"
#ifndef MENAGERIE_NO_STUDY   // a board with no way to bring a study leaves the study engine out
#include "../../fieldwork/cpp/FieldworkVoice.hpp"
#endif
#ifndef MENAGERIE_NO_WINDCORE
#include "../../windcore/cpp/WindCharacter.h"
#include "../../windcore/cpp/BreathEnvelope.h"
#endif

#include <cstring>
#include <memory>

namespace menagerie {
namespace borrowed {

/** Clair, one note at a time (a voice of the host), with its seventeen controls in clair.ts's order. */
struct ClairVoice : Voice {
    ::clair::Synth s; float l[128] = {}, r[128] = {}; int n = -1; bool on = false;
    // Clair's channel 1 bends ±2 until told otherwise; ±48 lets a voice follow any glide (borrowed.js).
    explicit ClairVoice(real sr) { s.setSampleRate(sr, 3); send(0xb0, 101, 0); send(0xb0, 100, 0); send(0xb0, 6, 48); send(0xb0, 38, 0); send(0xb0, 101, 127); send(0xb0, 100, 127); }
    void setParams(const real* p) override { ::clair::Patch q; for (int i = 0; i < ::clair::Patch::kCount; i++) q.begin()[i] = p[i]; s.setPatch(q); }
    void noteOn(real note, real vel, bool legato) override {
        if (n >= 0 && !legato) send(0x80, n, 64);
        s.setLegato(legato); n = int(jsRound(note)); on = true;
        send(0x90, n, std::max(1, int(jsRound(vel * 127))));
    }
    void noteOff() override { if (n >= 0) send(0x80, n, 64); on = false; }
    void setExpr(int which, real v) override {
        if (which == kPress) send(0xd0, int(jsRound(v * 127)), 0);
        else if (which == kMod) send(0xb0, 74, int(jsRound(64 + v * 63)));
        else if (which == kBend) { const int b = std::max(0, std::min(16383, int(jsRound(8192 + (v / 48) * 8192)))); send(0xe0, b & 127, (b >> 7) & 127); }
    }
    bool active() const override { return on || s.anyLive(); }
    bool isOn() const override { return on; }
    void render(float* out, int from, int to) override {
        for (int at = from; at < to; at += 128) {
            const int k = std::min(128, to - at);
            s.render(l, r, uint32_t(k));
            for (int i = 0; i < k; i++) out[at + i] += (real(l[i]) + real(r[i])) * 1.2;
        }
    }
    void send(int a, int b, int c) { const uint8_t m[3] = { uint8_t(a), uint8_t(b), uint8_t(c) }; s.midi(m, 3); }
};

#ifndef MENAGERIE_NO_STUDY
/** A Fieldwork study, with its six controls (−1 to 1). */
struct StudyVoice : Voice {
    std::unique_ptr<::fieldwork::Synth> s; int n = -1; bool on = false; bool has = false;
    explicit StudyVoice(real sr) : s(new ::fieldwork::Synth(sr)) {}
    void setAssets(const Assets* a) override {
        if (a && a->study) { s->load(new ::fieldwork::Study(*static_cast<const ::fieldwork::Study*>(a->study))); has = true; }
    }
    void setParams(const real* p) override {
        static const char* const names[6] = { "brightness", "breath", "attack", "release", "vibrato", "stretch" };
        for (int i = 0; i < 6; i++) s->setControl(names[i], p[i]);
    }
    void noteOn(real note, real vel, bool legato) override {
        if (!has) return;
        if (n >= 0 && !legato) s->noteOff(n);
        s->legato = legato; n = int(jsRound(note)); on = true;
        s->noteOn(n, std::max(1, int(jsRound(vel * 127))));
    }
    void noteOff() override { if (n >= 0 && has) s->noteOff(n); on = false; }
    /** Pressure swells a study from 0.7 of its loudness to all of it (borrowed.js does the same), so a player that
     *  always says how hard the key is pressed, at rest none, still hears it. */
    void setExpr(int which, real v) override { if (which == kPress) s->expression = 0.7 + 0.3 * v; else if (which == kMod) s->mod = v; else if (which == kBend) s->bend = v; }
    bool active() const override { return on; }   // a study's tail is short; the host keeps rendering while the note is held
    bool isOn() const override { return on; }
    void render(float* out, int from, int to) override { if (has) s->render(out, from, to); }
};

#endif

#ifndef MENAGERIE_NO_WINDCORE
/** WindCore, one wind player on one reed (borrowed.js WindCoreVoice, line for line): a note after silence is tongued,
 *  a legato note is a key moving in the same breath, a note while one sounds is a tongue stroke. The breath is the
 *  breath controller's once one has spoken (kBreath), else a synthetic breath from the key's velocity; pressure can
 *  only add to either. The mod wheel and the timbre slide open the mouth toward ee. */
struct WindCoreVoice : Voice {
    static constexpr int kNum = ::windcore::Character::kNum, kStep = 64;
    static constexpr real kGain = 0.3;   // Vane's makeup for WindCore (SynthVoice.cpp)
    ::windcore::Character c; ::windcore::Engine e; ::BreathEnvelope env; ::BreathEnvelope::Params q;
    float base[kNum], pos[kNum];
    real sr, press = 0, mod = 0, bend = 0, breath = -1, air = 0, from = 0, breathAmount = 0.6; int breathTo = -1;
    bool on = false; long quiet = 0; int left = 0, mouth;
    explicit WindCoreVoice(real rate) : sr(rate) {
        e.prepare(rate); env.prepare(rate); mouth = ::windcore::Character::find("mouth");
        for (int i = 0; i < kNum; i++) base[i] = pos[i] = ::windcore::Character::defaultPosition(i);
        e.p = c.params; e.shared = &c.tables;
    }
    void setParams(const real* p) override {
        // the engine's settings in borrowed.js's order: the controls, then keysAttack, keysSustain, breathTo, breathAmount
        static const char* const kTo[6] = { nullptr, "mouth", "mouthDepth", "bell", "air", "bite" };
        for (int i = 0; i < kNum; i++) base[i] = float(p[i]);
        q.attackMs = float(p[kNum]); q.decayMs = 120; q.sustain = float(p[kNum + 1]); q.releaseMs = 180; q.velToAttack = 0.6f;
        const int t = int(p[kNum + 2]);
        breathTo = t > 0 && t < 6 ? ::windcore::Character::find(kTo[t]) : -1; breathAmount = p[kNum + 3];
        left = 0;
    }
    bool sounding() const { return on || quiet < sr * 0.1; }
    void noteOn(real note, real vel, bool legato) override {
        if (legato && on) env.noteOn(float(vel), true, float(air));
        else {
            if (sounding()) e.tongueStroke(); else { e.reset(); air = 0; left = 0; }
            env.noteOn(float(vel), false);
        }
        on = true; quiet = 0;
        e.setPitch(float(note), float(bend)); e.setGate(true);
    }
    void noteOff() override { on = false; env.noteOff(); e.setGate(false); }
    void setExpr(int which, real v) override {
        if (which == kPress) press = v;
        else if (which == kMod) mod = v;
        else if (which == kBend) { bend = v; e.setBend(float(v)); }
        else if (which == kBreath) breath = v;
    }
    bool active() const override { return on || quiet < sr * 0.25; }
    bool isOn() const override { return on; }
    real control(int n) {
        const real keys = env.advance(n, q);
        const real a = std::max(breath >= 0 ? breath : keys, press);
        for (int i = 0; i < kNum; i++) pos[i] = base[i];
        if (mod > 0) pos[mouth] = float(std::min(1.0, pos[mouth] + 0.8 * mod));
        if (breathTo >= 0) pos[breathTo] = float(std::min(1.0, std::max(0.0, pos[breathTo] + breathAmount * a)));
        if (c.set(pos)) e.p = c.params;
        return a;
    }
    void render(float* out, int from_, int to) override {
        for (int i = from_; i < to;) {
            if (left == 0) { from = air; air = control(kStep); left = kStep; }
            const int n = std::min(left, to - i), done = kStep - left;
            for (int k = 0; k < n; k++) {
                e.setBreath(float(from + (air - from) * (done + k + 1) / kStep));
                const real y = e.tickHost() * kGain;
                out[i + k] += float(y);
                quiet = std::fabs(y) > 1e-5 ? 0 : quiet + 1;
            }
            i += n; left -= n;
        }
    }
};
#endif

inline Voice* make(int engine, real sr) {
    const char* id = kEngines[engine].id;
    if (!std::strcmp(id, "clair")) return new ClairVoice(sr);
#ifndef MENAGERIE_NO_WINDCORE
    if (!std::strcmp(id, "windcore")) return new WindCoreVoice(sr);
#endif
#ifndef MENAGERIE_NO_STUDY
    if (!std::strcmp(id, "study")) return new StudyVoice(sr);
#endif
    return nullptr;
}

} // namespace borrowed

/** Let Host make Clair, study and WindCore voices too. */
inline void useBorrowed() { borrowedFactory() = &borrowed::make; }

} // namespace menagerie
