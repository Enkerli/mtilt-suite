/*
 * Menagerie's native side, without DPF (so tests/core_test.cpp can run it on its own).
 *
 * The page chooses, models, morphs and breeds sounds (packages/menagerie, in the page's own JavaScript); this side
 * plays them, on the audio thread, through packages/menagerie/cpp/Menagerie.hpp (and MenagerieBorrowed.hpp for Clair
 * and Fieldwork studies): sample for sample what the page's worklet plays. Its messages are the worklet's
 * (apps/menagerie/worklet.js), in the suite's "enkerli {id, payload}" wire (page/shell.mjs translates):
 *
 *   a preset                menageriePreset { preset, drift }      → menagerieLoaded { ok, name?, why? }
 *                           menagerieParams { params }             the same engine, new settings (no notes cut)
 *   a morph                 menagerieMorph { plan, t }             → menagerieLoaded
 *                           menagerieT { t }                       where the morph stands (0–1)
 *   drift                   menagerieDrift { drift: { width, rate } | null }
 *                           menagerieReport                        → menagerieWandered { engine, params }
 *   the output              menagerieLevel { db }                  after the sound's trim (−60 dB is silence)
 *   playing                 menagerieMidi { bytes } / menagerieSchedule { events: [{ t, bytes }] } / menagerieStop
 *   how it plays            menageriePlay { play }                 the patch's: voices, mode, glide, what pressure, the
 *                                                                  timbre slide, the wheel and breath do (play.js)
 *                           menagerieRig { rig }                   the controller's: MPE, bend ranges, where breath comes from
 *                           menagerieTuning { name, pitches | null, followMts }  128 pitches (fractional MIDI notes)
 *                                                                  → menagerieTuningState { mts, mtsName, name, followMts }
 *   the session             menagerieHello                         → menagerieSession { preset, session }
 *   files                   enkerliSaveFile { name, b64 } / enkerliOpenFile { patterns } → fileOpened { name, b64 }
 *   the suite library       enkerliLibraryList / Load / Save       (LibraryMessages.hpp, as every DPF shell)
 *
 * And back from the audio thread, through idle(): menagerieT { t } when the mod wheel or the host moves a morph, and
 * what the host's parameters moved (Morph, Macro 1–4, Drift, Level, in that order: see "The host's parameters"):
 * menagerieMacroMoved { index, u }, menagerieDriftMoved { drift }, menagerieLevelMoved { db }. A macro moved by the
 * host changes the sound's setting on the audio thread; the preset the session keeps follows (foldHostMoves).
 *
 * Every sound plays through the expressive Player (packages/menagerie/cpp/MenageriePlayer.hpp): per-note MPE, breath,
 * legato and glide, the pedal, and a tuning: an MTS-ESP master's when there is one (MENAGERIE_MTS, the plugin and
 * the app), else the page's table, else twelve equal steps. menagerieLoaded carries the preset's play settings.
 *
 * A preset is the page's own JSON (packages/menagerie/src/preset.js): { engine, params: { id: value }, level, name,
 * assets?: { samples: [{ b64 (Float32 little-endian), sampleRate, root, lo, hi, velLo, velHi, loopStart, loopEnd }],
 * study: <a fieldwork-study> } }. A plan is morph.js's: { kind: "glide" | "bridge", a, bridge?, b } of presets.
 *
 * Messages arrive on the page's thread; render() runs on the audio thread and never allocates, locks or waits.
 * A new engine (or new recordings) is built whole on the page's thread and handed over through one atomic
 * pointer; the old one comes back through another and is deleted on the page's thread. Settings, notes, the
 * morph's place and drift go through a single-producer ring.
 */
#ifndef MENAGERIE_CORE_HPP_INCLUDED
#define MENAGERIE_CORE_HPP_INCLUDED

#include "../../consort-dpf/core/Json.hpp"
#include "../../consort-dpf/core/LibraryMessages.hpp"
#include "../../../packages/menagerie/cpp/MenagerieBorrowed.hpp"
#include "../../../packages/menagerie/cpp/MenageriePlayer.hpp"
#include "../../../packages/fieldwork/cpp/FieldworkStudyJson.hpp"

#include <atomic>
#include <cmath>
#include <cstring>
#include <memory>
#include <mutex>
#include <string>
#include <vector>

#ifdef MENAGERIE_MTS
#include "../mts-esp/libMTSClient.h"
#endif

namespace menagerieplug {

using enkerli::Json;
namespace mg = menagerie;

/** What the core asks of its shell (the DPF plugin, or a test). */
struct Shell
{
    virtual ~Shell() {}
    virtual void emit(const char* id, const std::string& payloadJson) = 0;
    virtual void saveFile(const std::string& name, const std::vector<uint8_t>& bytes) = 0;
    virtual void openFile(const std::string& patterns) = 0;
};

/** One MIDI message in a host block. */
struct HostMidi { uint32_t frame; const uint8_t* data; uint32_t size; };

/** Recordings and a study, as an engine plays them (Menagerie.hpp's Assets), with what they are made from. */
struct OwnedAssets
{
    mg::Assets assets;
    std::unique_ptr<fieldwork::Study> study;
    bool any() const { return ! assets.zones.empty() || study != nullptr; }
};

/** A preset's settings in its engine's order: params is { id: value } (or an array in the engine's order). */
inline bool readParams(int engine, const Json& params, double* out)
{
    const mg::EngineInfo& e = mg::kEngines[engine];
    double in[mg::kMaxParams];
    for (int i = 0; i < mg::kMaxParams; ++i) in[i] = NAN;
    if (params.isArray())
        for (int i = 0; i < e.paramCount && i < int(params.size()); ++i) in[i] = params[size_t(i)].asNumber(NAN);
    else
        for (int i = 0; i < e.paramCount; ++i) in[i] = params.number(e.params[i].id, NAN);
    mg::fill(engine, in, out);
    return true;
}

/** Assets from a preset's JSON. Off the audio thread. */
inline void readAssets(const Json& a, OwnedAssets& out)
{
    for (const auto& z : a.get("samples").items())
    {
        std::vector<uint8_t> bytes;
        if (! enkerli::base64Decode(z.text("b64"), bytes) || bytes.size() < 4) continue;
        mg::Zone o;
        o.data.resize(bytes.size() / 4);
        for (size_t i = 0; i < o.data.size(); ++i)
        {
            const uint32_t u = uint32_t(bytes[i * 4]) | uint32_t(bytes[i * 4 + 1]) << 8 | uint32_t(bytes[i * 4 + 2]) << 16 | uint32_t(bytes[i * 4 + 3]) << 24;
            float f; std::memcpy(&f, &u, 4);
            o.data[i] = std::isfinite(f) ? f : 0.0f;
        }
        o.sampleRate = z.number("sampleRate", 44100);
        o.root = z.number("root", 60);
        o.lo = int(z.number("lo", 0)); o.hi = int(z.number("hi", 127));
        o.velLo = int(z.number("velLo", 0)); o.velHi = int(z.number("velHi", 127));
        o.loopStart = z.number("loopStart", -1); o.loopEnd = z.number("loopEnd", -1);
        out.assets.zones.push_back(std::move(o));
    }
    const Json& s = a.get("study");
    if (s.isObject()) { out.study = fieldwork::studyFromJson(s.dump()); out.assets.study = out.study.get(); }
}

// ── How it plays (play.js) ──────────────────────────────────────────────────

inline const char* const kModes[] = { "poly", "mono", "legato" };
inline const char* const kBreathFrom[] = { "cc2", "cc11", "pressure", "off" };

inline mg::Play toPlay(const mg::PlayInfo& i)
{
    mg::Play p;
    p.voices = i.voices; p.mode = i.mode; p.glide = i.glide; p.glideAlways = i.glideAlways;
    p.pressTone = i.pressTone; p.timbreTone = i.timbreTone; p.modWheel = i.modWheel; p.breathLevel = i.breathLevel; p.breathTone = i.breathTone;
    return p;
}

/** play.js normalizePlay: what `j` says, in range, over `p`. */
inline void readPlay(const Json& j, mg::Play& p)
{
    if (! j.isObject()) return;
    auto clamp = [](double x, double lo, double hi) { return x < lo ? lo : x > hi ? hi : x; };
    auto num = [&](const char* k, double d) { const double x = j.number(k, d); return std::isfinite(x) ? x : d; };
    p.voices = int(std::lround(clamp(num("voices", p.voices), 1, 16)));
    for (int m = 0; m < 3; ++m) if (j.text("mode") == kModes[m]) p.mode = m;
    p.glide = clamp(num("glide", p.glide), 0, 2);
    if (j.get("glideAlways").isBool()) p.glideAlways = j.get("glideAlways").asBool();
    p.pressTone = clamp(num("pressTone", p.pressTone), 0, 1);
    p.timbreTone = clamp(num("timbreTone", p.timbreTone), 0, 1);
    p.modWheel = clamp(num("modWheel", p.modWheel), 0, 1);
    p.breathLevel = clamp(num("breathLevel", p.breathLevel), 0, 1);
    p.breathTone = clamp(num("breathTone", p.breathTone), 0, 1);
}

inline Json playJson(const mg::Play& p)
{
    Json o = Json::object();
    o.set("voices", Json::number(p.voices));
    o.set("mode", Json::string(kModes[p.mode < 0 || p.mode > 2 ? 0 : p.mode]));
    o.set("glide", Json::number(p.glide));
    o.set("glideAlways", Json::boolean(p.glideAlways));
    o.set("pressTone", Json::number(p.pressTone));
    o.set("timbreTone", Json::number(p.timbreTone));
    o.set("modWheel", Json::number(p.modWheel));
    o.set("breathLevel", Json::number(p.breathLevel));
    o.set("breathTone", Json::number(p.breathTone));
    return o;
}

/** play.js playFor: the engine's defaults, the built-in preset's own (by name), then the preset's `play`. */
inline mg::Play playFor(int engine, const Json& preset)
{
    const mg::EngineInfo& e = mg::kEngines[engine];
    mg::Play p = toPlay(e.play);
    const std::string name = preset.text("name");
    const size_t colon = name.find(": ");
    const std::string brief = colon == std::string::npos ? name : name.substr(colon + 2);
    for (int k = 0; k < e.presetCount; ++k)
        if (e.presets[k].name && (brief == e.presets[k].name || name == e.presets[k].name)) { p = toPlay(e.presets[k].play); break; }
    readPlay(preset.get("play"), p);
    return p;
}

inline void readRig(const Json& j, mg::Rig& r)
{
    if (! j.isObject()) return;
    auto clamp = [](double x, double lo, double hi) { return x < lo ? lo : x > hi ? hi : x; };
    if (j.get("mpe").isBool()) r.mpe = j.get("mpe").asBool();
    const double b = j.number("bend", r.bend), m = j.number("memberBend", r.memberBend);
    if (std::isfinite(b)) r.bend = clamp(b, 0, 96);
    if (std::isfinite(m)) r.memberBend = clamp(m, 0, 96);
    for (int k = 0; k < 4; ++k) if (j.text("breath") == kBreathFrom[k]) r.breath = k;
}

inline Json rigJson(const mg::Rig& r)
{
    Json o = Json::object();
    o.set("mpe", Json::boolean(r.mpe));
    o.set("bend", Json::number(r.bend));
    o.set("memberBend", Json::number(r.memberBend));
    o.set("breath", Json::string(kBreathFrom[r.breath < 0 || r.breath > 3 ? 0 : r.breath]));
    return o;
}

// ── The host's parameters ───────────────────────────────────────────────────
//
// In this order, for good (a host keeps automation by index): Morph, Macro 1 to 4, Drift, Level.
//   Morph     where a morph stands (0–1); moves a morph when one plays
//   Macro k   the sound's k-th main control (the page's k-th knob), as 0–1 over that setting's range
//   Drift     0: still; above 0, the sound wanders, as far as 0.3 of each setting's range at 1 (the page's How far)
//   Level     the output, in dB (−60 is silence), after the sound's own trim

enum HostParam { kParamMorph, kParamMacro1, kParamMacro2, kParamMacro3, kParamMacro4, kParamDrift, kParamLevel, kParamCount };
inline constexpr int kMacros = 4;
inline constexpr double kDriftWidthAtOne = 0.3;
inline constexpr double kLevelMin = -60, kLevelMax = 6;

/**
 * Each engine's main controls, the macros, in order: packages/menagerie/src/sounds.js MAIN_CONTROLS, word for word
 * (packages/menagerie/src/sounds.test.js reads this table and checks that the two agree).
 */
inline const char* const kMacroTable[][kMacros + 1] = {
    { "subtractive", "cutoff", "resonance", "envAmount", "release" },
    { "fm", "l2", "d2", "feedback", "release" },
    { "additive", "tilt", "oddEven", "formant", "shimmer" },
    { "wavetable", "position", "sweep", "unison", "cutoff" },
    { "wavesequence", "rate", "glide", "cutoff", "release" },
    { "vector", "x", "y", "cutoff", "release" },
    { "phasedist", "dcw", "detune", "line2", "release" },
    { "wavefold", "fold", "symmetry", "foldEnv", "gate" },
    { "formant", "vowel", "buzz", "breathy", "vibrato" },
    { "karplus", "bright", "t60", "pick", "body" },
    { "modal", "bright", "t60", "hardness", "bow" },
    { "waveguide", "breath", "noise", "stiffness", "loss" },
    { "pcm", "start", "cutoff", "attack", "release" },
    { "granular", "position", "size", "density", "pitchJitter" },
    { "clair", "bell", "strike", "decay", "shimmer" },
    { "study", "brightness", "breath", "attack", "release" },
    { "windcore", "bite", "air", "bell", "vibrato" },
};

/** The setting Macro k (0–3) moves on an engine: its index in the engine's settings, or -1. As sounds.js mainControls
 *  does, a control the engine lacks, or one with named steps, is skipped, and the next one takes its place. */
inline int macroParam(int engine, int k)
{
    if (engine < 0 || engine >= mg::kEngineCount || k < 0 || k >= kMacros) return -1;
    const mg::EngineInfo& e = mg::kEngines[engine];
    for (const auto& row : kMacroTable)
    {
        if (std::strcmp(row[0], e.id) != 0) continue;
        int n = 0;
        for (int j = 1; j <= kMacros; ++j)
            for (int i = 0; i < e.paramCount; ++i)
                if (std::strcmp(e.params[i].id, row[j]) == 0 && e.params[i].choices == nullptr) { if (n++ == k) return i; break; }
        return -1;
    }
    return -1;
}

inline double levelGain(double db) { return db <= kLevelMin ? 0.0 : std::pow(10.0, db / 20); }

/** Where a key sounds: an MTS-ESP master's tuning when one is there (and followed), else the page's table. */
struct CoreTuner : mg::Tuner
{
    mg::TableTuner* table = nullptr;          // the audio thread's
    std::atomic<bool> followMts { true };
#ifdef MENAGERIE_MTS
    MTSClient* mts = nullptr;
#endif
    bool pitch(int key, int ch, mg::real& out) override
    {
#ifdef MENAGERIE_MTS
        if (mts != nullptr && followMts.load(std::memory_order_relaxed) && MTS_HasMaster(mts))
        {
            if (key < 0 || key > 127) return false;
            if (MTS_ShouldFilterNote(mts, char(key), (signed char) ch)) return false;
            const double hz = MTS_NoteToFrequency(mts, char(key), (signed char) ch);
            if (hz > 0 && std::isfinite(hz)) { out = 69 + 12 * std::log2(hz / 440); return true; }
        }
#endif
        if (table != nullptr) return table->pitch(key, ch, out);
        out = key;
        return true;
    }
};

/** What plays: one preset on its engine, or a morph between two. Built whole off the audio thread. */
struct Sound
{
    bool morph = false;
    int engine = 0;
    double gain = 1;           // the preset's loudness trim (a morph carries its own)
    mg::Player host;
    mg::MorphPlayerOf<mg::Player> player;
    OwnedAssets assetsA, assetsB;
    mg::Player& first() { return morph ? player.first() : host; }
    void setPlay(const mg::Play& p) { if (morph) { player.first().setPlay(p); player.second().setPlay(p); } else host.setPlay(p); }
    void setRig(const mg::Rig& r) { if (morph) { player.first().setRig(r); player.second().setRig(r); } else host.setRig(r); }
    void setTuner(mg::Tuner* t) { if (morph) { player.first().setTuner(t); player.second().setTuner(t); } else host.setTuner(t); }
    void takeControllers(Sound& o)
    {
        mg::Player& from = o.first();
        if (morph) { player.first().takeControllers(from); player.second().takeControllers(from); } else host.takeControllers(from);
    }
};

class MenagerieCore
{
public:
    explicit MenagerieCore(double sampleRate = 48000)
    {
        mg::useBorrowed();
        mg::prepare();
        fRate = sampleRate;
        fTuner.table = new mg::TableTuner();
#ifdef MENAGERIE_MTS
        fTuner.mts = MTS_RegisterClient();
#endif
        rebuild();
    }

    ~MenagerieCore()
    {
        delete fOffer.exchange(nullptr);
        delete fRetired.exchange(nullptr);
        delete fCur;
        delete fTableOffer.exchange(nullptr);
        delete fTableRetired.exchange(nullptr);
        delete fTuner.table;
#ifdef MENAGERIE_MTS
        if (fTuner.mts) MTS_DeregisterClient(fTuner.mts);
#endif
    }

    /** Not while render() may run (DPF calls it with the plugin deactivated). */
    void setSampleRate(double sr)
    {
        if (sr == fRate && fCur) return;
        fRate = sr;
        delete fOffer.exchange(nullptr);
        delete fRetired.exchange(nullptr);
        delete fCur; fCur = nullptr;
        fNow = 0; fScheduled = 0;
        rebuild();
        if (Sound* s = fOffer.exchange(nullptr)) fCur = s;
    }

    // ── The session the host keeps ──────────────────────────────────────────

    std::string presetText() { foldHostMoves(); const std::lock_guard<std::mutex> lock(fMutex); return fPresetText; }

    std::string sessionText()
    {
        foldHostMoves();
        const std::lock_guard<std::mutex> lock(fMutex);
        Json o = Json::object();
        if (fDriftWidth > 0) { Json d = Json::object(); d.set("width", Json::number(fDriftWidth)); d.set("rate", Json::number(fDriftRate)); o.set("drift", d); }
        else o.set("drift", Json());
        if (! fPlanText.empty()) { bool ok = false; o.set("plan", Json::parse(fPlanText, &ok)); }
        o.set("t", Json::number(std::round(fT.load() * 1000) / 1000));
        o.set("play", playJson(fPlay));
        o.set("rig", rigJson(fRig));
        o.set("tuning", tuningJson());
        o.set("level", Json::number(std::round(fLevelDb.load() * 100) / 100));
        return o.dump();
    }

    /** A preset's JSON text: { ok, name } or { ok: false, why }. Off the audio thread. */
    std::string loadPreset(const std::string& text) { return loadPreset(text, Json()); }

    void restoreSession(const std::string& text)
    {
        bool ok = false;
        const Json o = Json::parse(text, &ok);
        if (! ok || ! o.isObject()) return;
        const double t = std::max(0.0, std::min(1.0, o.number("t", 0)));
        fT.store(t);
        if (o.get("rig").isObject()) setRig(o.get("rig"));
        if (o.get("tuning").isObject()) setTuning(o.get("tuning"));
        if (o.get("plan").isObject()) loadPlan(o.get("plan"), t);
        if (o.get("play").isObject()) setPlay(o.get("play"));
        setDrift(o.get("drift"));
        if (o.get("level").isNumber()) setLevel(o.get("level").asNumber());
    }

    // ── The page's messages (the page's thread) ──────────────────────────────

    bool handle(const std::string& id, const Json& p, Shell& shell)
    {
        collect();
        if (id == "menagerieHello")
        {
            Json o = Json::object();
            const std::string t = presetText();
            o.set("preset", t.empty() ? Json() : Json::string(t));
            bool ok = false;
            o.set("session", Json::parse(sessionText(), &ok));
            shell.emit("menagerieSession", o.dump());
            shell.emit("menagerieTuningState", tuningState().dump());
            return true;
        }
        if (id == "menageriePlay") { setPlay(p.get("play")); return true; }
        if (id == "menagerieRig") { setRig(p.get("rig")); return true; }
        if (id == "menagerieTuning") { setTuning(p); shell.emit("menagerieTuningState", tuningState().dump()); return true; }
        if (id == "menageriePreset")
        {
            shell.emit("menagerieLoaded", loadPreset(p.get("preset").dump(), p.get("drift")));
            return true;
        }
        if (id == "menagerieParams")
        {
            if (fShown.morph) return true;
            Ev e {}; e.kind = Ev::kParams;
            readParams(fShown.engine, p.get("params"), e.params);
            noteMacros(fShown.engine, e.params);
            fRing.push(e);
            remember(p.get("params"));
            if (fDriftWidth > 0) { Ev d {}; d.kind = Ev::kDrift; d.width = fDriftWidth; d.rate = fDriftRate; fRing.push(d); }
            return true;
        }
        if (id == "menagerieMorph")
        {
            const double t = std::max(0.0, std::min(1.0, p.number("t", fT.load())));
            shell.emit("menagerieLoaded", loadPlan(p.get("plan"), t));
            return true;
        }
        if (id == "menagerieT") { setT(p.number("t", 0)); return true; }
        if (id == "menagerieDrift") { setDrift(p.get("drift")); return true; }
        if (id == "menagerieLevel") { setLevel(p.number("db", 0)); return true; }
        if (id == "menagerieReport") { fReportWanted.store(true); return true; }
        if (id == "menagerieMidi") { push(0, p.get("bytes").items()); return true; }
        if (id == "menagerieSchedule")
        {
            for (const auto& e : p.get("events").items()) push(std::max(0.0, e.number("t", 0)), e.get("bytes").items());
            return true;
        }
        if (id == "menagerieStop") { Ev e {}; e.kind = Ev::kStop; fRing.push(e); return true; }
        if (id == "enkerliSaveFile")
        {
            std::vector<uint8_t> bytes;
            if (enkerli::base64Decode(p.text("b64"), bytes)) shell.saveFile(plainName(p.text("name", "menagerie")), bytes);
            return true;
        }
        if (id == "enkerliOpenFile") { shell.openFile(p.text("patterns", "*")); return true; }
        if (enkerli::suitelib::handleLibraryMessage(id, p, shell)) return true;
        return false;
    }

    /** "enkerli {"id":…, "payload":…}", as the page posts it. */
    bool handleWire(const char* msg, size_t length, Shell& shell)
    {
        static const char prefix[] = "enkerli ";
        const size_t n = sizeof prefix - 1;
        if (length < n || std::memcmp(msg, prefix, n) != 0) return false;
        bool ok = false;
        const Json m = Json::parse(msg + n, length - n, &ok);
        if (! ok || ! m.get("id").isString()) return false;
        return handle(m.get("id").asString(), m.get("payload"), shell);
    }

    /** The page's thread, now and then: what the audio thread has to say, and the engines it let go. */
    void idle(Shell& shell)
    {
        collect();
        foldHostMoves();
        // what the host's parameters moved, for the page's knobs, wander and level
        for (uint32_t bits = fMacroShow.exchange(0), k = 0; k < uint32_t(kMacros); ++k)
            if (bits & (1u << k))
            {
                Json o = Json::object(); o.set("index", Json::number(k)); o.set("u", Json::number(fMacroNow[k].load()));
                shell.emit("menagerieMacroMoved", o.dump());
            }
        if (fDriftShow.exchange(false))
        {
            Json o = Json::object();
            const std::lock_guard<std::mutex> lock(fMutex);
            if (fDriftWidth > 0) { Json d = Json::object(); d.set("width", Json::number(fDriftWidth)); d.set("rate", Json::number(fDriftRate)); o.set("drift", d); }
            else o.set("drift", Json());
            shell.emit("menagerieDriftMoved", o.dump());
        }
        if (fLevelShow.exchange(false))
        {
            Json o = Json::object(); o.set("db", Json::number(fLevelDb.load()));
            shell.emit("menagerieLevelMoved", o.dump());
        }
#ifdef MENAGERIE_MTS
        // an MTS-ESP master coming or going, or changing its scale: the page shows which tuning plays
        if (++fIdleCount % 15 == 0)
        {
            const std::string now = tuningState().dump();
            if (now != fTuningShown) { fTuningShown = now; shell.emit("menagerieTuningState", now); }
        }
#endif
        if (fTMoved.exchange(false))
        {
            Json o = Json::object(); o.set("t", Json::number(fT.load()));
            shell.emit("menagerieT", o.dump());
        }
        if (fReportReady.load(std::memory_order_acquire))
        {
            const mg::EngineInfo& e = mg::kEngines[fReportEngine];
            Json params = Json::object();
            for (int i = 0; i < e.paramCount; ++i) params.set(e.params[i].id, Json::number(fReport[i]));
            Json o = Json::object();
            o.set("engine", Json::string(e.id));
            o.set("params", params);
            fReportReady.store(false, std::memory_order_release);
            shell.emit("menagerieWandered", o.dump());
        }
    }

    /** A host parameter for the morph's place (0–1), from the audio thread: moves a morph, if one is playing. */
    void setMorphFromHost(double t)
    {
        t = std::max(0.0, std::min(1.0, t));
        if (fHostT < 0) { fHostT = t; return; }   // the host's first word is its default, not a move
        if (std::fabs(t - fHostT) < 1e-6) return;
        fHostT = t;
        if (fCur && fCur->morph) { fCur->player.setT(t); fT.store(t); fTMoved.store(true); }
    }
    double morphPlace() const { return fT.load(); }

    /** Macro k (0–3) from the host, on the audio thread: the current sound's k-th main control, at u (0–1) of its range.
     *  As with the morph, the host's first word is its default, not a move; a morph doesn't take macros. */
    void setMacroFromHost(int k, double u)
    {
        if (k < 0 || k >= kMacros) return;
        u = std::max(0.0, std::min(1.0, u));
        if (fHostMacro[k] < 0) { fHostMacro[k] = u; return; }
        if (std::fabs(u - fHostMacro[k]) < 1e-6) return;
        fHostMacro[k] = u;
        if (fCur == nullptr || fCur->morph) return;
        const int i = macroParam(fCur->engine, k);
        if (i < 0) return;
        mg::real p[mg::kMaxParams];
        std::memcpy(p, fCur->host.params(), sizeof p);
        p[i] = mg::fromUnit(mg::kEngines[fCur->engine].params[i], u);
        fCur->host.setParams(p);
        if (fDriftOn) startDrift(fPendingWidth, fPendingRate);   // it wanders around the new setting
        fMacroNow[k].store(u);
        fMacroEngine.store(fCur->engine);
        fMacroFold.fetch_or(1u << k);
        fMacroShow.fetch_or(1u << k);
    }

    /** Drift from the host (0–1), on the audio thread: 0 keeps the sound still; above 0 it wanders, as far as
     *  kDriftWidthAtOne at 1, at the rate the page set. The host's first word, if it is the default (0), isn't a move. */
    void setDriftFromHost(double d)
    {
        d = std::max(0.0, std::min(1.0, d));
        if (fHostDrift < 0) { fHostDrift = d; if (d == 0) return; }
        else if (std::fabs(d - fHostDrift) < 1e-6) return;
        fHostDrift = d;
        const double w = d * kDriftWidthAtOne;
        if (fPendingRate <= 0) fPendingRate = 0.3;
        fPendingDrift = w > 0; fPendingWidth = w;
        if (w <= 0) fDriftOn = false;
        else if (fDriftOn) fDrift.setWidth(w);
        else startDrift(w, fPendingRate);
        fDriftNow.store(d);
        fDriftFold.store(true);
        fDriftShow.store(true);
    }

    /** Level from the host, in dB, on the audio thread. The host's first word, if it is the default (0 dB), isn't a move. */
    void setLevelFromHost(double db)
    {
        db = std::max(kLevelMin, std::min(kLevelMax, db));
        if (! fHostLevelSet) { fHostLevelSet = true; fHostLevel = db; if (db == 0) return; }
        else if (std::fabs(db - fHostLevel) < 1e-6) return;
        fHostLevel = db;
        fLevelDb.store(db);
        fLevelShow.store(true);
    }

    /** What a host parameter reads now, whoever moved it last (the host, the page or a new sound). */
    double hostValue(int index) const
    {
        if (index == kParamMorph) return fT.load();
        if (index >= kParamMacro1 && index <= kParamMacro4) return fMacroNow[index - kParamMacro1].load();
        if (index == kParamDrift) return fDriftNow.load();
        if (index == kParamLevel) return fLevelDb.load();
        return 0;
    }
    double level() const { return fLevelDb.load(); }

    static std::string plainName(std::string name)
    {
        for (char& c : name) if (c == '/' || c == '\\' || c == ':' || c == '\0') c = '-';
        while (! name.empty() && name[0] == '.') name.erase(0, 1);
        return name.empty() ? std::string("menagerie") : name.substr(0, 160);
    }

    static std::string fileOpenedPayload(const std::string& name, const std::vector<uint8_t>& bytes)
    {
        Json o = Json::object();
        o.set("name", Json::string(name));
        o.set("b64", Json::string(enkerli::base64Encode(bytes.data(), bytes.size())));
        return o.dump();
    }

    // ── The audio thread ─────────────────────────────────────────────────────

    /** Play a block: the host's MIDI at its frames, the page's notes as they fall due; mono into L, copied to R. */
    void render(float* L, float* R, uint32_t frames, const HostMidi* in, uint32_t inCount)
    {
        // a new engine, when the page thread has taken the last one back
        if (fTableRetired.load(std::memory_order_acquire) == nullptr)
            if (mg::TableTuner* t = fTableOffer.exchange(nullptr, std::memory_order_acq_rel))
            {
                fTableRetired.store(fTuner.table, std::memory_order_release);
                fTuner.table = t;
            }
        if (fRetired.load(std::memory_order_acquire) == nullptr)
            if (Sound* s = fOffer.exchange(nullptr, std::memory_order_acq_rel))
            {
                if (fCur) { s->takeControllers(*fCur); allOff(*fCur); fRetired.store(fCur, std::memory_order_release); }
                fCur = s;
                fDriftOn = false;
                if (fPendingDrift) startDrift(fPendingWidth, fPendingRate);
            }
        Ev e;
        while (fRing.pop(e))
        {
            switch (e.kind)
            {
            case Ev::kNote:
                if (fScheduled < kMaxScheduled)
                {
                    e.at = fNow + uint64_t(std::llround(e.delay * fRate));
                    uint32_t i = fScheduled++;
                    while (i > 0 && fSched[i - 1].at > e.at) { fSched[i] = fSched[i - 1]; --i; }
                    fSched[i] = e;
                }
                break;
            case Ev::kStop: fScheduled = 0; if (fCur) allOff(*fCur); break;
            case Ev::kParams:
                if (fCur && ! fCur->morph) { fCur->host.setParams(e.params); fCur->gain = e.gain > 0 ? e.gain : fCur->gain; }
                break;
            case Ev::kPlay: if (fCur) fCur->setPlay(e.play); break;
            case Ev::kRig: if (fCur) fCur->setRig(e.rig); break;
            case Ev::kT: if (fCur && fCur->morph) fCur->player.setT(e.t); break;
            case Ev::kDrift:
                fPendingDrift = e.width > 0; fPendingWidth = e.width; fPendingRate = e.rate;
                if (e.width > 0) startDrift(e.width, e.rate); else fDriftOn = false;
                break;
            }
        }
        for (uint32_t i = 0; i < frames; ++i) L[i] = 0.f;
        if (fCur == nullptr) { fNow += frames; if (R && R != L) std::memcpy(R, L, frames * sizeof(float)); return; }
        Sound& s = *fCur;
        uint32_t pos = 0, k = 0, done = 0;
        while (pos < frames)
        {
            uint32_t next = frames;
            if (k < inCount) next = std::min(next, std::min(in[k].frame, frames));
            if (done < fScheduled && fSched[done].at < fNow + frames) next = std::min(next, uint32_t(fSched[done].at > fNow + pos ? fSched[done].at - fNow : pos));
            if (next > pos) { play(s, L, pos, next); pos = next; }
            bool any = false;
            while (k < inCount && in[k].frame <= pos) { midi(s, in[k].data, int(in[k].size)); ++k; any = true; }
            while (done < fScheduled && fSched[done].at <= fNow + pos) { midi(s, fSched[done].d, fSched[done].n); ++done; any = true; }
            if (! any && next == frames) break;
        }
        if (done)
        {
            for (uint32_t i = done; i < fScheduled; ++i) fSched[i - done] = fSched[i];
            fScheduled -= done;
        }
        // drift: worklet.js steps it once a block, after the block
        if (fDriftOn && ! s.morph) { double p[mg::kMaxParams]; fDrift.step(frames / fRate, p); s.host.setParams(p); }
        if (fReportWanted.load() && ! fReportReady.load(std::memory_order_acquire) && ! s.morph)
        {
            const double* p = s.host.params();
            for (int i = 0; i < mg::kMaxParams; ++i) fReport[i] = p[i];
            fReportEngine = s.engine;
            fReportWanted.store(false);
            fReportReady.store(true, std::memory_order_release);
        }
        // worklet.js: half level, the preset's trim, and a soft limit
        const double g = 0.5 * (s.morph ? 1.0 : s.gain) * levelGain(fLevelDb.load(std::memory_order_relaxed));
        for (uint32_t i = 0; i < frames; ++i) { const double v = L[i] * g; L[i] = float(v / std::sqrt(1 + v * v)); }
        fNow += frames;
        if (R != nullptr && R != L) std::memcpy(R, L, frames * sizeof(float));
    }

    double sampleRate() const { return fRate; }

private:
    struct Ev
    {
        enum Kind { kNote, kStop, kParams, kT, kDrift, kPlay, kRig } kind = kNote;
        double delay = 0; uint64_t at = 0; uint8_t d[3] {}; int n = 0;
        double params[mg::kMaxParams] {}; double gain = 0; double t = 0; double width = 0, rate = 0;
        mg::Play play; mg::Rig rig;
    };

    /** One writer (the page's thread), one reader (the audio thread). */
    struct Ring
    {
        static constexpr uint32_t kSize = 512;
        Ev buf[kSize];
        std::atomic<uint32_t> head { 0 }, tail { 0 };
        bool push(const Ev& e)
        {
            const uint32_t h = head.load(std::memory_order_relaxed), nh = (h + 1) % kSize;
            if (nh == tail.load(std::memory_order_acquire)) return false;
            buf[h] = e; head.store(nh, std::memory_order_release); return true;
        }
        bool pop(Ev& e)
        {
            const uint32_t t = tail.load(std::memory_order_relaxed);
            if (t == head.load(std::memory_order_acquire)) return false;
            e = buf[t]; tail.store((t + 1) % kSize, std::memory_order_release); return true;
        }
    };

    /** What the page's thread last sent: enough to know whether new settings need a new engine. */
    struct Shown { bool morph = false; int engine = 0; std::string assetsKey; };

    void play(Sound& s, float* L, uint32_t from, uint32_t to)
    {
        if (s.morph) s.player.render(L, int(from), int(to));
        else s.host.render(L, int(from), int(to));
    }

    void midi(Sound& s, const uint8_t* d, int size)
    {
        if (size < 1) return;
#ifdef MENAGERIE_MTS
        // MIDI Tuning Standard messages tune the plugin themselves (when no master is there)
        if (d[0] == 0xf0) { if (fTuner.mts) MTS_ParseMIDIDataU(fTuner.mts, d, size); return; }
#endif
        if (d[0] >= 0xf0) return;
        if (! s.morph) { s.host.midi(d, size); return; }
        // worklet.js: in a morph, the mod wheel (channel 1's, or any channel's outside MPE) moves the morph
        const int kind = d[0] & 0xf0, a = size > 1 ? d[1] : 0, b = size > 2 ? d[2] : 0;
        if (kind == 0xb0 && a == 1) { s.player.setT(b / 127.0); fT.store(b / 127.0); fTMoved.store(true); return; }
        s.player.midi(d, size);
    }

    static void allOff(Sound& s) { if (s.morph) s.player.allOff(); else s.host.allOff(); }

    void startDrift(double width, double rate)
    {
        if (! fCur || fCur->morph) { fDriftOn = false; return; }
        fDrift.start(fCur->engine, fCur->host.params(), width, rate);
        fDriftOn = true;
    }

    void push(double delay, const std::vector<Json>& bytes)
    {
        if (bytes.empty() || bytes.size() > 3) return;
        Ev e {};
        e.delay = delay;
        e.n = int(bytes.size());
        for (size_t i = 0; i < bytes.size(); ++i) e.d[i] = uint8_t(int(bytes[i].asNumber()) & 0xff);
        fRing.push(e);
    }

    /** Delete what the audio thread let go of. The page's thread. */
    void collect() { delete fRetired.exchange(nullptr, std::memory_order_acq_rel); collectTables(); }

    void offer(Sound* s)
    {
        collect();
        delete fOffer.exchange(s, std::memory_order_acq_rel);   // one the audio thread never took is simply replaced
    }

    std::string loadPreset(const std::string& text, const Json& drift)
    {
        bool ok = false;
        const Json p = Json::parse(text, &ok);
        Json o = Json::object();
        auto fail = [&](const char* why) { o.set("ok", Json::boolean(false)); o.set("why", Json::string(why)); return o.dump(); };
        if (! ok || ! p.isObject()) return fail("not JSON");
        const Json& preset = p.get("format").asString() == "menagerie-preset" || p.has("engine") ? p : p.get("payload");
        const int engine = mg::engineIndex(preset.text("engine").c_str());
        if (engine < 0) return fail("not one of Menagerie's engines");
        double params[mg::kMaxParams];
        readParams(engine, preset.get("params"), params);
        const double gain = std::pow(10.0, preset.number("level", 0) / 20);
        const std::string assetsKey = preset.get("assets").dump();
        const mg::Play play = playFor(engine, preset);
        noteMacros(engine, params);
        fMacroFold.store(0);   // a host move before this sound belongs to the one before
        if (! fShown.morph && fShown.engine == engine && fShown.assetsKey == assetsKey)
        {
            Ev e {}; e.kind = Ev::kParams; std::memcpy(e.params, params, sizeof params); e.gain = gain;
            fRing.push(e);
            Ev q {}; q.kind = Ev::kPlay; q.play = play; fRing.push(q);
        }
        else
        {
            Sound* s = new Sound();
            s->engine = engine; s->gain = gain;
            readAssets(preset.get("assets"), s->assetsA);
            s->host.setRig(fRig);
            s->host.setPlay(play);
            s->host.setEngine(engine, fRate);
            s->host.setTuner(&fTuner);
            if (s->assetsA.any()) s->host.setAssets(&s->assetsA.assets);
            s->host.setParams(params);
            fShown = { false, engine, assetsKey };
            offer(s);
        }
        {
            const std::lock_guard<std::mutex> lock(fMutex);
            fPresetText = preset.dump();
            fPlanText.clear();
            fPlay = play;
        }
        setDrift(drift);
        o.set("ok", Json::boolean(true));
        o.set("name", Json::string(preset.text("name", mg::kEngines[engine].name)));
        o.set("play", playJson(play));
        return o.dump();
    }

    std::string loadPlan(const Json& plan, double t)
    {
        Json o = Json::object();
        auto fail = [&](const char* why) { o.set("ok", Json::boolean(false)); o.set("why", Json::string(why)); return o.dump(); };
        const Json& a = plan.get("a");
        const Json& b = plan.get("b");
        const bool bridged = plan.text("kind") == "bridge";
        const Json& bridge = plan.get("bridge");
        const int ea = mg::engineIndex(a.text("engine").c_str()), eb = mg::engineIndex(b.text("engine").c_str());
        if (ea < 0 || eb < 0) return fail("a morph between two of Menagerie's engines");
        if (! bridged && ea != eb) return fail("a glide stays on one engine; across engines, a morph needs its bridge");
        if (bridged && mg::engineIndex(bridge.text("engine").c_str()) != eb) return fail("the bridge is on the second engine");
        Sound* s = new Sound();
        s->morph = true; s->engine = ea;
        mg::MorphPlan mp;
        mp.engineA = ea; mp.engineB = eb; mp.bridged = bridged;
        readParams(ea, a.get("params"), mp.a);
        readParams(eb, b.get("params"), mp.b);
        if (bridged) readParams(eb, bridge.get("params"), mp.bridge);
        mp.levelA = a.number("level", 0); mp.levelB = b.number("level", 0); mp.levelBridge = bridged ? bridge.number("level", 0) : 0;
        readAssets(a.get("assets"), s->assetsA);
        readAssets(b.get("assets"), s->assetsB);
        const mg::Play play = playFor(ea, a);
        s->player.first().setRig(fRig); s->player.second().setRig(fRig);
        s->player.first().setPlay(play); s->player.second().setPlay(play);
        s->player.setPlan(mp, fRate);
        s->setTuner(&fTuner);
        s->player.setAssets(s->assetsA.any() ? &s->assetsA.assets : nullptr, s->assetsB.any() ? &s->assetsB.assets : nullptr);
        s->player.setT(t);
        fT.store(t);
        fShown = { true, ea, std::string() };
        offer(s);
        {
            const std::lock_guard<std::mutex> lock(fMutex);
            fPlanText = plan.dump();
            fPlay = play;
        }
        o.set("ok", Json::boolean(true));
        o.set("name", Json::string(a.text("name", "A") + " to " + b.text("name", "B")));
        o.set("play", playJson(play));
        return o.dump();
    }

    /** The page's play settings: the sound's from now on (the session keeps them; the page keeps them in its preset). */
    void setPlay(const Json& j)
    {
        mg::Play p;
        {
            const std::lock_guard<std::mutex> lock(fMutex);
            readPlay(j, fPlay);
            p = fPlay;
        }
        Ev e {}; e.kind = Ev::kPlay; e.play = p; fRing.push(e);
    }

    void setRig(const Json& j)
    {
        mg::Rig r;
        {
            const std::lock_guard<std::mutex> lock(fMutex);
            readRig(j, fRig);
            r = fRig;
        }
        Ev e {}; e.kind = Ev::kRig; e.rig = r; fRing.push(e);
    }

    /** { name, pitches: [128] | null, followMts }: a table of fractional MIDI notes (null or NaN: no such key). */
    void setTuning(const Json& j)
    {
        if (j.get("followMts").isBool()) fTuner.followMts.store(j.get("followMts").asBool());
        if (! j.has("pitches")) return;
        auto* t = new mg::TableTuner();
        const Json& p = j.get("pitches");
        const bool table = p.isArray() && p.size() == 128;
        if (table)
            for (size_t k = 0; k < 128; ++k) { const Json& x = p[k]; t->table[k] = x.isNumber() ? x.asNumber() : NAN; }
        {
            const std::lock_guard<std::mutex> lock(fMutex);
            fTuningName = table ? j.text("name", "Tuning") : std::string();
            fTuningPitches = table ? p.dump() : std::string();
        }
        collectTables();
        delete fTableOffer.exchange(t, std::memory_order_acq_rel);
    }

    Json tuningJson() const
    {
        Json o = Json::object();
        o.set("name", Json::string(fTuningName));
        bool ok = false;
        o.set("pitches", fTuningPitches.empty() ? Json() : Json::parse(fTuningPitches, &ok));
        o.set("followMts", Json::boolean(fTuner.followMts.load()));
        return o;
    }

    /** Which tuning plays now: an MTS-ESP master's (and its scale's name), the page's table, or none. */
    Json tuningState()
    {
        Json o = Json::object();
        bool master = false; std::string mtsName;
#ifdef MENAGERIE_MTS
        if (fTuner.mts && MTS_HasMaster(fTuner.mts)) { master = true; if (const char* n = MTS_GetScaleName(fTuner.mts)) mtsName = n; }
        o.set("mtsAvailable", Json::boolean(true));
#else
        o.set("mtsAvailable", Json::boolean(false));
#endif
        o.set("mts", Json::boolean(master));
        o.set("mtsName", Json::string(mtsName));
        o.set("followMts", Json::boolean(fTuner.followMts.load()));
        const std::lock_guard<std::mutex> lock(fMutex);
        o.set("name", Json::string(fTuningName));
        return o;
    }

    void collectTables() { delete fTableRetired.exchange(nullptr, std::memory_order_acq_rel); }

    void setT(double t)
    {
        t = std::max(0.0, std::min(1.0, t));
        fT.store(t);
        Ev e {}; e.kind = Ev::kT; e.t = t; fRing.push(e);
    }

    void setDrift(const Json& d)
    {
        Ev e {}; e.kind = Ev::kDrift;
        if (d.isObject()) { e.width = std::max(0.0, d.number("width", 0.08)); e.rate = std::max(0.0, d.number("rate", 0.3)); }
        {
            const std::lock_guard<std::mutex> lock(fMutex);
            fDriftWidth = e.width; fDriftRate = e.rate;
        }
        fDriftNow.store(std::min(1.0, e.width / kDriftWidthAtOne));
        fDriftFold.store(false);
        fRing.push(e);
    }

    /** The page's level (dB), or the session's. */
    void setLevel(double db) { fLevelDb.store(std::isfinite(db) ? std::max(kLevelMin, std::min(kLevelMax, db)) : 0.0); }

    /** Where the macros stand on a sound (for the host to read). The page's thread. */
    void noteMacros(int engine, const double* params)
    {
        const mg::EngineInfo& e = mg::kEngines[engine];
        for (int k = 0; k < kMacros; ++k)
        {
            const int i = macroParam(engine, k);
            fMacroNow[k].store(i >= 0 ? double(mg::toUnit(e.params[i], params[i])) : 0.5);
        }
    }

    /** The host's moves become the session's: the preset's settings and the drift. The page's thread (or the host's,
     *  asking for the state); the audio thread only sets the flags and values these read. */
    void foldHostMoves()
    {
        const uint32_t bits = fMacroFold.exchange(0);
        const bool drift = fDriftFold.exchange(false);
        if (! bits && ! drift) return;
        const std::lock_guard<std::mutex> lock(fMutex);
        if (drift)
        {
            fDriftWidth = std::round(fDriftNow.load() * kDriftWidthAtOne * 1e6) / 1e6;
            if (fDriftRate <= 0) fDriftRate = 0.3;
        }
        if (! bits || fPresetText.empty()) return;
        bool ok = false;
        Json p = Json::parse(fPresetText, &ok);
        if (! ok || ! p.isObject()) return;
        const int engine = mg::engineIndex(p.text("engine").c_str());
        if (engine < 0 || engine != fMacroEngine.load()) return;
        const mg::EngineInfo& e = mg::kEngines[engine];
        Json params = Json::object();
        const Json& was = p.get("params");
        if (was.isObject()) params = was;
        else if (was.isArray()) for (int i = 0; i < e.paramCount && i < int(was.size()); ++i) params.set(e.params[i].id, was[size_t(i)]);
        for (int k = 0; k < kMacros; ++k)
            if (bits & (1u << k))
            {
                const int i = macroParam(engine, k);
                if (i >= 0) params.set(e.params[i].id, Json::number(double(mg::fromUnit(e.params[i], fMacroNow[k].load()))));
            }
        p.set("params", params);
        fPresetText = p.dump();
    }

    /** New settings are the preset's from now on (the host keeps them with the project). */
    void remember(const Json& params)
    {
        const std::lock_guard<std::mutex> lock(fMutex);
        bool ok = false;
        Json p = Json::parse(fPresetText, &ok);
        if (! ok || ! p.isObject()) return;
        p.set("params", params);
        fPresetText = p.dump();
    }

    /** The sound the session holds, made again (a new sample rate, a new plugin). */
    void rebuild()
    {
        std::string preset, plan;
        {
            const std::lock_guard<std::mutex> lock(fMutex);
            preset = fPresetText; plan = fPlanText;
        }
        fShown = Shown();
        if (! plan.empty()) { bool ok = false; const Json p = Json::parse(plan, &ok); if (ok) { loadPlan(p, fT.load()); return; } }
        if (! preset.empty()) { bool ok = false; const Json d = Json::parse(sessionText(), &ok); loadPreset(preset, d.get("drift")); return; }
        // a first sound, so the plugin plays something before the page has said a word: FM's Bell
        Json p = Json::object();
        p.set("format", Json::string("menagerie-preset"));
        p.set("name", Json::string("FM: Bell"));
        p.set("engine", Json::string("fm"));
        const int fm = mg::engineIndex("fm");
        const mg::EngineInfo& e = mg::kEngines[fm];
        Json params = Json::object();
        for (int k = 0; k < e.presetCount; ++k)
            if (std::strcmp(e.presets[k].name, "Bell") == 0)
            {
                for (int i = 0; i < e.paramCount; ++i) params.set(e.params[i].id, Json::number(e.presets[k].values[i]));
                p.set("level", Json::number(e.presets[k].level));
            }
        p.set("params", params);
        loadPreset(p.dump(), Json());
        const std::lock_guard<std::mutex> lock(fMutex);
        fPresetText.clear();   // a default, not something to keep
    }

    static constexpr uint32_t kMaxScheduled = 1024;
    double fRate = 48000;

    // the page's thread
    Shown fShown;
    mutable std::mutex fMutex;
    std::string fPresetText, fPlanText;
    double fDriftWidth = 0, fDriftRate = 0.3;
    mg::Play fPlay;
    mg::Rig fRig;
    std::string fTuningName, fTuningPitches, fTuningShown;
    unsigned fIdleCount = 0;

    // between the two
    std::atomic<Sound*> fOffer { nullptr }, fRetired { nullptr };
    std::atomic<mg::TableTuner*> fTableOffer { nullptr }, fTableRetired { nullptr };
    CoreTuner fTuner;   // its table is the audio thread's; the page's thread hands a new one over
    Ring fRing;
    std::atomic<double> fT { 0 };
    std::atomic<bool> fTMoved { false }, fReportWanted { false }, fReportReady { false };
    // the host's parameters: where each stands, and what the host moved that the session and the page should hear
    std::atomic<double> fMacroNow[kMacros] { { 0.5 }, { 0.5 }, { 0.5 }, { 0.5 } };
    std::atomic<double> fDriftNow { 0 }, fLevelDb { 0 };
    std::atomic<int> fMacroEngine { -1 };
    std::atomic<uint32_t> fMacroFold { 0 }, fMacroShow { 0 };
    std::atomic<bool> fDriftFold { false }, fDriftShow { false }, fLevelShow { false };
    double fReport[mg::kMaxParams] {};
    int fReportEngine = 0;

    // the audio thread
    Sound* fCur = nullptr;
    mg::Drift fDrift;
    bool fDriftOn = false, fPendingDrift = false;
    double fPendingWidth = 0, fPendingRate = 0.3;
    double fHostT = -1, fHostMacro[kMacros] { -1, -1, -1, -1 }, fHostDrift = -1, fHostLevel = 0;
    bool fHostLevelSet = false;
    Ev fSched[kMaxScheduled];
    uint32_t fScheduled = 0;
    uint64_t fNow = 0;
};

} // namespace menagerieplug

#endif
