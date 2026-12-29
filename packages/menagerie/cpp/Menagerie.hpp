// SPDX-License-Identifier: CC0-1.0
/*
 * Menagerie in C++: the engines of packages/menagerie/src (fourteen of them; Clair and Fieldwork studies
 * are in MenagerieBorrowed.hpp, from their own C++ headers), the host that plays one, the morph player
 * and the drift, line for line, for the suite's native pieces (the Menagerie plugin, Vane). The browser
 * and this render the same samples, to rounding (native.test.js: the same notes through both).
 *
 * Header only, no dependencies but MenagerieTables.hpp (written from the engines' own definitions by
 * build-tables.mjs, so settings, ranges and presets are never copied by hand). Real-time safe once set up:
 * prepare() builds the wavetables, Host::setEngine() allocates the voices; noteOn, render, setParams and
 * the rest allocate nothing and take no lock.
 *
 *   menagerie::prepare();                                  // once, off the audio thread
 *   menagerie::Host h; h.setEngine(menagerie::engineIndex("fm"), 48000);
 *   h.setPreset(1);                                        // the engine's second preset, or setParams(values)
 *   h.noteOn(60, 0.8); h.render(out, 0, frames);           // render adds into out (mono)
 *
 * Settings are plain numbers in each engine's own order (MenagerieTables.hpp: menagerie::fm::r1 …).
 */
#pragma once

#include "MenagerieTables.hpp"

#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <memory>
#include <vector>

namespace menagerie {

/** The engines' number type: double (the page's, to rounding) unless MENAGERIE_REAL says otherwise, e.g. float on
 *  a board whose FPU is single precision (the Cardenza: with GCC's -fsingle-precision-constant). Settings come in
 *  as double or real; the tables' ranges and presets stay double. */
#ifndef MENAGERIE_REAL
#define MENAGERIE_REAL double
#endif
using real = MENAGERIE_REAL;


constexpr real kTau = 6.283185307179586;  // 2 * Math.PI, as the page has it
constexpr real kPi = 3.141592653589793;
constexpr int kMaxParams = 32;

inline real midiToHz(real n) { return 440 * std::pow(2.0, (n - 69) / 12); }
inline real clampd(real x, real lo, real hi) { return x < lo ? lo : x > hi ? hi : x; }
/** JavaScript's Math.round: halves go up. */
inline real jsRound(real x) { return std::floor(x + 0.5); }

// ── Building blocks (dsp.js) ─────────────────────────────────────────────────

/** xorshift32, as Rng in dsp.js. */
struct Rng {
    uint32_t s;
    explicit Rng(uint32_t seed = 1) : s(seed ? seed : 0x9e3779b9u) {}
    uint32_t nextU32() { uint32_t x = s; x ^= x << 13; x ^= x >> 17; x ^= x << 5; s = x; return s; }
    real next() { return nextU32() / 4294967296.0; }
    real noise() { return next() * 2 - 1; }
    real gauss() { const real u = std::max(1e-12, next()), v = next(); return std::sqrt(-2 * std::log(u)) * std::cos(kTau * v); }
};

struct Env {
    real sr = 44100, v = 0, a = 0, d = 0, s = 0, r = 0, aInc = 0, dK = 0, rK = 0;
    int stage = 0;
    void init(real rate) { sr = rate; v = 0; stage = 0; set(0.005, 0.3, 0.7, 0.3); }
    void set(real A, real D, real S, real R) {
        a = std::max(1e-4, A); d = std::max(1e-3, D); s = clampd(S, 0, 1); r = std::max(1e-3, R);
        aInc = 1 / (a * sr); dK = std::exp(-4.6 / (d * sr)); rK = std::exp(-4.6 / (r * sr));
    }
    void gate(bool on, bool retrigger = true) {
        if (on) { if (retrigger || stage == 0 || stage == 4) stage = 1; }
        else if (stage) stage = 4;
    }
    real next() {
        switch (stage) {
            case 1: v += aInc; if (v >= 1) { v = 1; stage = 2; } break;
            case 2: v = s + (v - s) * dK; if (v - s < 1e-4) { v = s; stage = 3; } break;
            case 3: v = s; break;
            case 4: v *= rK; if (v < 1e-5) { v = 0; stage = 0; } break;
            default: v = 0;
        }
        return v;
    }
    bool idle() const { return stage == 0; }
};

struct Decay {
    real sr = 44100, v = 0, k = 1;
    void set(real t60) { k = std::exp(-6.9 / (std::max(1e-3, t60) * sr)); }
    void strike(real level = 1) { v = level; }
    real next() { const real o = v; v *= k; return o; }
};

/** Cytomic's TPT state-variable filter (Andrew Simper). */
struct Svf {
    real sr = 44100, ic1 = 0, ic2 = 0, g = 0, k = 0, a1 = 0, a2 = 0, a3 = 0, bp = 0, hp = 0;
    void init(real rate) { sr = rate; ic1 = ic2 = 0; set(1000, 0.2); }
    void set(real hz, real res) {
        const real f = clampd(hz, 10, sr * 0.45);
        g = std::tan(kPi * f / sr); k = 2 - 2 * clampd(res, 0, 0.985);
        a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2;
    }
    real run(real x) {
        const real v3 = x - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3;
        ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
        bp = v1; hp = x - k * v1 - v2;
        return v2;
    }
};

struct OnePole {
    real y = 0, c = 1;
    void setHz(real hz, real sr) { c = 1 - std::exp((-kTau * clampd(hz, 1, sr * 0.49)) / sr); }
    real run(real x) { y += c * (x - y); return y; }
};

inline real blep(real t, real dt) {
    if (t < dt) { t /= dt; return t + t - t * t - 1; }
    if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
    return 0;
}

struct BlepOsc {
    real ph = 0;
    real next(real inc, real shape = 0, real pw = 0.5) {
        const real t = ph;
        const real saw = 2 * t - 1 - blep(t, inc);
        real p2 = t + 1 - pw; if (p2 >= 1) p2 -= 1;
        const real pulse = (t < pw ? 1 : -1) + blep(t, inc) - blep(p2, inc);
        ph += inc; if (ph >= 1) ph -= 1;
        return saw + (pulse - saw) * shape;
    }
};

/** A delay line of floats (as the page's Float32Array) with linear interpolation. */
struct Delay {
    std::vector<float> buf; int w = 0;
    void init(int maxSamples) { buf.assign(size_t(maxSamples + 4), 0.0f); w = 0; }
    int size() const { return int(buf.size()); }
    void write(real x) { buf[size_t(w)] = float(x); w = (w + 1) % size(); }
    real read(real d) const {
        const int n = size();
        real r = w - d; while (r < 0) r += n;
        const real fi = std::floor(r), f = r - fi; const int i = int(fi);
        const real a = buf[size_t(i % n)], b = buf[size_t((i + 1) % n)];
        return a + (b - a) * f;
    }
    void clear() { std::fill(buf.begin(), buf.end(), 0.0f); }
};

struct AllPass1 {
    real x1 = 0, y1 = 0, a = 0;
    real run(real x) { const real y = a * x + x1 - a * y1; x1 = x; y1 = y; return y; }
};

// ── Wavetables ───────────────────────────────────────────────────────────────

/** Samples in a wavetable's cycle: the page's 2048, unless a board with little memory says fewer (MENAGERIE_TABLE_SIZE,
 *  a power of two; 16 tables of 11 levels at 2048 take 1.4 MB). */
#ifndef MENAGERIE_TABLE_SIZE
#define MENAGERIE_TABLE_SIZE 2048
#endif
constexpr int kTableSize = MENAGERIE_TABLE_SIZE;
static_assert((kTableSize & (kTableSize - 1)) == 0 && kTableSize >= 512, "MENAGERIE_TABLE_SIZE: a power of two, 512 or more");
constexpr int kMipLevels = 11;

struct Table { std::array<std::vector<float>, kMipLevels> levels; };

/** In-place radix-2 complex FFT, as dsp.js. */
inline void fft(std::vector<real>& re, std::vector<real>& im) {
    const size_t n = re.size();
    for (size_t i = 1, j = 0; i < n; i++) {
        size_t bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) { std::swap(re[i], re[j]); std::swap(im[i], im[j]); }
    }
    for (size_t len = 2; len <= n; len <<= 1) {
        const real ang = (-2 * kPi) / real(len), wr = std::cos(ang), wi = std::sin(ang);
        for (size_t i = 0; i < n; i += len) {
            real cr = 1, ci = 0;
            for (size_t k = 0; k < len / 2; k++) {
                const size_t a = i + k, b = a + len / 2;
                const real xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
                re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
                const real t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
            }
        }
    }
}

/** A single cycle from its harmonic recipe, built once per octave with only the harmonics that fit. */
inline Table buildTable(const std::vector<real>& amps, const std::vector<real>* phases = nullptr) {
    Table tbl; const int N = kTableSize;
    for (int L = 0; L < kMipLevels; L++) {
        const int maxH = std::max(1, int(std::floor(N / 2 / std::pow(2.0, L))));
        std::vector<real> re(size_t(N), 0.0), im(size_t(N), 0.0);
        const int top = std::min({ int(amps.size()), maxH, N / 2 - 1 });
        for (int h = 0; h < top; h++) {
            const real a = amps[size_t(h)]; if (a == 0) continue;
            const real ph = phases ? (*phases)[size_t(h)] : 0; const int k = h + 1;
            re[size_t(k)] = (a / 2) * std::sin(ph); im[size_t(k)] = -(a / 2) * std::cos(ph);
            re[size_t(N - k)] = re[size_t(k)]; im[size_t(N - k)] = -im[size_t(k)];
        }
        for (int i = 0; i < N; i++) im[size_t(i)] = -im[size_t(i)];
        fft(re, im);
        std::vector<float> t(size_t(N + 1), 0.0f);
        real peak = 0;
        for (int i = 0; i < N; i++) { t[size_t(i)] = float(re[size_t(i)]); peak = std::max(peak, std::fabs(re[size_t(i)])); }
        if (peak > 0) for (int i = 0; i < N; i++) t[size_t(i)] = float(real(t[size_t(i)]) / peak);
        t[size_t(N)] = t[0];
        tbl.levels[size_t(L)] = std::move(t);
    }
    return tbl;
}

inline int mipFor(real inc) {
    const real maxH = 0.5 / std::max(inc, 1e-9);
    int L = 0; while (L < kMipLevels - 1 && kTableSize / 2 / std::pow(2.0, L) > maxH) L++;
    return L;
}
inline real readTable(const Table& t, int L, real ph) {
    const std::vector<float>& v = t.levels[size_t(L)];
    const real x = ph * kTableSize, fi = std::floor(x), f = x - fi; const size_t i = size_t(fi);
    return v[i] + (real(v[i + 1]) - v[i]) * f;
}

constexpr int kTableCount = 16;
inline const char* const kTableNames[kTableCount] = { "sine", "soft", "triangle", "flute", "organ", "hollow", "clarinet", "vowel ah", "vowel ee", "saw", "square", "pulse 25", "nasal", "reed", "glass", "buzz" };

/** The sixteen recipes of dsp.js, harmonic k from 1. */
inline real recipe(int which, int k) {
    const real K = k;
    auto sq = [](real x) { return x * x; };
    switch (which) {
        case 0: return k == 1 ? 1 : 0;
        case 1: return k <= 4 ? 1 / (K * K) : 0;
        case 2: return k % 2 ? 1 / (K * K) : 0;
        case 3: return k == 1 ? 1 : k == 2 ? 0.35 : k == 3 ? 0.18 : k <= 8 ? 0.04 / K : 0;
        case 4: switch (k) { case 1: return 1; case 2: return 0.7; case 3: return 0.5; case 4: return 0.4; case 6: return 0.25; case 8: return 0.3; case 16: return 0.12; default: return 0; }
        case 5: return k % 2 ? 1 / K : 0.08 / K;
        case 6: return (k % 2 ? 1 / std::pow(K, 0.9) : 0.02) * std::exp(-K / 20);
        case 7: return std::exp(-sq((K * 110 - 700) / 260)) + 0.6 * std::exp(-sq((K * 110 - 1150) / 300)) + 0.2 / K;
        case 8: return std::exp(-sq((K * 110 - 300) / 120)) + 0.5 * std::exp(-sq((K * 110 - 2300) / 400)) + 0.1 / K;
        case 9: return 1 / K;
        case 10: return k % 2 ? 1 / K : 0;
        case 11: return std::fabs(std::sin((kPi * K) / 4)) / K;
        case 12: return (1 / K) * (1 + 2 * std::exp(-sq((K - 7) / 2.5)));
        case 13: return (1 / std::pow(K, 0.7)) * (k % 3 == 0 ? 0.4 : 1);
        case 14: return k == 1 ? 1 : k % 5 == 0 ? 0.5 / std::sqrt(K) : k % 7 == 0 ? 0.35 / std::sqrt(K) : 0;
        default: return 1 / std::pow(K, 0.5);
    }
}

inline std::vector<Table>& builtinTables() {
    static std::vector<Table> tables = [] {
        std::vector<Table> t;
        for (int w = 0; w < kTableCount; w++) { std::vector<real> amps(256); for (int k = 1; k <= 256; k++) amps[size_t(k - 1)] = recipe(w, k); t.push_back(buildTable(amps)); }
        return t;
    }();
    return tables;
}

/** Recordings for PCM and granular: one zone per sample. */
struct Zone {
    std::vector<float> data;
    real sampleRate = 44100, root = 60, loopStart = -1, loopEnd = -1;
    int lo = 0, hi = 127, velLo = 0, velHi = 127;
};
/** What an engine plays from: recordings (PCM, granular), or a fieldwork::Study for the study engine (MenagerieBorrowed.hpp). */
struct Assets { std::vector<Zone> zones; const void* study = nullptr; };

/** How long the made-here sample is (PCM and granular with no recordings): the page's 2 s. */
#ifndef MENAGERIE_FALLBACK_SECONDS
#define MENAGERIE_FALLBACK_SECONDS 2
#endif
inline const Zone& fallbackSample() {
    static Zone z = [] {
        Zone s; const int sr = 44100, n = int(sr * MENAGERIE_FALLBACK_SECONDS); s.data.assign(size_t(n), 0.0f);
        const real f = midiToHz(60);
        for (int k = 1; k <= 24; k++) {
            const real a = (k % 2 ? 1.0 : 0.5) / k, t60 = 2.5 / std::pow(real(k), 0.6), stretch = 1 + 0.0004 * k * k;
            for (int i = 0; i < n; i++) s.data[size_t(i)] = float(s.data[size_t(i)] + a * std::sin((kTau * f * k * stretch * i) / sr) * std::exp((-6.9 * i) / (t60 * sr)));
        }
        real m = 0; for (float v : s.data) m = std::max(m, real(std::fabs(v)));
        for (auto& v : s.data) v = float(real(v) / m);
        s.sampleRate = sr; s.root = 60;
        return s;
    }();
    return z;
}

/** Build every table and the made-here sample now (off the audio thread). */
inline void prepare() { builtinTables(); fallbackSample(); }

// ── The voice contract (engine.js) ───────────────────────────────────────────

/** What a voice hears besides its note. kPress, kMod: 0–1; kBend: semitones. kBreath: a breath controller's breath,
 *  0–1, or -1 while none has spoken (MenageriePlayer.hpp sends it; Host never does). An engine that is blown (WindCore)
 *  plays from it; the others ignore it and hear breath, as before, through kPress and the player's loudness. */
enum Expr { kPress, kMod, kBend, kBreath };

struct Voice {
    virtual ~Voice() = default;
    virtual void setParams(const real* p) = 0;
    virtual void setAssets(const Assets*) {}
    virtual void noteOn(real note, real vel, bool legato) = 0;
    virtual void noteOff() = 0;
    virtual void setExpr(int which, real v) = 0;
    virtual bool active() const = 0;
    virtual bool isOn() const = 0;
    virtual void render(float* out, int from, int to) = 0;
};

/** BaseVoice: the loudness envelope, velocity and the expressions. amp: index of "attack" (or -1); vel: index of "velocity". */
struct BaseVoice : Voice {
    real sr; Env env; real note = 60, vel = 0.8, gain = 1, press = 0, mod = 0, bend = 0; const real* p = nullptr; bool on = false;
    int iAmp, iVel;
    BaseVoice(real rate, int amp, int velIndex) : sr(rate), iAmp(amp), iVel(velIndex) { env.init(rate); }
    void setParams(const real* params) override { p = params; if (iAmp >= 0) env.set(p[iAmp], p[iAmp + 1], p[iAmp + 2], p[iAmp + 3]); }
    real velGain(real v) const { const real s = iVel >= 0 ? p[iVel] : 0.6; return (1 - s) + s * std::pow(v, 1.5); }
    virtual void strike() {}
    void noteOn(real n, real v, bool legato) override { note = n; vel = v; on = true; if (!legato) { gain = velGain(v); env.gate(true, true); strike(); } }
    void noteOff() override { on = false; env.gate(false); }
    void setExpr(int which, real v) override { if (which == kPress) press = v; else if (which == kMod) mod = v; else if (which == kBend) bend = v; }
    real pitch() const { return note + bend; }
    bool active() const override { return !env.idle(); }
    bool isOn() const override { return on; }
};

// ── Engines ──────────────────────────────────────────────────────────────────

namespace engines {

struct Subtractive : BaseVoice {
    using P = subtractive::P;
    BlepOsc o1, o2, so; Svf f; Decay fe; Rng rng{ 7 };
    explicit Subtractive(real rate) : BaseVoice(rate, P::attack, P::velocity) { f.init(rate); fe.sr = rate; }
    void setParams(const real* q) override { BaseVoice::setParams(q); fe.set(p[P::fdecay] * 3); }
    void strike() override { fe.strike(1); }
    void render(float* out, int from, int to) override {
        const real hz = midiToHz(pitch());
        const real i1 = hz / sr, i2 = (hz * std::pow(2.0, p[P::detune] / 12)) / sr, i3 = hz / 2 / sr;
        const real base = p[P::cutoff] * std::pow(hz / 261.6, p[P::keytrack]);
        const real g = gain, dr = 1 + p[P::drive] * 6, norm = 1 / (1 + p[P::osc2] + p[P::sub]);
        for (int i = from; i < to; i++) {
            if ((i & 15) == 0) {
                const real oct = p[P::envAmount] * fe.v * (0.4 + 0.6 * vel) + press * 1.5 + mod;
                f.set(base * std::pow(2.0, oct), p[P::resonance]);
            }
            fe.next();
            real x = (o1.next(i1, p[P::shape], p[P::width]) + p[P::osc2] * o2.next(i2, p[P::shape], p[P::width]) + p[P::sub] * so.next(i3, 1, 0.5)) * norm;
            x += p[P::noise] * rng.noise();
            real y = f.run(x);
            if (p[P::drive] > 0) y = std::tanh(y * dr) / std::tanh(dr);
            out[i] += y * env.next() * g * 0.7;
        }
    }
};

struct Algorithm { int carriers[4]; int carrierCount; int mods[4][3]; int modCount[4]; };
inline const Algorithm kAlgorithms[8] = {
    { { 0 }, 1, { { 1 }, { 2 }, { 3 }, {} }, { 1, 1, 1, 0 } },
    { { 0 }, 1, { { 1 }, { 2, 3 }, {}, {} }, { 1, 2, 0, 0 } },
    { { 0 }, 1, { { 1, 2 }, {}, { 3 }, {} }, { 2, 0, 1, 0 } },
    { { 0 }, 1, { { 1, 2, 3 }, {}, {}, {} }, { 3, 0, 0, 0 } },
    { { 0, 2 }, 2, { { 1 }, {}, { 3 }, {} }, { 1, 0, 1, 0 } },
    { { 0, 1, 2 }, 3, { { 3 }, { 3 }, { 3 }, {} }, { 1, 1, 1, 0 } },
    { { 0, 1, 2 }, 3, { { 3 }, {}, {}, {} }, { 1, 0, 0, 0 } },
    { { 0, 1, 2, 3 }, 4, { {}, {}, {}, {} }, { 0, 0, 0, 0 } },
};

struct Fm : BaseVoice {
    using P = fm::P;
    real ph[4] = {}, y[4] = {}, fb[2] = {}; Decay me[3]; const Algorithm* alg = &kAlgorithms[0];
    explicit Fm(real rate) : BaseVoice(rate, P::attack, P::velocity) { for (auto& e : me) e.sr = rate; }
    static real index(real l) { return 8 * l * l; }
    void setParams(const real* q) override {
        BaseVoice::setParams(q); me[0].set(p[P::d2]); me[1].set(p[P::d3]); me[2].set(p[P::d4]);
        const int a = int(p[P::algorithm]); alg = &kAlgorithms[(a >= 0 && a < 8) ? a : 0];
    }
    void strike() override { for (auto& e : me) e.strike(1); for (real& x : ph) x = 0; }
    void render(float* out, int from, int to) override {
        const real hz = midiToHz(pitch());
        const real r[4] = { p[P::r1], p[P::r2], p[P::r3], p[P::r4] };
        real inc[4]; for (int k = 0; k < 4; k++) inc[k] = (hz * (k == 0 ? r[k] : r[k] * p[P::r1])) / sr;
        const real vb = (1 - p[P::velIndex]) + p[P::velIndex] * vel * 1.4, boost = 1 + press * 0.8 + mod * 0.5;
        const real ix[4] = { 0, index(p[P::l2]), index(p[P::l3]), index(p[P::l4]) };
        const real ms = p[P::modSustain], cg = 1.0 / alg->carrierCount;
        bool isCarrier[4] = {}; for (int c = 0; c < alg->carrierCount; c++) isCarrier[alg->carriers[c]] = true;
        for (int i = from; i < to; i++) {
            real lvl[4] = { 1, 0, 0, 0 };
            for (int k = 1; k < 4; k++) lvl[k] = isCarrier[k] ? std::min(1.0, ix[k] * 0.5 + 0.2) : ix[k] * (ms + (1 - ms) * me[k - 1].next()) * vb * boost;
            for (int k = 3; k >= 0; k--) {
                real pm = 0;
                for (int m = 0; m < alg->modCount[k]; m++) pm += y[alg->mods[k][m]];
                if (k == 3) pm += p[P::feedback] * 1.6 * (fb[0] + fb[1]) * 0.5;
                const real s = std::sin(kTau * ph[k] + pm);
                if (k == 3) { fb[1] = fb[0]; fb[0] = s; }
                y[k] = s * (isCarrier[k] ? 1 : lvl[k]);
                ph[k] += inc[k]; if (ph[k] >= 1) ph[k] -= 1;
            }
            real x = 0;
            for (int c = 0; c < alg->carrierCount; c++) { const int cc = alg->carriers[c]; x += y[cc] * (cc == 0 ? 1 : lvl[cc]); }
            out[i] += x * cg * env.next() * gain * 0.6;
        }
    }
};

struct Additive : BaseVoice {
    using P = additive::P;
    static constexpr int N = 48;
    real ph[N] = {}, fade[N] = {}, drift[N] = {}; Rng rng{ 11 };
    // What render() works out from the settings and the pitch, kept until either changes (the player calls render
    // every 64 samples; working these out costs as much as the partials themselves).
    real lvC[N] = {}, incC[N] = {}, k60C[N] = {}, keyF0 = -1, keyBright = -1; int topC = 0; unsigned fSet = 0, keySet = ~0u;
    // the phasors render() turns, kept here rather than on the stack (a board's audio task has little of it)
    real sn[N] = {}, cs[N] = {}, rc[N] = {}, rs[N] = {}, step[N] = {};
    explicit Additive(real rate) : BaseVoice(rate, P::attack, P::velocity) {}
    void setParams(const real* q) override { BaseVoice::setParams(q); ++fSet; }
    void strike() override { for (int k = 0; k < N; k++) fade[k] = 1; for (int k = 0; k < N; k++) ph[k] = rng.next(); }
    static void levels(const real* p, real f0, real* out) {
        for (int k = 1; k <= N; k++) {
            real a = std::pow(10.0, (p[P::tilt] * std::log2(real(k))) / 20);
            const bool odd = k % 2 == 1;
            if (k > 1) a *= odd ? std::min(1.0, 1 + p[P::oddEven]) : std::min(1.0, 1 - p[P::oddEven]);
            const real oct = std::log2((k * f0) / p[P::formant]) / p[P::formantWidth];
            a *= std::pow(10.0, (p[P::formantGain] * std::exp(-oct * oct)) / 20);
            const real lim = p[P::partials] - k + 1; a *= lim >= 1 ? 1 : std::max(0.0, lim);
            out[k - 1] = a;
        }
        real s = 0; for (int k = 0; k < N; k++) s += out[k] * out[k];
        const real norm = 1 / std::sqrt(s != 0 ? s : 1);
        for (int k = 0; k < N; k++) out[k] *= norm;
    }
    void render(float* out, int from, int to) override {
        const real f0 = midiToHz(pitch());
        const real bright = 1 + press * 0.5 + mod * 0.3;
        if (f0 != keyF0 || bright != keyBright || fSet != keySet) {
            keyF0 = f0; keyBright = bright; keySet = fSet;
            real lv[N]; levels(p, f0, lv);
            const real B = 0.0012 * p[P::stretch] * p[P::stretch];
            topC = 0;
            for (int k = 1; k <= N; k++) {
                const real f = k * f0 * std::sqrt(1 + B * k * k);
                if (f > sr * 0.45 || lv[k - 1] < 1e-5) break;
                topC = k; incC[k - 1] = f / sr;
                const real t60 = std::max(0.03, p[P::decay] / (1 + p[P::upperFade] * 6 * std::log2(real(k))));
                k60C[k - 1] = k == 1 || p[P::upperFade] == 0 ? 1 : std::exp(-6.9 / (t60 * sr));
                lvC[k - 1] = lv[k - 1] * std::pow(bright, std::log2(real(k)));
            }
        }
        const int top = topC;
        for (int k = 0; k < top; k++) drift[k] += (rng.noise() * 0.5 - drift[k]) * 0.05;
        // Each partial as a rotating phasor: its sine and cosine from its phase once per call, then turned by its
        // step each sample (the page calls Math.sin each sample; the two agree to about 1e-12).
        for (int k = 0; k < top; k++) {
            step[k] = incC[k] * (1 + p[P::shimmer] * 0.0015 * drift[k]);
            sn[k] = std::sin(kTau * ph[k]); cs[k] = std::cos(kTau * ph[k]);
            rc[k] = std::cos(kTau * step[k]); rs[k] = std::sin(kTau * step[k]);
        }
        const real g = gain * 0.5;
        for (int i = from; i < to; i++) {
            real x = 0;
            for (int k = 0; k < top; k++) {
                x += sn[k] * lvC[k] * fade[k];
                fade[k] *= k60C[k];
                const real s2 = sn[k] * rc[k] + cs[k] * rs[k];
                cs[k] = cs[k] * rc[k] - sn[k] * rs[k]; sn[k] = s2;
                ph[k] += step[k]; if (ph[k] >= 1) ph[k] -= 1;
            }
            out[i] += x * env.next() * g;
        }
    }
};
struct TableReader {
    real ph = 0, lastInc = -1; int lastL = 0;   // the mip level for the last step (mipFor costs several pow calls)
    real next(real inc, real pos) {
        const auto& t = builtinTables();
        if (inc != lastInc) { lastInc = inc; lastL = mipFor(inc); }
        const int L = lastL;
        const int i = int(clampd(std::floor(pos), 0, real(t.size() - 1))); const real f = pos - i;
        real y = readTable(t[size_t(i)], L, ph);
        if (f > 1e-4 && size_t(i + 1) < t.size()) y += (readTable(t[size_t(i + 1)], L, ph) - y) * f;
        ph += inc; if (ph >= 1) ph -= 1;
        return y;
    }
};

struct Wavetable : BaseVoice {
    using P = wavetable::P;
    TableReader a, b; Decay sw; Svf f; real lfo = 0;
    explicit Wavetable(real rate) : BaseVoice(rate, P::attack, P::velocity) { b.ph = 0.37; sw.sr = rate; f.init(rate); }
    void setParams(const real* q) override { BaseVoice::setParams(q); sw.set(p[P::sweepTime] * 3); }
    void strike() override { sw.strike(1); }
    void render(float* out, int from, int to) override {
        const real last = kTableCount - 1, hz = midiToHz(pitch()), inc = hz / sr;
        const real det = std::pow(2.0, p[P::unison] / 1200); const bool mix = p[P::unison] > 0.5;
        const real base = p[P::position] + p[P::velPos] * (vel - 0.6) + press * 3 + mod * 2;
        f.set(p[P::cutoff] * (1 + press), p[P::resonance]);
        const real lfoInc = p[P::lfoRate] / sr;
        for (int i = from; i < to; i++) {
            lfo += lfoInc; if (lfo >= 1) lfo -= 1;
            const real pos = clampd(base + p[P::sweep] * (1 - sw.next()) + p[P::lfoDepth] * std::sin(2 * kPi * lfo), 0, last);
            real y = a.next(inc, pos);
            if (mix) y = (y + b.next(inc * det, pos)) * 0.6;
            out[i] += f.run(y) * env.next() * gain * 0.5;
        }
    }
};

struct Wavesequence : BaseVoice {
    using P = wavesequence::P;
    TableReader r; Svf f; real t = 0; int seq[8] = {};
    explicit Wavesequence(real rate) : BaseVoice(rate, P::attack, P::velocity) { f.init(rate); }
    void setParams(const real* q) override {
        BaseVoice::setParams(q);
        for (int j = 0; j < int(p[P::steps]) && j < 8; j++) seq[j] = ((int(p[P::start]) + j * int(p[P::stride])) % kTableCount + kTableCount) % kTableCount;
    }
    void strike() override { t = 0; }
    int placeAt(real steps) const {
        const real n = p[P::steps];
        if (p[P::loop] == 0) return int(std::min(steps, n - 1));
        if (p[P::loop] == 1) return int(std::fmod(steps, n));
        const real per = 2 * (n - 1) != 0 ? 2 * (n - 1) : 1, m = std::fmod(steps, per); return int(m < n - 1 ? m : per - m);
    }
    void render(float* out, int from, int to) override {
        const real inc = midiToHz(pitch()) / sr;
        const real rate = p[P::rate] * (1 + p[P::velRate] * (vel - 0.5) * 2) * (1 + mod) / sr;
        f.set(p[P::cutoff] * (1 + press * 2), p[P::resonance]);
        const real sharp = 1 / std::max(0.02, p[P::glide]);
        for (int i = from; i < to; i++) {
            t += rate;
            const real whole = std::floor(t), frac = t - whole;
            const int a = seq[placeAt(whole)], b = seq[placeAt(whole + 1)];
            const real blend = p[P::loop] == 0 && whole >= p[P::steps] - 1 ? 0 : std::min(1.0, std::max(0.0, (frac - (1 - 1 / sharp)) * sharp));
            const real ph = r.ph;
            const real ya = r.next(inc, a);
            real y = ya;
            if (blend > 0 && b != a) { const real keep = r.ph; r.ph = ph; const real yb = r.next(inc, b); r.ph = keep; y = ya + (yb - ya) * blend; }
            out[i] += f.run(y) * env.next() * gain * 0.5;
        }
    }
};

struct Vector : BaseVoice {
    using P = vector::P;
    TableReader r[4]; Decay path; Svf f; real lfo = 0;
    explicit Vector(real rate) : BaseVoice(rate, P::attack, P::velocity) { for (int k = 0; k < 4; k++) r[k].ph = k * 0.25; path.sr = rate; f.init(rate); }
    void setParams(const real* q) override { BaseVoice::setParams(q); path.set(p[P::pathTime] * 3); }
    void strike() override { path.strike(1); }
    void render(float* out, int from, int to) override {
        const real inc = midiToHz(pitch()) / sr, idx[4] = { p[P::a], p[P::b], p[P::c], p[P::d] };
        f.set(p[P::cutoff], p[P::resonance]);
        const real lfoInc = p[P::orbitRate] / sr;
        for (int i = from; i < to; i++) {
            const real along = 1 - path.next();
            lfo += lfoInc; if (lfo >= 1) lfo -= 1;
            const real x = clampd(p[P::x] + p[P::pathX] * along + p[P::orbit] * std::cos(2 * kPi * lfo) + mod * 0.5, 0, 1);
            const real yy = clampd(p[P::y] + p[P::pathY] * along + p[P::orbit] * std::sin(2 * kPi * lfo) + press * 0.5, 0, 1);
            const real w[4] = { (1 - x) * (1 - yy), x * (1 - yy), (1 - x) * yy, x * yy };
            real s = 0; for (int k = 0; k < 4; k++) s += r[k].next(inc, idx[k]) * w[k];
            out[i] += f.run(s) * env.next() * gain * 0.55;
        }
    }
};

inline real pdWave(int wave, real ph, real d) {
    const real knee = 0.5 - 0.49 * d;
    auto warp = [knee](real x) { return x < knee ? (x * 0.5) / knee : 0.5 + ((x - knee) * 0.5) / (1 - knee); };
    switch (wave) {
        case 0: return -std::cos(kTau * warp(ph));
        case 1: { const real half = std::fmod(ph * 2, 1.0); const real w = warp(half); return std::cos(kPi * w) * (ph < 0.5 ? 1 : -1); }
        case 2: { const real k2 = 1 - 0.95 * d; return ph < k2 ? -std::cos((kTau * ph) / k2) : -1; }
        case 3: return (1 - ph) * std::cos(kTau * ph * (1 + d * 14)) * 1.2;
        default: { const real win = ph < 0.5 ? 2 * ph : 2 - 2 * ph; return win * std::cos(kTau * ph * (1 + d * 14)) * 1.2; }
    }
}

struct PhaseDist : BaseVoice {
    using P = phasedist::P;
    real ph = 0, ph2 = 0.3; Decay de;
    explicit PhaseDist(real rate) : BaseVoice(rate, P::attack, P::velocity) { de.sr = rate; }
    void setParams(const real* q) override { BaseVoice::setParams(q); de.set(p[P::dcwTime] * 3); }
    void strike() override { de.strike(1); }
    void render(float* out, int from, int to) override {
        const real hz = midiToHz(pitch()), inc = hz / sr, inc2 = inc * std::pow(2.0, p[P::detune] / 1200);
        const real guard = std::min(1.0, 1800 / hz);
        for (int i = from; i < to; i++) {
            const real d = std::min(1.0, (p[P::dcw] + p[P::dcwEnv] * de.next() * vel + press * 0.4 + mod * 0.3) * guard);
            real y = pdWave(int(p[P::wave]), ph, d);
            if (p[P::line2] > 0) y = (y + p[P::line2] * pdWave(int(p[P::line2Wave]), ph2, d)) / (1 + p[P::line2]);
            ph += inc; if (ph >= 1) ph -= 1;
            ph2 += inc2; if (ph2 >= 1) ph2 -= 1;
            out[i] += y * env.next() * gain * 0.5;
        }
    }
};

inline real fold(real x, real g, real off) { return std::sin((kPi / 2) * (x * g + off)); }

struct Wavefold : BaseVoice {
    using P = wavefold::P;
    real ph = 0, mph = 0; Decay fe; Svf lpg;
    explicit Wavefold(real rate) : BaseVoice(rate, P::attack, P::velocity) { fe.sr = rate; lpg.init(rate); }
    void setParams(const real* q) override { BaseVoice::setParams(q); fe.set(p[P::foldTime] * 3); }
    void strike() override { fe.strike(1); }
    void render(float* out, int from, int to) override {
        const real hz = midiToHz(pitch()), inc = hz / sr, minc = inc * p[P::modRatio];
        const real nyqGuard = std::min(1.0, 2500 / hz);
        for (int i = from; i < to; i++) {
            const real e = env.next();
            const real fev = fe.next() * vel;
            const real g = (1 + (p[P::fold] + p[P::foldEnv] * fev + press * 0.5 + mod * 0.3) * 9 * nyqGuard);
            const real m = std::sin(kTau * mph) * p[P::modIndex] * 4;
            const real s = std::sin(kTau * ph + m);
            const real tri = (2 / kPi) * std::asin(s);
            const real x = s + (tri - s) * p[P::triangle];
            real y = fold(x, g, p[P::symmetry] * 0.5) - fold(0, g, p[P::symmetry] * 0.5) * 0.5;
            if ((i & 15) == 0) { const real q = (1 - p[P::gate] + p[P::gate] * e); lpg.set(std::min(sr * 0.45, 80 + 18000 * (q * q)), p[P::gateRes]); }
            y = lpg.run(y);
            ph += inc; if (ph >= 1) ph -= 1;
            mph += minc; if (mph >= 1) mph -= 1;
            out[i] += y * e * gain * 0.5;
        }
    }
};

inline const real kVowels[5][3] = { { 730, 1090, 2440 }, { 530, 1840, 2480 }, { 270, 2290, 3010 }, { 570, 840, 2410 }, { 300, 870, 2240 } };

struct Formant : BaseVoice {
    using P = formant::P;
    BlepOsc o; Svf bp[3]; Rng rng{ 13 }; real vib = 0, t = 0;
    explicit Formant(real rate) : BaseVoice(rate, P::attack, P::velocity) { for (auto& b : bp) b.init(rate); }
    void strike() override { t = 0; }
    static void formantsAt(real v, real* out) {
        v = clampd(v, 0, 4); const int i = std::min(3, int(std::floor(v))); const real f = v - i;
        for (int k = 0; k < 3; k++) out[k] = kVowels[i][k] + (kVowels[i + 1][k] - kVowels[i][k]) * f;
    }
    void render(float* out, int from, int to) override {
        const real vibInc = p[P::vibRate] / sr, gains[3] = { 1, 0.5, 0.25 };
        for (int i = from; i < to; i++) {
            if ((i & 31) == 0) {
                const real move = p[P::vowelEnv] * std::exp(-t / p[P::vowelTime]);
                real fs[3]; formantsAt(p[P::vowel] + p[P::vowelEnv] - move + mod * 2, fs);
                for (int k = 0; k < 3; k++) bp[k].set(fs[k] * p[P::shift], p[P::width]);
            }
            t += 1 / sr;
            vib += vibInc; if (vib >= 1) vib -= 1;
            const real v = 1 + std::sin(2 * kPi * vib) * p[P::vibrato] * 0.008 * std::min(1.0, t * 2);
            const real inc = (midiToHz(pitch()) * v) / sr;
            const real src = o.next(inc, p[P::buzz], 0.1 + 0.3 * (1 - p[P::buzz])) * (1 - p[P::breathy]) + rng.noise() * p[P::breathy] * 1.5;
            real y = 0;
            for (int k = 0; k < 3; k++) { bp[k].run(src); y += bp[k].bp * gains[k]; }
            out[i] += y * env.next() * gain * (0.6 + press * 0.4);
        }
    }
};

struct Karplus : BaseVoice {
    using P = karplus::P;
    Delay d; OnePole ex; AllPass1 ap[2]; Rng rng{ 3 }; Svf b1, b2; real level = 0, y1 = 0; std::vector<float> raw, burst; int burstLen = 0, k = 0;
    explicit Karplus(real rate) : BaseVoice(rate, -1, P::velocity) {
        d.init(int(std::ceil(rate / 20)) + 8); b1.init(rate); b2.init(rate);
        raw.assign(size_t(std::ceil(rate / 8)) + 2, 0.0f); burst.assign(raw.size(), 0.0f);
    }
    void setParams(const real* q) override { p = q; b1.set(p[P::bodyHz], 0.7); b2.set(p[P::bodyHz] * 4.3, 0.6); }
    void noteOn(real n, real v, bool legato) override { note = n; vel = v; on = true; if (legato) return; gain = velGain(v); level = 1; strike(); }
    void noteOff() override { on = false; }
    bool active() const override { return level > 1e-4 || on; }
    void strike() override {
        const int n = std::min(int(raw.size()), std::max(2, int(jsRound(sr / midiToHz(pitch())))));
        const real h = p[P::hardness] * (0.5 + vel * 0.5);
        ex.setHz(400 + (h * h) * 12000, sr);
        const int off = std::max(1, int(jsRound(p[P::pick] * n)));
        for (int i = 0; i < n; i++) raw[size_t(i)] = float(ex.run(rng.noise()));
        for (int i = 0; i < n; i++) burst[size_t(i)] = float(real(raw[size_t(i)]) - (i >= off ? real(raw[size_t(i - off)]) : 0));
        real m = 0; for (int i = 0; i < n; i++) m += burst[size_t(i)]; m /= n;
        for (int i = 0; i < n; i++) burst[size_t(i)] = float(burst[size_t(i)] - m);
        burstLen = n; k = 0;
    }
    void render(float* out, int from, int to) override {
        const real f0 = midiToHz(pitch()), w = (2 * kPi * f0) / sr;
        const real c = clampd(0.05 + p[P::bright] * 0.94 + press * 0.05, 0.02, 0.999), a = 1 - c;
        const real lpDelay = std::atan2(a * std::sin(w), 1 - a * std::cos(w)) / w;
        const real apA = -0.6 * p[P::stretch], apDelay = (1 - apA) / (1 + apA);
        for (auto& x : ap) x.a = apA;
        const real len = clampd(sr / f0 - lpDelay - (p[P::stretch] > 0 ? 2 * apDelay : 0), 2, d.size() - 4);
        const real tripGain = std::pow(10.0, -3 / (p[P::t60] * f0)), relGain = std::pow(10.0, -3 / (p[P::release] * f0));
        const real loss = on ? tripGain : std::min(tripGain, relGain);
        for (int i = from; i < to; i++) {
            real x = 0;
            if (k < burstLen) x = burst[size_t(k++)];
            real y = d.read(len);
            y = c * y + a * y1; y1 = y;
            if (p[P::stretch] > 0) y = ap[1].run(ap[0].run(y));
            y *= loss;
            d.write(y + x);
            b1.run(y); b2.run(y);
            const real s = y + p[P::body] * (b1.bp * 1.2 + b2.bp * 0.6);
            level = level * 0.999 + std::fabs(y) * 0.001;
            out[i] += s * gain * 0.8;
        }
    }
};

struct Material { const real* modes; int count; };
inline const real kString[24] = { 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24 };
inline const real kBar[9] = { 1, 2.756, 5.404, 8.933, 13.344, 18.64, 24.81, 31.87, 39.81 };
inline const real kMarimba[7] = { 1, 3.99, 9.2, 10.2, 15.0, 21.4, 27.2 };
inline const real kBell[12] = { 0.5, 1, 1.19, 1.5, 2.0, 2.51, 2.66, 3.01, 4.0, 4.24, 5.42, 6.0 };
inline const real kPlate[12] = { 1, 2.5, 4, 5, 6.5, 8.5, 9, 10, 12.5, 13, 16, 17 };
inline const real kSkin[12] = { 1, 1.594, 2.136, 2.296, 2.653, 2.918, 3.156, 3.501, 3.6, 4.06, 4.15, 4.6 };
inline const real kBowl[6] = { 1, 2.32, 4.25, 6.63, 9.38, 12.5 };
inline const real kPipe[12] = { 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23 };
inline const Material kMaterials[8] = { { kString, 24 }, { kBar, 9 }, { kMarimba, 7 }, { kBell, 12 }, { kPlate, 12 }, { kSkin, 12 }, { kBowl, 6 }, { kPipe, 12 } };

struct Modal : BaseVoice {
    using P = modal::P;
    int n = 0; real c1[24] = {}, c2[24] = {}, amp[24] = {}, my1[24] = {}, my2[24] = {}; Rng rng{ 5 }; int mallet = 0, malletLen = 1; OnePole noiseLp; real level = 0;
    explicit Modal(real rate) : BaseVoice(rate, -1, P::velocity) {}
    void setParams(const real* q) override { p = q; }
    void noteOn(real nn, real v, bool legato) override { note = nn; vel = v; on = true; if (!legato) { gain = velGain(v); mallet = 0; level = 1; } }
    void noteOff() override { on = false; }
    bool active() const override { return on || level > 1e-4; }
    void setup() {
        const real f0 = midiToHz(pitch()); const int mi = int(p[P::material]);
        const Material& mat = kMaterials[(mi >= 0 && mi < 8) ? mi : 1];
        const real relT = on ? INFINITY : p[P::release];
        int cnt = 0;
        for (int k = 0; k < mat.count && cnt < 24; k++) {
            const real ratio = 1 + (mat.modes[k] - 1) * p[P::spread], f = f0 * ratio;
            if (f > sr * 0.45 || f < 20) continue;
            const real t60 = std::min(relT, p[P::t60] / (1 + p[P::damping] * 4 * std::log2(std::max(1.0, ratio))));
            const real r = std::pow(10.0, -3 / (std::max(0.005, t60) * sr)), w = (2 * kPi * f) / sr;
            c1[cnt] = 2 * r * std::cos(w); c2[cnt] = -r * r;
            const real where = std::fabs(std::sin(kPi * (k + 1) * p[P::position]));
            amp[cnt] = std::pow(10.0, (p[P::bright] * std::log2(std::max(1.0, ratio))) / 20) * (0.25 + 0.75 * where) * std::sin(w) * (1 - r * r) * 40;
            cnt++;
        }
        n = cnt;
        const real hard = p[P::hardness] * (0.6 + 0.4 * vel);
        malletLen = std::max(2, int(jsRound(sr * (0.004 - 0.0037 * hard))));
        noiseLp.setHz(500 + hard * 8000, sr);
    }
    void render(float* out, int from, int to) override {
        setup();
        const real bow = (p[P::bow] + press * 0.6) * (on ? 1 : 0);
        for (int i = from; i < to; i++) {
            real x = 0;
            if (mallet < malletLen) { x = 0.5 - 0.5 * std::cos((2 * kPi * mallet) / malletLen); mallet++; x += p[P::noise] * rng.noise() * x; }
            if (bow > 0) x += bow * 0.02 * noiseLp.run(rng.noise());
            real s = 0;
            for (int k = 0; k < n; k++) {
                const real y = c1[k] * my1[k] + c2[k] * my2[k] + x * amp[k];
                my2[k] = my1[k]; my1[k] = y; s += y;
            }
            level = level * 0.999 + std::fabs(s) * 0.001;
            out[i] += s * gain * 1.6;
        }
    }
};

struct Waveguide : BaseVoice {
    using P = waveguide::P;
    Delay bore, jet; OnePole lp; real dc = 0, dcx = 0, vib = 0, out1 = 0; Rng rng{ 9 };
    explicit Waveguide(real rate) : BaseVoice(rate, P::attack, P::velocity) { bore.init(int(std::ceil(rate / 20)) + 8); jet.init(int(std::ceil(rate / 20)) + 8); }
    void strike() override { bore.clear(); jet.clear(); lp.y = 0; }
    void render(float* out, int from, int to) override {
        const bool isJet = p[P::mouth] >= 1;
        lp.setHz(1500 + (p[P::loss] * p[P::loss]) * 9000, sr);
        const real w0 = (2 * kPi * midiToHz(pitch())) / sr, a = 1 - lp.c;
        const real lpDelay = std::atan2(a * std::sin(w0), 1 - a * std::cos(w0)) / w0;
        const real breathBase = clampd(p[P::breath] * (1 - p[P::velBreath] + p[P::velBreath] * (0.5 + vel)) + press * 0.3, 0, 1.4);
        const real vibInc = p[P::vibRate] / sr;
        for (int i = from; i < to; i++) {
            vib += vibInc; if (vib >= 1) vib -= 1;
            const real v = std::sin(2 * kPi * vib) * (p[P::vibrato] * 0.006 + mod * 0.01);
            const real f0 = midiToHz(pitch()) * (1 + v);
            const real e = env.next();
            const real breath = breathBase * e;
            const real air = breath * (1 + p[P::noise] * 0.25 * rng.noise());
            real y;
            if (!isJet) {
                const real len = clampd(sr / f0 / 2 - lpDelay, 2, bore.size() - 4);
                const real back = -0.95 * lp.run(bore.read(len));
                const real diff = back - air * 0.7;
                const real slope = -0.2 - p[P::stiffness] * 0.4, offset = 0.55 + p[P::aperture] * 0.3;
                const real refl = clampd(offset + slope * diff, -1, 1);
                bore.write(air * 0.7 + diff * refl);
                y = bore.read(len);
            } else {
                const real len = clampd(sr / (f0 * 2 / 3) - lpDelay + 1.2, 4, bore.size() - 4);
                real temp = -lp.run(bore.read(len));
                const real dd = temp - dcx + 0.995 * dc; dcx = temp; dc = dd; temp = dd;
                real pd = air - 0.5 * temp;
                jet.write(pd);
                pd = jet.read(clampd(len * (0.2 + p[P::aperture] * 0.3), 2, jet.size() - 4));
                const real g = 1 + p[P::stiffness];
                real j = pd * g; j = clampd(j * (j * j - 1), -1, 1);
                bore.write(j + 0.5 * temp);
                y = bore.read(len);
            }
            const real hp = y - out1 * 0.6; out1 = y;
            out[i] += hp * gain * (isJet ? 0.6 : 2.4);
        }
    }
};

// ── Recordings: PCM and granular (samples.js) ────────────────────────────────

inline const Zone& pickZone(const Assets* a, real note, real vel) {
    const std::vector<Zone>* list = (a && !a->zones.empty()) ? &a->zones : nullptr;
    const int v = int(jsRound(vel * 127));
    const Zone* best = nullptr;
    auto consider = [&](const Zone& z) { if (!best || std::fabs(z.root - note) < std::fabs(best->root - note)) best = &z; };
    if (!list) return fallbackSample();
    for (const auto& z : *list) if (note >= z.lo && note <= z.hi && v >= z.velLo && v <= z.velHi) consider(z);
    if (!best) for (const auto& z : *list) consider(z);
    return *best;
}
inline real readSample(const std::vector<float>& d, real x) {
    const real fi = std::floor(x), f = x - fi; const long i = long(fi), n = long(d.size());
    if (i + 1 < n && i >= 0) return d[size_t(i)] + (real(d[size_t(i + 1)]) - d[size_t(i)]) * f;
    return (i < n && i >= 0) ? d[size_t(i)] : 0;
}

struct Pcm : BaseVoice {
    using P = pcm::P;
    Svf f; const Assets* assets = nullptr; const Zone* zone = nullptr; real pos = 0;
    explicit Pcm(real rate) : BaseVoice(rate, P::attack, P::velocity) { f.init(rate); }
    void setAssets(const Assets* a) override { assets = a; zone = nullptr; }
    void strike() override { zone = &pickZone(assets, note, vel); pos = p[P::start] * real(zone->data.size()); }
    void render(float* out, int from, int to) override {
        if (!zone) strike();
        const Zone& z = *zone; const auto& d = z.data; const real len = real(d.size());
        const real rate = (z.sampleRate / sr) * std::pow(2.0, (pitch() - z.root) / 12 + p[P::tune] / 1200);
        const real ls = std::floor(z.loopStart >= 0 ? z.loopStart : p[P::loopAt] * len);
        const real le = std::min(len - 2, std::floor(z.loopEnd >= 0 ? z.loopEnd : ls + p[P::loopLen] * len));
        f.set(p[P::cutoff] * (1 - p[P::velCutoff] + p[P::velCutoff] * vel) * (1 + press), p[P::resonance]);
        for (int i = from; i < to; i++) {
            if (p[P::loop] != 0 && pos >= le && le > ls + 8) pos -= le - ls;
            const real y = readSample(d, pos); pos += rate;
            out[i] += (p[P::cutoff] >= 19999 ? y : f.run(y)) * env.next() * gain * 0.6;
        }
    }
};

struct Granular : BaseVoice {
    using P = granular::P;
    struct Grain { real pos, inc; int age, len; };
    Svf f; Rng rng{ 17 }; const Assets* assets = nullptr; const Zone* zone = nullptr; Grain grains[64]; int count = 0; real acc = 0, t = 0;
    explicit Granular(real rate) : BaseVoice(rate, P::attack, P::velocity) { f.init(rate); }
    void setAssets(const Assets* a) override { assets = a; zone = nullptr; }
    void strike() override { zone = &pickZone(assets, note, vel); t = 0; count = 0; acc = 1; }
    void render(float* out, int from, int to) override {
        if (!zone) strike();
        const Zone& z = *zone; const auto& d = z.data; const real len = real(d.size());
        const real keyRate = (z.sampleRate / sr) * std::pow(2.0, (pitch() - z.root) / 12);
        const int glen = std::max(8, int(jsRound(p[P::size] * sr)));
        const real per = p[P::density] * (1 + press) / sr;
        f.set(p[P::cutoff], 0.1);
        for (int i = from; i < to; i++) {
            t += 1 / sr;
            acc += per;
            if (acc >= 1 && count < 64) {
                acc -= 1;
                real at = p[P::position] + p[P::scan] * t * 0.1 + p[P::spread] * rng.noise() + mod * 0.3;
                at = std::fmod(std::fmod(at, 1.0) + 1, 1.0);
                const real cents = p[P::pitchJitter] * rng.noise();
                grains[count++] = { at * (len - glen * 2 * keyRate), keyRate * std::pow(2.0, cents / 1200), 0, glen };
            }
            real y = 0;
            for (int g = count - 1; g >= 0; g--) {
                Grain& gr = grains[g]; const real u = real(gr.age) / gr.len;
                const real edge = p[P::window] * 0.45 + 0.05;
                const real w = u < edge ? 0.5 - 0.5 * std::cos((kPi * u) / edge) : u > 1 - edge ? 0.5 - 0.5 * std::cos((kPi * (1 - u)) / edge) : 1;
                y += readSample(d, gr.pos) * w; gr.pos += gr.inc; gr.age++;
                if (gr.age >= gr.len) { for (int m = g; m + 1 < count; m++) grains[m] = grains[m + 1]; count--; }
            }
            const real norm = 1 / std::sqrt(std::max(1.0, p[P::density] * p[P::size]));
            out[i] += f.run(y * norm) * env.next() * gain * 1.8;
        }
    }
};

} // namespace engines

/** The index of an engine by its id ("fm"), or -1. */
inline int engineIndex(const char* id) {
    for (int i = 0; i < kEngineCount; i++) if (std::strcmp(kEngines[i].id, id) == 0) return i;
    return -1;
}

/** A factory for engines this header doesn't hold (Clair and studies, in MenagerieBorrowed.hpp). */
using VoiceFactory = Voice* (*)(int engine, real sampleRate);
inline VoiceFactory& borrowedFactory() { static VoiceFactory f = nullptr; return f; }

inline Voice* makeVoice(int engine, real sr) {
    using namespace engines;
    const char* id = kEngines[engine].id;
    if (!std::strcmp(id, "subtractive")) return new Subtractive(sr);
    if (!std::strcmp(id, "fm")) return new Fm(sr);
    if (!std::strcmp(id, "additive")) return new Additive(sr);
    if (!std::strcmp(id, "wavetable")) return new Wavetable(sr);
    if (!std::strcmp(id, "wavesequence")) return new Wavesequence(sr);
    if (!std::strcmp(id, "vector")) return new Vector(sr);
    if (!std::strcmp(id, "phasedist")) return new PhaseDist(sr);
    if (!std::strcmp(id, "wavefold")) return new Wavefold(sr);
    if (!std::strcmp(id, "formant")) return new Formant(sr);
    if (!std::strcmp(id, "karplus")) return new Karplus(sr);
    if (!std::strcmp(id, "modal")) return new Modal(sr);
    if (!std::strcmp(id, "waveguide")) return new Waveguide(sr);
    if (!std::strcmp(id, "pcm")) return new Pcm(sr);
    if (!std::strcmp(id, "granular")) return new Granular(sr);
    if (borrowedFactory()) return borrowedFactory()(engine, sr);
    return nullptr;
}

// ── Settings in their 0–1 places (engine.js) ─────────────────────────────────

inline real toUnit(const ParamInfo& p, real v) {
    if (p.curve == Curve::Exp) return clampd(std::log(v / p.min) / std::log(p.max / p.min), 0, 1);
    return clampd((v - p.min) / (p.max - p.min), 0, 1);
}
inline real fromUnit(const ParamInfo& p, real u) {
    u = clampd(u, 0, 1);
    if (p.curve == Curve::Exp) return p.min * std::pow(p.max / p.min, u);
    const real v = p.min + u * (p.max - p.min);
    return p.curve == Curve::Int ? jsRound(v) : v;
}
/** fill(): every value inside its range, whole steps rounded, missing ones (NaN) at their defaults. */
template <typename In>
inline void fill(int engine, const In* in, real* out) {
    const EngineInfo& e = kEngines[engine];
    for (int i = 0; i < e.paramCount; i++) {
        const ParamInfo& q = e.params[i];
        real v = in ? real(in[i]) : real(NAN);
        if (!std::isfinite(v)) v = q.def;
        v = clampd(v, q.min, q.max);
        out[i] = q.curve == Curve::Int ? jsRound(v) : v;
    }
}
/** Settings partway from a to b (morph.js morphParams): glides in 0–1 places, switches at the middle. */
inline void morphParams(int engine, const real* a, const real* b, real t, real* out) {
    const EngineInfo& e = kEngines[engine];
    for (int i = 0; i < e.paramCount; i++) {
        const ParamInfo& q = e.params[i]; const real ua = toUnit(q, a[i]), ub = toUnit(q, b[i]);
        out[i] = fromUnit(q, q.glides ? ua + (ub - ua) * t : (t < 0.5 ? ua : ub));
    }
}

// ── The host (engine.js Host) ────────────────────────────────────────────────

class Host {
public:
    static constexpr int kMaxVoices = 16;
    ~Host() { clearVoices(); }
    /** Off the audio thread: choose an engine and allocate its voices. */
    void setEngine(int engine, real sampleRate, int voices = 8, bool legato = false) {
        prepare(); clearVoices();
        fEngine = engine; fSr = sampleRate; fLegato = legato; fCount = std::max(1, std::min(kMaxVoices, voices));
        for (int i = 0; i < fCount; i++) { fSlots[i].v = makeVoice(engine, sampleRate); fSlots[i].note = -1; fSlots[i].age = 0; }
        fClock = 0; fHeld = 0;
        fill(engine, static_cast<const real*>(nullptr), fParams);
        for (int i = 0; i < fCount; i++) if (fSlots[i].v) fSlots[i].v->setParams(fParams);
    }
    int engine() const { return fEngine; }
    const EngineInfo& info() const { return kEngines[fEngine]; }
    void setLegato(bool on) { fLegato = on; }
    /** Settings in the engine's order (NaN: its default). */
    template <typename In> void setParams(const In* values) {
        fill(fEngine, values, fParams);
        for (int i = 0; i < fCount; i++) if (fSlots[i].v) fSlots[i].v->setParams(fParams);
    }
    void setPreset(int index) { const EngineInfo& e = info(); if (index >= 0 && index < e.presetCount) setParams(e.presets[index].values); }
    const real* params() const { return fParams; }
    void setAssets(const Assets* a) { for (int i = 0; i < fCount; i++) if (fSlots[i].v) fSlots[i].v->setAssets(a); }

    /** Whether channel ch (0-15) is an MPE member channel (engine.js Host.isMember). */
    bool isMember(int ch) const { return fMembers > 0 && ch >= 1 && ch <= fMembers; }
    void noteOn(int note, real vel = 0.8, int ch = 0) {
        removeHeld(note, ch, true); if (fHeld < 128) { fHeldNotes[fHeld] = note; fHeldVels[fHeld] = vel; fHeldChans[fHeld] = ch; fHeld++; }
        const bool member = isMember(ch);
        if (fLegato) {
            Slot& s = fSlots[0]; if (!s.v) return; const bool slur = s.v->isOn();
            if (member) { s.v->setExpr(kBend, fChan[0].bend + fChan[ch].bend); s.v->setExpr(kPress, fChan[ch].press); }
            s.v->noteOn(note, vel, slur); s.note = note; s.ch = ch; return;
        }
        Slot* s = nullptr;
        for (int i = 0; i < fCount; i++) if (!fSlots[i].v->active()) { s = &fSlots[i]; break; }
        if (!s) { s = &fSlots[0]; for (int i = 1; i < fCount; i++) if (fSlots[i].age < s->age) s = &fSlots[i]; }
        if (member) { s->v->setExpr(kBend, fChan[0].bend + fChan[ch].bend); s->v->setExpr(kPress, fChan[ch].press); }
        s->v->noteOn(note, vel, false); s->note = note; s->ch = ch; s->age = ++fClock;
    }
    void noteOff(int note, int ch = 0) {
        const bool mpe = fMembers > 0;
        removeHeld(note, ch, mpe);
        if (fLegato) {
            Slot& s = fSlots[0]; if (s.note != note) return;
            if (fHeld) { const int back = fHeldNotes[fHeld - 1]; s.v->noteOn(back, fHeldVels[fHeld - 1], true); s.note = back; s.ch = fHeldChans[fHeld - 1]; } else s.v->noteOff();
            return;
        }
        for (int i = 0; i < fCount; i++) if (fSlots[i].note == note && fSlots[i].v->isOn() && (!mpe || fSlots[i].ch == ch)) fSlots[i].v->noteOff();
    }
    void setExpr(int which, real v) { for (int i = 0; i < fCount; i++) fSlots[i].v->setExpr(which, v); }
    void allOff() { fHeld = 0; for (int i = 0; i < fCount; i++) if (fSlots[i].v && fSlots[i].v->isOn()) fSlots[i].v->noteOff(); }
    /**
     * MIDI bytes as engine.js reads them: notes, CC1 mod, CC2/CC11/channel pressure as press, pitch
     * bend (each channel's range, 2 unless an RPN sets it), RPN 0, MPE's RPN 6, all notes off.
     */
    void midi(const uint8_t* d, int size) {
        if (size < 1) return;
        const int kind = d[0] & 0xf0, ch = d[0] & 15, a = size > 1 ? d[1] : 0, b = size > 2 ? d[2] : 0;
        Chan& c = fChan[ch];
        if (kind == 0x90 && b > 0) noteOn(a, b / 127.0, ch);
        else if (kind == 0x80 || kind == 0x90) noteOff(a, ch);
        else if (kind == 0xb0 && a == 1) setExpr(kMod, b / 127.0);
        else if (kind == 0xb0 && (a == 2 || a == 11)) { c.press = b / 127.0; sendExpr(kPress, ch); }
        else if (kind == 0xd0) { c.press = a / 127.0; sendExpr(kPress, ch); }
        else if (kind == 0xe0) { c.bend = (((b << 7) | a) - 8192) / 8192.0 * c.range; sendExpr(kBend, ch); }
        else if (kind == 0xb0 && a == 101) c.rpnHi = b;
        else if (kind == 0xb0 && a == 100) c.rpnLo = b;
        else if (kind == 0xb0 && a == 6) { c.msb = b; dataEntry(ch, b, 0); }
        else if (kind == 0xb0 && a == 38) dataEntry(ch, c.msb, b);
        else if (kind == 0xb0 && (a == 123 || a == 120)) allOff();
    }
    /** Adds into out[from, to). */
    void render(float* out, int from, int to) {
        for (int i = 0; i < fCount; i++) { Voice* v = fSlots[i].v; if (v && (v->active() || v->isOn())) v->render(out, from, to); }
    }
    bool anySound() const { for (int i = 0; i < fCount; i++) if (fSlots[i].v && (fSlots[i].v->active() || fSlots[i].v->isOn())) return true; return false; }

private:
    struct Slot { Voice* v = nullptr; int note = -1, ch = 0; long age = 0; };
    struct Chan { real range = 2, bend = 0, press = 0; int rpnHi = 127, rpnLo = 127, msb = 0; };
    void clearVoices() { for (auto& s : fSlots) { delete s.v; s.v = nullptr; } fCount = 0; }
    void removeHeld(int note, int ch, bool byChannel) {
        int w = 0;
        for (int r = 0; r < fHeld; r++) if (!(fHeldNotes[r] == note && (!byChannel || fHeldChans[r] == ch))) { fHeldNotes[w] = fHeldNotes[r]; fHeldVels[w] = fHeldVels[r]; fHeldChans[w] = fHeldChans[r]; w++; }
        fHeld = w;
    }
    void sendExpr(int which, int ch) {
        if (fMembers > 0 && ch == 0) {
            if (which != kBend) { for (int i = 0; i < fCount; i++) if (!isMember(fSlots[i].ch)) fSlots[i].v->setExpr(which, fChan[0].press); return; }
            for (int i = 0; i < fCount; i++) fSlots[i].v->setExpr(kBend, fChan[0].bend + (isMember(fSlots[i].ch) ? fChan[fSlots[i].ch].bend : 0));
        } else if (isMember(ch)) {
            for (int i = 0; i < fCount; i++) if (fSlots[i].ch == ch) fSlots[i].v->setExpr(which, which == kBend ? fChan[0].bend + fChan[ch].bend : fChan[ch].press);
        } else setExpr(which, which == kBend ? fChan[ch].bend : fChan[ch].press);
    }
    void dataEntry(int ch, int msb, int lsb) {
        Chan& c = fChan[ch];
        if (c.rpnHi != 0) return;
        if (c.rpnLo == 0) c.range = msb + lsb / 100.0;
        else if (c.rpnLo == 6 && ch == 0) {
            fMembers = std::min(15, msb);
            for (int k = 1; k < 16; k++) fChan[k].range = isMember(k) ? 48 : 2;
        }
    }
    Chan fChan[16]; int fMembers = 0; int fHeldChans[128] = {};
    Slot fSlots[kMaxVoices]; int fCount = 0, fEngine = 0; real fSr = 44100; bool fLegato = false; long fClock = 0;
    real fParams[kMaxParams] = {}; int fHeldNotes[128] = {}; real fHeldVels[128] = {}; int fHeld = 0;
};

// ── Drift (evolve.js) ────────────────────────────────────────────────────────

/** A held sound that wanders around its settings: an Ornstein-Uhlenbeck walk in their 0–1 places. */
class Drift {
public:
    template <typename In> void start(int engine, const In* home, real width, real rate, uint32_t seed = 11) {
        fEngine = engine; fWidth = width; fRate = rate; fRng = Rng(seed);
        const EngineInfo& e = kEngines[engine];
        for (int i = 0; i < e.paramCount; i++) {
            const ParamInfo& q = e.params[i];
            fHome[i] = toUnit(q, home[i]); fU[i] = fHome[i];
            fFree[i] = q.curve != Curve::Int && std::strcmp(q.group, "response") != 0;
        }
    }
    /** How far and how fast it wanders, changed while it walks (the walk carries on from where it is). */
    void setWidth(real width) { fWidth = width; }
    void setRate(real rate) { fRate = rate; }
    /** Where it is now, in setting `i`'s 0–1 place, and where it started. */
    real unitAt(int i) const { return fU[i]; }
    real homeAt(int i) const { return fHome[i]; }
    /** Advance by `seconds` and write the settings for now. */
    void step(real seconds, real* out) {
        const EngineInfo& e = kEngines[fEngine];
        const real theta = fRate, s = fWidth * std::sqrt(2 * theta * seconds);
        for (int i = 0; i < e.paramCount; i++) {
            if (fFree[i]) fU[i] = clampd(fU[i] + theta * (fHome[i] - fU[i]) * seconds + s * fRng.gauss(), 0, 1);
            out[i] = fromUnit(e.params[i], fU[i]);
        }
    }
private:
    int fEngine = 0; real fWidth = 0.08, fRate = 0.3; Rng fRng; real fHome[kMaxParams] = {}, fU[kMaxParams] = {}; bool fFree[kMaxParams] = {};
};

// ── A morph (morph.js stateAt and MorphPlayer) ───────────────────────────────

/** Two presets, and for a morph across engines the bridge (the second engine sounding like the first preset). */
struct MorphPlan {
    int engineA = 0, engineB = 0; bool bridged = false;
    real a[kMaxParams] = {}, bridge[kMaxParams] = {}, b[kMaxParams] = {};
    real levelA = 0, levelBridge = 0, levelB = 0;   // loudness trims, dB
};

/** Two presets played together and crossfaded. H plays each engine: Host here, Player (MenageriePlayer.hpp) for the
 *  expressive plugin (MorphPlayerOf<Player>). */
template <typename H>
class MorphPlayerOf {
public:
    /** Off the audio thread. */
    void setPlan(const MorphPlan& plan, real sampleRate, int voices = 6) {
        fPlan = plan; fA.setEngine(plan.engineA, sampleRate, voices); fB.setEngine(plan.engineB, sampleRate, voices);
        fScratch.assign(4096, 0.0f); setT(0);
    }
    /** Off the audio thread: the recordings or study each side plays from (morph.js gives each host its preset's assets). */
    void setAssets(const Assets* a, const Assets* b) { fA.setAssets(a); fB.setAssets(b); }
    /** The longest block render() takes; longer ones go in pieces. */
    static constexpr int kMaxBlock = 4096;
    void setT(real t) {
        t = clampd(t, 0, 1); fT = t;
        auto db = [](real x) { return std::pow(10.0, x / 20); };
        real tmp[kMaxParams];
        if (!fPlan.bridged) {
            morphParams(fPlan.engineA, fPlan.a, fPlan.b, t, tmp); fA.setParams(tmp);
            fGainA = db(fPlan.levelA + (fPlan.levelB - fPlan.levelA) * t); fGainB = 0; return;
        }
        if (t < 0.5) {
            const real ang = t * 2 * (kPi / 2);
            fA.setParams(fPlan.a); fB.setParams(fPlan.bridge);
            fGainA = std::cos(ang) * db(fPlan.levelA); fGainB = std::sin(ang) * db(fPlan.levelBridge);
        } else {
            morphParams(fPlan.engineB, fPlan.bridge, fPlan.b, (t - 0.5) * 2, tmp); fB.setParams(tmp);
            fGainA = 0; fGainB = db(fPlan.levelBridge + (fPlan.levelB - fPlan.levelBridge) * ((t - 0.5) * 2));
        }
    }
    real t() const { return fT; }
    const MorphPlan& plan() const { return fPlan; }
    void noteOn(int n, real v) { fA.noteOn(n, v); if (fPlan.bridged) fB.noteOn(n, v); }
    void noteOff(int n) { fA.noteOff(n); fB.noteOff(n); }
    void setExpr(int k, real v) { fA.setExpr(k, v); fB.setExpr(k, v); }
    void allOff() { fA.allOff(); fB.allOff(); }
    /** MIDI to both sides (H's own reading of it). */
    void midi(const uint8_t* d, int size) { fA.midi(d, size); fB.midi(d, size); }
    H& first() { return fA; }
    H& second() { return fB; }
    void render(float* out, int from, int to) {
        for (int at = from; at < to; at += kMaxBlock) {
            const int n = std::min(kMaxBlock, to - at);
            if (n <= 0 || n > int(fScratch.size())) return;
            mix(fA, fGainA, out, at, n);
            if (fPlan.bridged) mix(fB, fGainB, out, at, n);
        }
    }
private:
    void mix(H& h, real g, float* out, int from, int n) {
        std::fill(fScratch.begin(), fScratch.begin() + n, 0.0f);
        h.render(fScratch.data(), 0, n);   // a silent side keeps running, so its notes sound when the morph reaches it
        if (g > 0) for (int i = 0; i < n; i++) out[from + i] += fScratch[size_t(i)] * g;
    }
    MorphPlan fPlan; H fA, fB; real fT = 0, fGainA = 1, fGainB = 0; std::vector<float> fScratch;
};
using MorphPlayer = MorphPlayerOf<Host>;

} // namespace menagerie
