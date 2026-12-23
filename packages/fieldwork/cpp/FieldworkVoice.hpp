// SPDX-License-Identifier: CC0-1.0
/*
 * Fieldwork's voice in C++: src/voice.js line for line, header only, for the native pieces
 * (the DPF plugin and app on Mac, Windows, Linux, and the iPad's AUv3).
 *
 * A study (what Fieldwork learned of a sound: zones of harmonics and noise, an envelope,
 * vibrato, scoop, glide, and the shape model, a small network for the colour between the
 * notes heard) is played as up to 40 sine partials over eight bands of filtered noise,
 * worked out every 64 samples. cpp/test renders one performance through this and through
 * voice.js and compares them sample by sample.
 *
 * Real-time rules: render() and midi() never allocate, lock or wait. A study is built off
 * the audio thread (FieldworkStudyJson.hpp) and handed over with Synth::offer(); the audio
 * thread picks it up at its next block, and the study it replaces is freed off the audio
 * thread by the next offer() (or the destructor).
 */
#pragma once

#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <string>
#include <vector>

namespace fieldwork {

constexpr int kMaxH = 40, kBands = 8, kBlock = 64, kVoices = 8, kMaxHeld = 32, kMaxWidth = 128;
constexpr double kBandHz[kBands] = { 125, 250, 500, 1000, 2000, 4000, 8000, 16000 };
constexpr double kPi = 3.141592653589793;

struct Zone {
    double pitch = 60, velocity = 100, levelDb = -20;
    bool struck = false;
    double attack = 0.01, decay = 0.1, sustain = 1, release = 0.1;
    std::vector<double> harm, attackDelta, noise, noiseAttack, harmDecay;   // harmDecay empty: none
};

/** The shape model: layers of weights (row per output), tanh between, the last linear. */
struct ShapeNet {
    std::vector<int> sizes;
    std::vector<std::vector<double>> w, b;
    bool present() const { return sizes.size() >= 2; }
};

struct Study {
    std::string name;
    std::vector<Zone> zones;
    double glide = 0, scoopCents = 0, scoopSeconds = 0;
    double vibRate = 0, vibDepth = 0, vibDelay = 0;
    double dbPerVelocity = 0.3, attackPerVelocity = 0, brightnessPerDb = 0, inharmonicity = 0;
    ShapeNet shape;
};

/** mulberry32, as dsp.js's seeded(): the same noise, sample for sample. */
struct Random {
    uint32_t a;
    explicit Random(uint32_t seed = 1) : a(seed) {}
    double next() {
        a += 0x6d2b79f5u;
        uint32_t t = a;
        t = (t ^ (t >> 15)) * (t | 1u);
        t ^= t + (t ^ (t >> 7)) * (t | 61u);
        return double(t ^ (t >> 14)) / 4294967296.0;
    }
};

/** A state-variable band-pass, about an octave wide, unity at the centre. */
struct Band {
    double g = 0, k = 1 / 1.414, a1 = 0, s1 = 0, s2 = 0;
    void set(double sr, double hz) {
        g = std::tan(kPi * std::min(hz, sr * 0.45) / sr);
        a1 = 1 / (1 + g * (g + k));
        s1 = s2 = 0;
    }
    double tick(double x) {
        const double v1 = a1 * (s1 + g * (x - s2)), v2 = s2 + g * v1;
        s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
        return v1 * k * 2;
    }
};

inline double dbToLin(double d) { return std::exp(d * 0.11512925464970229); }
inline double midiHz(double n) { return 440 * std::pow(2.0, (n - 69) / 12); }

/** A harmonic array read at a fractional harmonic number (1-based), as voice.js's sampleHarm. */
inline double sampleHarm(const std::vector<double>& arr, double kz, bool delta) {
    const int n = int(arr.size());
    if (n == 0) return delta ? 0 : -120;
    if (delta) {
        const double x = std::max(1.0, std::min(double(n), kz));
        const int i = int(std::floor(x)) - 1;
        const double f = x - std::floor(x);
        return arr[i] + (arr[std::min(n - 1, i + 1)] - arr[i]) * f;
    }
    if (kz <= 1) return arr[0];
    int last = n;
    while (last > 1 && !(arr[last - 1] > -110)) last--;
    if (kz >= last) return arr[last - 1] - 12 * std::log2(kz / last);
    const int i = int(std::floor(kz)) - 1;
    const double f = kz - std::floor(kz);
    const double a = arr[i], b = arr[i + 1];
    if (!(a > -110)) return f > 0.5 ? b : -120;
    if (!(b > -110)) return f < 0.5 ? a : -120;
    return a + (b - a) * f;
}

struct Voice {
    bool active = false, released = false, slurred = false;
    double note = 60, pitch = 60, from = 60, glideT = 1e9, vel = 100;
    double t = 0, relT = 0, relLevel = 1, level = 0, blip = 1e9, vibPhase = 0, scoop = 0, env = 0;
    Random rand;
    std::array<double, kMaxH> re {}, im {}, amp {}, target {}, c {}, s {};
    std::array<Band, kBands> bands;
    std::array<double, kBands> bandAmp {}, bandTarget {};
};

class Synth {
public:
    struct Controls { double brightness = 0, breath = 0, attack = 0, release = 0, vibrato = 0, stretch = 0; };

    explicit Synth(double sampleRate) : fSr(sampleRate) {
        for (int i = 0; i < kVoices; ++i) {
            fVoices[i].rand = Random(uint32_t(101 + i));
            for (int b = 0; b < kBands; ++b) fVoices[i].bands[b].set(sampleRate, kBandHz[b]);
        }
        // each band's gain on white noise, measured once (as voice.js does)
        Random probe(7);
        std::array<Band, kBands> bands;
        for (int b = 0; b < kBands; ++b) bands[b].set(sampleRate, kBandHz[b]);
        const int n = int(std::lround(sampleRate * 0.5));
        for (int b = 0; b < kBands; ++b) {
            if (kBandHz[b] > sampleRate * 0.45) { fBandNorm[b] = 0; continue; }
            double s = 0;
            for (int j = 0; j < n; ++j) { const double y = bands[b].tick(probe.next() * 2 - 1); if (j > 2000) s += y * y; }
            fBandNorm[b] = 1 / std::sqrt(s / (n - 2000));
        }
    }
    ~Synth() { delete fPending.exchange(nullptr); delete fRetired.exchange(nullptr); delete fStudy; }
    Synth(const Synth&) = delete;
    Synth& operator=(const Synth&) = delete;

    /** Off the audio thread: hand over a new study (the synth owns it). Frees the one replaced last time. */
    void offer(Study* study) {
        delete fRetired.exchange(nullptr);
        delete fPending.exchange(study);
    }
    /** Use a study now (single-threaded use: tests, offline renders). */
    void load(Study* study) { delete fStudy; fStudy = study; }
    const Study* study() const { return fStudy; }

    Controls controls;
    double expression = 1, mod = 0, bend = 0, gain = 1;
    bool legato = false, useShape = true;

    void setControl(const std::string& name, double v) {
        v = std::max(-1.0, std::min(1.0, v));
        if (name == "brightness") controls.brightness = v;
        else if (name == "breath") controls.breath = v;
        else if (name == "attack") controls.attack = v;
        else if (name == "release") controls.release = v;
        else if (name == "vibrato") controls.vibrato = v;
        else if (name == "stretch") controls.stretch = v;
    }

    /** Raw MIDI: notes, CC1 mod wheel, CC2/CC11 expression, CC74 brightness, CC68 legato, bend ±2. */
    void midi(const uint8_t* d, int size) {
        if (size < 1) return;
        const int st = d[0] & 0xf0, a = size > 1 ? d[1] : 0, b = size > 2 ? d[2] : 0;
        if (st == 0x90 && b > 0) noteOn(a, b);
        else if (st == 0x80 || (st == 0x90 && b == 0)) noteOff(a);
        else if (st == 0xb0) {
            if (a == 1) mod = b / 127.0;
            else if (a == 2 || a == 11) expression = b / 127.0;
            else if (a == 74) controls.brightness = (b - 64) / 63.0;
            else if (a == 68) legato = b >= 64;
            else if (a == 120 || a == 123) allOff(a == 120);
        } else if (st == 0xe0) bend = (double(((b << 7) | a) - 8192) / 8192) * 2;
    }

    void noteOn(int n, int vel = 100) {
        take();
        if (fStudy == nullptr) return;
        if (legato && fHeld > 0) {
            Voice* v = findSounding(fHeldNotes[fHeld - 1]);
            push(n);
            if (v) { v->note = n; v->from = v->pitch; v->glideT = 0; v->blip = 0; v->slurred = true; return; }
        } else push(n);
        Voice* v = nullptr;
        for (auto& x : fVoices) if (! x.active) { v = &x; break; }
        if (! v) { v = &fVoices[0]; for (auto& x : fVoices) if (x.level < v->level) v = &x; }
        v->active = true; v->released = false; v->note = n; v->pitch = n; v->from = n; v->glideT = 1e9; v->vel = vel;
        v->t = 0; v->relT = 0; v->relLevel = 1; v->level = 0; v->blip = 1e9; v->vibPhase = 0; v->slurred = false; v->env = 0;
        v->scoop = fStudy->scoopCents;
        for (int k = 0; k < kMaxH; ++k) { v->re[k] = 1; v->im[k] = 0; v->amp[k] = 0; }
        v->bandAmp.fill(0);
        for (auto& b : v->bands) { b.s1 = 0; b.s2 = 0; }
    }

    void noteOff(int n) {
        for (int i = fHeld - 1; i >= 0; --i) if (fHeldNotes[i] == n) { for (int j = i; j + 1 < fHeld; ++j) fHeldNotes[j] = fHeldNotes[j + 1]; --fHeld; break; }
        if (legato && fHeld > 0) {
            if (Voice* v = findSounding(n)) { v->note = fHeldNotes[fHeld - 1]; v->from = v->pitch; v->glideT = 0; return; }
        }
        for (auto& v : fVoices) if (v.active && ! v.released && v.note == n) { v.released = true; v.relT = 0; v.relLevel = v.env; }
    }

    void allOff(bool hard = false) {
        fHeld = 0;
        for (auto& v : fVoices) { if (hard) v.active = false; else if (v.active) { v.released = true; v.relT = 0; v.relLevel = v.env; } }
    }

    /** Mix into out[from .. to). */
    void render(float* out, int from, int to) {
        take();
        if (fStudy == nullptr) return;
        for (int at = from; at < to; at += kBlock) {
            const int len = std::min(to, at + kBlock) - at;
            for (auto& v : fVoices) if (v.active) block(v, out, at, len);
        }
    }

private:
    double fSr;
    Voice fVoices[kVoices];
    std::array<double, kBands> fBandNorm {};
    int fHeldNotes[kMaxHeld] {};
    int fHeld = 0;
    Study* fStudy = nullptr;
    std::atomic<Study*> fPending { nullptr }, fRetired { nullptr };
    std::array<double, kMaxWidth> fA {}, fB {};

    void take() {
        if (Study* s = fPending.exchange(nullptr)) {
            Study* old = fStudy;
            fStudy = s;
            delete fRetired.exchange(old);   // only when two offers came within one block; rare, and off the steady path
            for (auto& v : fVoices) v.active = false;
            fHeld = 0;
        }
    }
    void push(int n) { if (fHeld < kMaxHeld) fHeldNotes[fHeld++] = n; }
    Voice* findSounding(double n) { for (auto& x : fVoices) if (x.active && ! x.released && x.note == n) return &x; return nullptr; }

    struct Pick { const Zone* z; double w; };
    int zonesFor(double n, Pick out[2]) const {
        const auto& z = fStudy->zones;
        if (n <= z.front().pitch) { out[0] = { &z.front(), 1 }; return 1; }
        if (n >= z.back().pitch) { out[0] = { &z.back(), 1 }; return 1; }
        size_t i = 0;
        while (z[i + 1].pitch < n) ++i;
        const double w = (n - z[i].pitch) / (z[i + 1].pitch - z[i].pitch);
        out[0] = { &z[i], 1 - w }; out[1] = { &z[i + 1], w };
        return 2;
    }

    /** The shape model at one moment, into harm[40] and noise[8] (dB relative to the level then). */
    bool shapeAt(double pitch, double vel, double t, double loudness, bool slurred, double* harm, double* noise) {
        const ShapeNet& net = fStudy->shape;
        const double x[5] = { (pitch - 60) / 24, (vel - 64) / 64, std::log2(std::max(0.0, t) + 0.01) / 6,
                              std::max(-60.0, std::min(6.0, loudness)) / 30, slurred ? 1.0 : 0.0 };
        double* a = fA.data(); double* b = fB.data();
        for (int i = 0; i < 5; ++i) a[i] = x[i];
        const size_t L = net.w.size();
        for (size_t l = 0; l < L; ++l) {
            const int nIn = net.sizes[l], nOut = net.sizes[l + 1];
            if (nIn > kMaxWidth || nOut > kMaxWidth) return false;
            for (int o = 0; o < nOut; ++o) {
                double s = net.b[l][o];
                const double* row = &net.w[l][size_t(o) * nIn];
                for (int i = 0; i < nIn; ++i) s += row[i] * a[i];
                b[o] = l + 1 < L ? std::tanh(s) : s;
            }
            std::swap(a, b);
        }
        for (int k = 0; k < kMaxH; ++k) harm[k] = a[k] * 30;
        for (int q = 0; q < kBands; ++q) noise[q] = a[kMaxH + q] * 30;
        return true;
    }

    void block(Voice& v, float* out, int at, int len) {
        const Study& st = *fStudy;
        const Controls& c = controls;
        const double dt = len / fSr;
        if (v.glideT < 1e8) {
            v.glideT += dt;
            const double g = std::max(0.005, st.glide != 0 ? st.glide : 0.06);
            const double w = 1 - std::exp(-v.glideT / (g / 3));
            v.pitch = v.from + (v.note - v.from) * w;
            if (w > 0.999) v.glideT = 1e9;
        } else v.pitch = v.note;
        const double scoopS = std::max(0.005, st.scoopSeconds != 0 ? st.scoopSeconds : 0.03);
        const double scoop = v.scoop * std::exp(-v.t / (scoopS / 3));
        const double vibDepth = (st.vibDepth != 0 ? st.vibDepth : (mod > 0 ? 20 : 0)) * std::max(0.0, 1 + c.vibrato) * (1 + mod)
                              * std::min(1.0, std::max(0.0, (v.t - st.vibDelay) / 0.3));
        v.vibPhase += 2 * kPi * (st.vibRate != 0 ? st.vibRate : 5.5) * dt;
        const double cents = scoop + vibDepth * std::sin(v.vibPhase) + bend * 100;
        const double f0 = midiHz(v.pitch + cents / 100);
        Pick zones[2];
        const int nz = zonesFor(v.pitch, zones);
        const Zone& z0 = *zones[0].z;
        double zoneVel = 0, zoneDb = 0, eA = 0, eR = 0, eS = 0, eD = 0;
        for (int i = 0; i < nz; ++i) {
            const Zone& z = *zones[i].z; const double w = zones[i].w;
            zoneVel += z.velocity * w; zoneDb += z.levelDb * w;
            eA += z.attack * w; eR += z.release * w; eS += z.sustain * w; eD += z.decay * w;
        }
        const double velOff = v.vel - zoneVel;
        const double attack = std::max(0.002, eA * std::exp(st.attackPerVelocity * velOff) * std::pow(4.0, c.attack));
        const double release = std::max(0.01, eR * std::pow(4.0, c.release));
        const bool struck = z0.struck;
        double env;
        if (v.t < attack) { const double x = v.t / attack; env = 1 - (1 - x) * (1 - x); }
        else if (struck) env = 1;
        else { const double dec = std::max(0.005, eD); env = eS + (1 - eS) * std::exp(-(v.t - attack) / dec); }
        const bool shapeOn = st.shape.present() && useShape;
        if (struck && ! v.released) {
            if (shapeOn || z0.harmDecay.empty()) env *= std::exp(-std::max(0.0, v.t - attack) / std::max(0.05, eD));
        }
        v.env = env;
        double outEnv = env;
        if (v.released) { outEnv = v.relLevel * std::exp(-v.relT / release); v.relT += dt; }
        const double expr = std::max(0.001, expression);
        const double loudDb = st.dbPerVelocity * velOff + 20 * std::log10(expr);
        const double tilt = (shapeOn ? 0 : st.brightnessPerDb * loudDb) + c.brightness * 6;
        double sh[kMaxH], sn[kBands];
        const bool haveShape = shapeOn && shapeAt(v.pitch, v.vel, v.t, 20 * std::log10(std::max(1e-6, outEnv * expr)), v.slurred, sh, sn);
        const double attackBlend = std::exp(-v.t / std::max(0.015, attack));
        const double B = std::max(0.0, st.inharmonicity + c.stretch * (c.stretch > 0 ? 0.002 : 0) + (c.stretch < 0 ? c.stretch * st.inharmonicity : 0));
        const double gainDb = zoneDb + loudDb + 20 * std::log10(std::max(1e-6, outEnv)) + 20 * std::log10(gain);
        const double nyq = fSr * 0.47;
        int count = 0;
        for (int k = 1; k <= kMaxH; ++k) {
            const double fk = k * f0 * std::sqrt(1 + B * k * k);
            if (fk >= nyq) break;
            count = k;
            double hdb = 0;
            if (haveShape) hdb = sh[k - 1];
            else for (int i = 0; i < nz; ++i) {
                const Zone& z = *zones[i].z; const double w = zones[i].w;
                const double kz = fk / midiHz(z.pitch), away = std::min(1.0, std::fabs(v.pitch - z.pitch) / 12);   // not "far": a macro on Windows
                const double kk = k + (kz - k) * away;
                hdb += w * (sampleHarm(z.harm, kk, false) + sampleHarm(z.attackDelta, kk, true) * attackBlend
                       + (struck && ! z.harmDecay.empty() ? sampleHarm(z.harmDecay, kk, true) * std::max(0.0, v.t - attack) : 0));
            }
            hdb += tilt * std::log2(double(k));
            v.target[k - 1] = hdb > -100 ? dbToLin(hdb + gainDb) : 0;
            const double w = (2 * kPi * fk) / fSr;
            v.c[k - 1] = std::cos(w); v.s[k - 1] = std::sin(w);
        }
        for (int b = 0; b < kBands; ++b) {
            double ndb = 0;
            if (haveShape) ndb = sn[b];
            else for (int i = 0; i < nz; ++i) {
                const Zone& z = *zones[i].z; const double w = zones[i].w;
                ndb += w * (z.noise[b] + (z.noiseAttack[b] - z.noise[b]) * attackBlend);
            }
            if (v.blip < 0.15) ndb += 6 * (1 - v.blip / 0.15);
            ndb += c.breath * 18;
            v.bandTarget[b] = ndb > -100 && fBandNorm[b] != 0 ? dbToLin(ndb + gainDb) * fBandNorm[b] : 0;
        }
        if (v.blip < 1e8) v.blip += dt;
        for (int i = 0; i < len; ++i) {
            double s = 0;
            const double r = double(i + 1) / len;
            for (int k = 0; k < count; ++k) {
                const double re = v.re[k], im = v.im[k], cc = v.c[k], ss = v.s[k];
                v.re[k] = re * cc - im * ss; v.im[k] = re * ss + im * cc;
                s += (v.amp[k] + (v.target[k] - v.amp[k]) * r) * v.im[k];
            }
            const double white = v.rand.next() * 2 - 1;
            for (int b = 0; b < kBands; ++b) {
                const double a = v.bandAmp[b] + (v.bandTarget[b] - v.bandAmp[b]) * r;
                if (a > 0) s += a * v.bands[b].tick(white);
            }
            out[at + i] += float(s);
        }
        for (int k = 0; k < kMaxH; ++k) {
            v.amp[k] = k < count ? v.target[k] : 0;
            double m = std::hypot(v.re[k], v.im[k]); if (m == 0) m = 1;
            v.re[k] /= m; v.im[k] /= m;
        }
        for (int b = 0; b < kBands; ++b) v.bandAmp[b] = v.bandTarget[b];
        v.t += dt;
        v.level = gainDb;
        if ((v.released && (gainDb < -90 || v.relT > release * 12)) || (struck && v.t - dt > attack && gainDb < -95)) v.active = false;
    }
};

} // namespace fieldwork
