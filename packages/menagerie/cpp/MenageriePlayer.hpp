// SPDX-License-Identifier: CC0-1.0
/*
 * Menagerie's expressive player in C++: packages/menagerie/src/player.js line for line (player.test.js plays the
 * same performance through both). Any engine of Menagerie.hpp, played with:
 *
 *   MPE        per-note bend, pressure and timbre (CC74) on channels 2–16, the manager channel for all of them;
 *              zones from an MPE Configuration Message (RPN 6), bend ranges from RPN 0
 *   tuning     a Tuner: a table (a Scala file, a temperament) or, in the plugin, an MTS-ESP master; held notes
 *              follow a change of tuning
 *   breath     CC2 (+CC34), CC11 (+CC43) or channel pressure, to loudness and to the engine's pressure, and itself
 *              (kBreath) to an engine that is blown
 *   legato     poly, mono and legato modes, a note stack, glide
 *   sustain    CC64, per channel or for a zone
 *
 * Real-time safe once built: the constructor (or setEngine) allocates the sixteen voices; nothing after that
 * allocates or locks. Expression is smoothed and applied every kControl samples.
 *
 *   menagerie::Player p; p.setEngine(menagerie::engineIndex("waveguide"), 48000);
 *   p.setPlay(play); p.setRig(rig); p.setPreset(0);
 *   p.midi(bytes, 3); p.render(out, 0, frames);       // render adds into out (mono)
 */
#pragma once

#include "Menagerie.hpp"

#include <cmath>
#include <cstdint>
#include <memory>

namespace menagerie {

/** The patch's play settings (play.js PLAY_DEFAULTS). */
struct Play {
    enum Mode { kPoly = 0, kMono = 1, kLegato = 2 };
    int voices = 10, mode = kPoly;
    real glide = 0;
    bool glideAlways = false;
    real pressTone = 1, timbreTone = 1, modWheel = 1, breathLevel = 0.8, breathTone = 0.7;
};

/** The controller's settings (play.js RIG_DEFAULTS). */
struct Rig {
    enum Breath { kCC2 = 0, kCC11 = 1, kPressure = 2, kOff = 3 };
    bool mpe = true;
    real bend = 2, memberBend = 48;
    int breath = kCC2;
};

/** Where a key sounds. */
struct Tuner {
    virtual ~Tuner() = default;
    /** The pitch, as a fractional MIDI note, of `key` on `channel` (0–15); false: the tuning leaves the key out. */
    virtual bool pitch(int key, int channel, real& out) = 0;
};

/** A table of 128 pitches (fractional MIDI notes; NaN: no such key), the same for every channel. */
struct TableTuner : Tuner {
    real table[128];
    TableTuner() { for (int k = 0; k < 128; k++) table[k] = k; }
    bool pitch(int key, int, real& out) override {
        if (key < 0 || key > 127) return false;
        const real p = table[key];
        if (!std::isfinite(p)) return false;
        out = p; return true;
    }
};

class Player {
public:
    static constexpr int kControl = 64;
    static constexpr int kMaxVoices = 16;

    Player() = default;
    Player(const Player&) = delete;
    Player& operator=(const Player&) = delete;

    /** Off the audio thread: choose an engine and allocate its voices (`voices` is MorphPlayer's word; Play sets how many play). */
    void setEngine(int engine, real sampleRate, int = 0, bool = false) {
        prepare();
        fEngine = engine; fSr = sampleRate;
        for (auto& s : fSlots) { s = Slot(); s.v.reset(makeVoice(engine, sampleRate)); }
        fill(engine, static_cast<const real*>(nullptr), fParams);
        for (auto& s : fSlots) if (s.v) s.v->setParams(fParams);
        for (auto& c : fChannels) c = Channel();
        fLower = fRig.mpe ? 15 : 0; fUpper = 0; zones();
        fBreathSeen = false; fStackN = 0; fClock = 0; fLeft = 0; fHasLast = false; fLast = 0;
    }
    int engine() const { return fEngine; }
    const EngineInfo& info() const { return kEngines[fEngine]; }

    template <typename In> void setParams(const In* values) {
        fill(fEngine, values, fParams);
        for (auto& s : fSlots) if (s.v) s.v->setParams(fParams);
    }
    void setPreset(int index) { const EngineInfo& e = info(); if (index >= 0 && index < e.presetCount) setParams(e.presets[index].values); }
    const real* params() const { return fParams; }
    void setAssets(const Assets* a) { for (auto& s : fSlots) if (s.v) s.v->setAssets(a); }

    void setPlay(const Play& p) {
        const bool wasPoly = fPlay.mode == Play::kPoly;
        fPlay = p;
        fPlay.voices = fPlay.voices < 1 ? 1 : fPlay.voices > kMaxVoices ? kMaxVoices : fPlay.voices;
        if (wasPoly != (fPlay.mode == Play::kPoly)) allOff();
    }
    const Play& play() const { return fPlay; }
    void setRig(const Rig& r) { fRig = r; fLower = fRig.mpe ? 15 : 0; fUpper = 0; zones(); }
    const Rig& rig() const { return fRig; }
    /** Not owned; nullptr: twelve equal steps. */
    void setTuner(Tuner* t) { fTuner = t; }
    int lowerZone() const { return fLower; }
    int upperZone() const { return fUpper; }
    bool breathSeen() const { return fBreathSeen; }

    /** Held controls, zones and breath from another player (a new preset takes over where the last left off). */
    void takeControllers(const Player& o) {
        for (int i = 0; i < 16; i++) fChannels[i] = o.fChannels[i];
        fLower = o.fLower; fUpper = o.fUpper; fBreathSeen = o.fBreathSeen; fHasLast = o.fHasLast; fLast = o.fLast;
    }

    // ── Notes ────────────────────────────────────────────────────────────────

    void noteOn(int key, real vel = 0.8, int ch = 0) {
        real pitch;
        if (!pitchOf(key, ch, pitch)) return;
        if (fPlay.mode != Play::kPoly) { monoOn(key, vel, ch, pitch); return; }
        const int n = fPlay.voices;
        Slot* s = nullptr;
        for (int i = 0; i < n && !s; i++) { Slot& x = fSlots[i]; if (x.key == key && x.ch == ch && (x.v->isOn() || x.v->active())) s = &x; }
        for (int i = 0; i < n && !s; i++) { Slot& x = fSlots[i]; if (!x.v->active() && !x.v->isOn()) s = &x; }
        if (!s) s = oldest(n, true);   // the longest-released note, then the oldest of all
        if (!s) s = oldest(n, false);
        s->key = key; s->ch = ch; s->down = true; s->held = false; s->age = ++fClock; s->poly = 0; s->vel = vel;
        s->target = pitch; s->base = pitch;
        s->cur = fPlay.glideAlways && fPlay.glide > 0 && fHasLast ? fLast : pitch;
        jump(*s); express(*s);
        s->v->noteOn(pitch, vel, false);
        fLast = pitch; fHasLast = true;
    }
    void noteOff(int key, int ch = 0) {
        if (fPlay.mode != Play::kPoly) { monoOff(key, ch); return; }
        for (auto& s : fSlots) if (s.down && s.key == key && s.ch == ch) release(s);
    }
    void allOff() {
        fStackN = 0;
        for (auto& s : fSlots) { s.down = false; s.held = false; if (s.v && s.v->isOn()) s.v->noteOff(); }
    }

    /** MIDI bytes, on any channel. */
    void midi(const uint8_t* d, int size) {
        if (size < 1) return;
        const int kind = d[0] & 0xf0, ch = d[0] & 0x0f, a = size > 1 ? d[1] : 0, b = size > 2 ? d[2] : 0;
        Channel& c = fChannels[ch];
        if (kind == 0x90 && b > 0) noteOn(a, b / 127.0, ch);
        else if (kind == 0x80 || kind == 0x90) noteOff(a, ch);
        else if (kind == 0xa0) { for (auto& s : fSlots) if (s.down && s.key == a && s.ch == ch) s.poly = b / 127.0; }
        else if (kind == 0xd0) { if (fRig.breath == Rig::kPressure) breathIn(c, a / 127.0); else c.press = a / 127.0; }
        else if (kind == 0xe0) c.bend = std::max<real>(-1, (((b << 7) | a) - 8192) / 8192.0);
        else if (kind == 0xb0) cc(ch, a, b);
    }

    // ── Sound ────────────────────────────────────────────────────────────────

    /** Adds into out[from, to). */
    void render(float* out, int from, int to) {
        retune();
        while (from < to) {
            if (fLeft == 0) { control(); fLeft = kControl; }
            const int n = std::min(fLeft, to - from), done = kControl - fLeft;
            for (auto& s : fSlots) {
                if (!s.v || !(s.v->active() || s.v->isOn())) continue;
                std::fill(fScratch, fScratch + n, 0.0f);
                s.v->render(fScratch, 0, n);
                const real dg = (s.gain - s.g0) / kControl;
                for (int i = 0; i < n; i++) out[from + i] += fScratch[i] * (s.g0 + dg * (done + i + 1));
            }
            from += n; fLeft -= n;
        }
    }
    bool anySound() const { for (const auto& s : fSlots) if (s.v && (s.v->active() || s.v->isOn())) return true; return false; }
    int sounding() const { int k = 0; for (const auto& s : fSlots) if (s.v && (s.v->active() || s.v->isOn())) k++; return k; }

private:
    struct Slot {
        std::unique_ptr<Voice> v;
        int key = -1, ch = 0; bool down = false, held = false; long age = 0; real vel = 0.8;
        real base = 60, target = 60, cur = 60, semis = 0, press = 0, mod = 0, gain = 1, g0 = 1, poly = 0, breath = -1;
    };
    struct Channel {
        real bend = 0, range = 2, press = 0, timbre = 0, mod = 0, breath = 0, expr = 1;
        int breathMsb = 0, rpnMsb = 127, rpnLsb = 127, dataMsb = 0; bool sustain = false;
    };
    struct Held { int key, ch; real vel; };
    struct Aim { real semis, press, mod, gain, breath; };

    static constexpr real kSmooth = 0.004;

    bool pitchOf(int key, int ch, real& out) {
        if (!fTuner) { out = key; return true; }
        return fTuner->pitch(key, ch, out);
    }
    int manager(int ch) const {
        if (fLower > 0 && ch >= 1 && ch <= fLower) return 0;
        if (fUpper > 0 && ch <= 14 && ch >= 15 - fUpper) return 15;
        return ch;
    }
    void zones() { for (int ch = 0; ch < 16; ch++) fChannels[ch].range = manager(ch) != ch ? fRig.memberBend : fRig.bend; }
    bool sustained(int ch) const { return fChannels[ch].sustain || fChannels[manager(ch)].sustain; }
    Slot* oldest(int n, bool releasedOnly) {
        Slot* s = nullptr;
        for (int i = 0; i < n; i++) {
            Slot& x = fSlots[i];
            if (releasedOnly && (x.down || x.held)) continue;
            if (!s || x.age < s->age) s = &x;
        }
        return s;
    }

    Aim aim(const Slot& s) const {
        const Channel& c = fChannels[s.ch]; const int m = manager(s.ch); const Channel& g = fChannels[m]; const bool member = m != s.ch;
        const real semis = c.bend * c.range + (member ? g.bend * g.range : 0);
        const real press = std::max(std::max(c.press, s.poly), member ? g.press : real(0));
        const real breath = std::max(c.breath, member ? g.breath : real(0));
        const real timbre = std::max(c.timbre, member ? g.timbre : real(0));
        const real wheel = std::max(c.mod, member ? g.mod : real(0));
        const real expr = member ? c.expr * g.expr : c.expr;
        const bool seen = fBreathSeen;
        Aim a;
        a.semis = semis;
        a.press = clampd(std::max(press * fPlay.pressTone, seen ? breath * fPlay.breathTone : real(0)), 0, 1);
        a.mod = clampd(wheel * fPlay.modWheel + timbre * fPlay.timbreTone, 0, 1);
        a.gain = expr * (seen ? 1 - fPlay.breathLevel + fPlay.breathLevel * std::pow(breath, real(1.5)) : real(1));
        a.breath = seen ? clampd(breath, 0, 1) : real(-1);
        return a;
    }
    void jump(Slot& s) const { const Aim a = aim(s); s.semis = a.semis; s.press = a.press; s.mod = a.mod; s.gain = a.gain; s.g0 = a.gain; s.breath = a.breath; }
    static void express(Slot& s) { s.v->setExpr(kBend, s.cur + s.semis - s.base); s.v->setExpr(kPress, s.press); s.v->setExpr(kMod, s.mod); s.v->setExpr(kBreath, s.breath); }

    void monoOn(int key, real vel, int ch, real pitch) {
        Slot& s = fSlots[0];
        const bool wasDown = fStackN > 0 && s.down, sounding = s.v->isOn() || s.v->active();
        removeHeld(key, ch);
        if (fStackN < 128) fStack[fStackN++] = { key, ch, vel };
        const bool slur = fPlay.mode == Play::kLegato && wasDown && s.v->isOn();
        const bool newCh = s.ch != ch;
        s.key = key; s.ch = ch; s.down = true; s.held = false; s.age = ++fClock; s.poly = 0; s.vel = vel; s.target = pitch;
        const bool glide = fPlay.glide > 0 && fHasLast && (wasDown || fPlay.glideAlways);
        if (!glide) s.cur = pitch; else if (!sounding) s.cur = fLast;
        s.base = pitch;
        if (!slur || newCh) jump(s);
        express(s);
        s.v->noteOn(pitch, vel, slur);
        fLast = pitch; fHasLast = true;
    }
    void monoOff(int key, int ch) {
        removeHeld(key, ch);
        Slot& s = fSlots[0];
        if (!(s.down && s.key == key && s.ch == ch)) return;
        real pitch = 0;
        if (fStackN == 0 || !pitchOf(fStack[fStackN - 1].key, fStack[fStackN - 1].ch, pitch)) { release(s); return; }
        const Held top = fStack[fStackN - 1];
        const bool newCh = s.ch != top.ch;
        s.key = top.key; s.ch = top.ch; s.target = pitch; s.vel = top.vel; s.base = pitch; s.poly = 0;
        if (!(fPlay.glide > 0)) s.cur = pitch;
        if (newCh) jump(s);
        express(s);
        s.v->noteOn(pitch, top.vel, fPlay.mode == Play::kLegato);
        fLast = pitch; fHasLast = true;
    }
    void removeHeld(int key, int ch) {
        int w = 0;
        for (int r = 0; r < fStackN; r++) if (!(fStack[r].key == key && fStack[r].ch == ch)) fStack[w++] = fStack[r];
        fStackN = w;
    }
    void release(Slot& s) {
        s.down = false;
        if (sustained(s.ch)) s.held = true; else s.v->noteOff();
    }
    void pedalUp(int ch) {
        for (auto& s : fSlots) if (s.held && (s.ch == ch || manager(s.ch) == ch) && !sustained(s.ch)) { s.held = false; s.v->noteOff(); }
    }
    void breathIn(Channel& c, real v) { c.breath = v; fBreathSeen = true; }

    void cc(int ch, int a, int b) {
        Channel& c = fChannels[ch]; const int from = fRig.breath;
        if (a == 1) c.mod = b / 127.0;
        else if (a == 2 && from == Rig::kCC2) { c.breathMsb = b; breathIn(c, (b * 128) / 16383.0); }
        else if (a == 34 && from == Rig::kCC2) breathIn(c, (c.breathMsb * 128 + b) / 16383.0);
        else if (a == 11 && from == Rig::kCC11) { c.breathMsb = b; breathIn(c, (b * 128) / 16383.0); }
        else if (a == 43 && from == Rig::kCC11) breathIn(c, (c.breathMsb * 128 + b) / 16383.0);
        else if (a == 11) c.expr = b / 127.0;
        else if (a == 74) c.timbre = b / 127.0;
        else if (a == 64) { const bool was = c.sustain; c.sustain = b >= 64; if (was && !c.sustain) pedalUp(ch); }
        else if (a == 101) c.rpnMsb = b;
        else if (a == 100) c.rpnLsb = b;
        else if (a == 6) { c.dataMsb = b; rpn(ch, b, 0); }
        else if (a == 38) rpn(ch, c.dataMsb, b);
        else if (a == 121) {
            c.bend = 0; c.press = 0; c.timbre = 0; c.mod = 0; c.expr = 1;
            if (c.sustain) { c.sustain = false; pedalUp(ch); }
            for (auto& s : fSlots) if (s.ch == ch) s.poly = 0;
        }
        else if (a == 123 || a == 120) allOff();
    }
    void rpn(int ch, int msb, int lsb) {
        Channel& c = fChannels[ch];
        if (c.rpnMsb != 0) return;
        if (c.rpnLsb == 0) {
            const real range = msb + lsb / 100.0; const int m = manager(ch);
            if (m != ch) { for (int k = 0; k < 16; k++) if (k != m && manager(k) == m) fChannels[k].range = range; }
            else c.range = range;
        } else if (c.rpnLsb == 6 && (ch == 0 || ch == 15)) {
            const int n = msb < 0 ? 0 : msb > 15 ? 15 : msb;
            if (ch == 0) { fLower = n; fUpper = std::min(fUpper, std::max(0, 14 - n)); }
            else { fUpper = n; fLower = std::min(fLower, std::max(0, 14 - n)); }
            zones();
        }
    }

    void control() {
        const real k = 1 - std::exp(-kControl / (kSmooth * fSr));
        const real gk = fPlay.glide > 0 ? 1 - std::exp(-kControl / ((fPlay.glide / 4) * fSr)) : real(1);
        for (auto& s : fSlots) {
            if (!s.v || !(s.v->active() || s.v->isOn())) continue;
            s.g0 = s.gain;
            if (s.down || s.held) {
                const Aim a = aim(s);
                s.semis += (a.semis - s.semis) * k; s.press += (a.press - s.press) * k; s.mod += (a.mod - s.mod) * k;
                s.gain += (a.gain - s.gain) * k;
                s.breath = a.breath < 0 || s.breath < 0 ? a.breath : s.breath + (a.breath - s.breath) * k;
            }
            s.cur += (s.target - s.cur) * gk;
            express(s);
        }
    }
    void retune() {
        if (!fTuner) return;
        for (auto& s : fSlots) if (s.down || s.held) { real p; if (fTuner->pitch(s.key, s.ch, p)) s.target = p; }
    }

    Slot fSlots[kMaxVoices];
    Channel fChannels[16];
    Held fStack[128] = {}; int fStackN = 0;
    Play fPlay; Rig fRig; Tuner* fTuner = nullptr;
    real fParams[kMaxParams] = {}; real fSr = 48000; int fEngine = 0;
    int fLower = 15, fUpper = 0, fLeft = 0; long fClock = 0; bool fBreathSeen = false, fHasLast = false; real fLast = 0;
    float fScratch[kControl] = {};
};

} // namespace menagerie
