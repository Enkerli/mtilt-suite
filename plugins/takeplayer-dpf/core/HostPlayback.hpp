/*
 * The Take Player playing a take into the host: its sounds on the plugin's
 * output, its MIDI on the plugin's MIDI out, on the host's clock.
 *
 * The page still decides everything about the take (which sounds are heard,
 * where each begins, how the MIDI is lined up with them, which parts are
 * hidden). It hands the result over whole, off the audio thread:
 *
 *   takePlayerHostLoad   { sounds: [{ wav: b64, start, on }…], length,
 *                          events: [[t, b0, b1, b2?]…], setup: [[b0, b1, b2]…],
 *                          tempo: [[sec, beat, bpm]…] }
 *                        → takePlayerHostLoaded { ok, seconds?, error? }
 *                          (the older { wav, soundStart } form is one sound)
 *   takePlayerHostUpdate { the same, with sounds: [{ start, on }…] and no wav }
 *                        the same sounds, in the same order, kept from the last
 *                        load: a part shown or hidden, the timing nudged, Hear
 *                        input turned on. → takePlayerHostLoaded, and
 *                        { ok: false, again: true } when it needs a full load.
 *   takePlayerHostPlay   { from }      play on the plugin's own clock, from there
 *   takePlayerHostStop   {}
 *   takePlayerHostSeek   { to }
 *   takePlayerHostLoop   { on }
 *   takePlayerHostFollow { on }        follow the host's transport (on unless the page says otherwise)
 *   takePlayerHostTempo  { on }        follow the host's tempo too (on unless the page says otherwise)
 *
 * and the shell tells the page where the take is, so its cursor follows:
 *
 *   takePlayerHostState  { playing, at, following, tempo, rate }   (stateJson(), sent from the page's idle)
 *
 * Every sound marked `on` is mixed: the one heard (a recording, or the page's
 * sketch synth when the take has none), each part's own audio, the voice
 * input when the musicker hears it. The MIDI is whatever the page sends:
 * notes, breath and expression, pitch bend, channel and key pressure, slide
 * (CC74). `setup` is what a synth must hear before any of it makes sense (the
 * bend range of each channel that bends, as RPN 0), sent again each time
 * playing starts or jumps, since a host can start anywhere in the take.
 *
 * Which clock: while the host's transport runs (and following is on), the
 * host says where the take is.
 *
 *   - Following the tempo (when the take has one, from its MIDI, and the host
 *     reports beats): the take's beat 0 (the start of its MIDI) is at the
 *     host's beat 0, and the take moves through its own tempo map at the
 *     host's tempo. Its MIDI is simply sent faster or slower; its sound is
 *     time-stretched (pitch kept) by overlap-adding 40 ms grains, each placed
 *     where it best continues the last (WSOLA). At the take's own tempo this
 *     gives back the sound sample for sample. Nobody has listened to the
 *     stretch yet: expect the usual granular smear on transients and on very
 *     large changes.
 *   - Not following the tempo (or no tempo to follow): the take plays at its
 *     own speed from the start of the host's timeline, as before.
 *
 * Where the host is comes from its beats when it gives them (seconds are
 * beats × 60 / tempo), else from its frame count. That isn't a nicety: DPF's
 * CLAP wrapper (which the Mac and iPad builds go through) puts the CLAP
 * steady time in `frame`, a sample count since the plugin started, not the
 * song position; following `frame` there started a take wherever that count
 * happened to be. With a tempo change inside the host's project, beats × 60 /
 * tempo is not the song's seconds; following the tempo has no such problem.
 *
 * When the host is stopped, Play on the page runs the plugin's own clock, at
 * the take's own tempo.
 *
 * The audio thread never waits: render() takes the take with a try_lock and
 * plays silence for a block in the rare case a new take is being swapped in.
 * A take is freed on the page's thread. Every note this starts, it ends: a stop,
 * a jump, a loop and a new take all send note-offs for whatever is sounding,
 * and put back to rest any channel this bent or pressed.
 *
 * Free of DPF, so tests/host_test.cpp runs it on its own.
 */
#ifndef TAKEPLAYER_HOST_PLAYBACK_HPP_INCLUDED
#define TAKEPLAYER_HOST_PLAYBACK_HPP_INCLUDED

#include "../../consort-dpf/core/Json.hpp"

#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <memory>
#include <mutex>
#include <string>
#include <vector>

namespace takeplayer {

/** A sound, as floats at its own rate, two channels (mono is copied to both). */
struct Pcm
{
    std::vector<float> left, right;
    double rate = 0.0;
    size_t frames() const { return left.size(); }
};

/**
 * Reads a WAV file: PCM at 8, 16, 24 or 32 bits, or float at 32 or 64 bits,
 * any number of channels (the first two are kept). The page turns any other
 * sound into a WAV before sending it (it can decode what the browser can).
 */
inline bool readWav(const uint8_t* d, size_t n, Pcm& out, std::string& error)
{
    auto u16 = [&](size_t i) { return (uint32_t) d[i] | ((uint32_t) d[i + 1] << 8); };
    auto u32 = [&](size_t i) { return u16(i) | (u16(i + 2) << 16); };
    if (n < 12 || std::memcmp(d, "RIFF", 4) != 0 || std::memcmp(d + 8, "WAVE", 4) != 0) { error = "not a WAV file"; return false; }
    uint32_t format = 0, channels = 0, rate = 0, bits = 0;
    const uint8_t* data = nullptr;
    size_t dataSize = 0;
    for (size_t i = 12; i + 8 <= n;)
    {
        const uint32_t size = u32(i + 4);
        const size_t body = i + 8, room = std::min<size_t>(size, n - body);
        if (std::memcmp(d + i, "fmt ", 4) == 0 && room >= 16)
        {
            format = u16(body); channels = u16(body + 2); rate = u32(body + 4); bits = u16(body + 14);
            if (format == 0xFFFE && room >= 26) format = u16(body + 24);   // WAVE_FORMAT_EXTENSIBLE: the sub-format's first two bytes
        }
        else if (std::memcmp(d + i, "data", 4) == 0) { data = d + body; dataSize = room; }
        i = body + size + (size & 1);
    }
    if (data == nullptr || channels == 0 || rate == 0) { error = "a WAV file with no sound in it"; return false; }
    const bool isFloat = format == 3, isInt = format == 1;
    if (! ((isInt && (bits == 8 || bits == 16 || bits == 24 || bits == 32)) || (isFloat && (bits == 32 || bits == 64))))
    { error = "a kind of WAV this can't read (" + std::to_string(bits) + "-bit, format " + std::to_string(format) + ")"; return false; }
    const size_t bytes = bits / 8, frame = bytes * channels, frames = dataSize / frame;
    out.rate = rate;
    out.left.resize(frames);
    out.right.resize(frames);
    auto sample = [&](const uint8_t* p) -> float {
        if (isFloat && bits == 32) { float f; std::memcpy(&f, p, 4); return f; }
        if (isFloat) { double f; std::memcpy(&f, p, 8); return (float) f; }
        switch (bits)
        {
            case 8:  return ((int) p[0] - 128) / 128.0f;
            case 16: return (int16_t) (p[0] | (p[1] << 8)) / 32768.0f;
            case 24: { int32_t v = (int32_t) ((uint32_t) p[0] << 8 | (uint32_t) p[1] << 16 | (uint32_t) p[2] << 24); return (v >> 8) / 8388608.0f; }
            default: { int32_t v; std::memcpy(&v, p, 4); return v / 2147483648.0f; }
        }
    };
    for (size_t f = 0; f < frames; ++f)
    {
        const uint8_t* p = data + f * frame;
        out.left[f] = sample(p);
        out.right[f] = channels > 1 ? sample(p + bytes) : out.left[f];
    }
    return true;
}

/** One MIDI message in the take, in seconds. */
struct TakeEvent
{
    double t = 0.0;
    uint8_t bytes[3] = { 0, 0, 0 };
    uint8_t size = 0;
};

/** One sound of the take: where it begins in the take, and whether it is heard. */
struct TakeSound
{
    std::shared_ptr<const Pcm> pcm;   // shared with the take an update replaced: never freed on the audio thread
    double start = 0.0;
    bool on = true;
};

/** A point of the take's tempo map: at `sec` seconds the take is at `beat` (quarter notes), going at `bpm`. */
struct TempoPoint
{
    double sec = 0.0, beat = 0.0, bpm = 120.0;
};

/** What the page hands over: the sounds, the MIDI, what a synth must hear first, the tempo, and how long the take is. */
struct HostTake
{
    static constexpr size_t kMaxSounds = 16;   // more than that in one take are left out (the page says which)
    std::vector<TakeSound> sounds;
    double length = 0.0;
    std::vector<TakeEvent> events;   // sorted by time
    std::vector<TakeEvent> setup;    // t unused
    std::vector<TempoPoint> tempo;   // sorted by beat; empty: the take has no tempo to follow

    /** Seconds into the take at a beat, through the tempo map (before its first point, at its first tempo). */
    double secAtBeat(double beat) const
    {
        size_t k = 0;
        while (k + 1 < tempo.size() && tempo[k + 1].beat <= beat) ++k;
        return tempo[k].sec + (beat - tempo[k].beat) * 60.0 / tempo[k].bpm;
    }
};

/** Where the host is, for one block: valid only if the host said. */
struct HostClock
{
    bool valid = false;
    bool playing = false;
    double seconds = 0.0;
    bool hasBeats = false;   // the host reports its position in beats, and its tempo
    double beats = 0.0;      // quarter notes from the start of the host's timeline
    double bpm = 0.0;
};

/**
 * A HostClock from what DPF's TimePosition holds (see the file comment for why
 * beats win over the frame count when there are beats).
 */
inline HostClock hostClockFrom(bool playing, uint64_t frame, double sampleRate,
                               bool bbtValid, int32_t bar, int32_t beat, double tick, double ticksPerBeat,
                               double beatsPerBar, double beatsPerMinute)
{
    HostClock c;
    c.valid = true;
    c.playing = playing;
    c.seconds = sampleRate > 0.0 ? (double) frame / sampleRate : 0.0;
    if (bbtValid && ticksPerBeat > 0.0 && beatsPerMinute > 0.0 && bar >= 1 && beat >= 1)
    {
        c.hasBeats = true;
        c.bpm = beatsPerMinute;
        c.beats = (bar - 1) * beatsPerBar + (beat - 1) + tick / ticksPerBeat;
        c.seconds = c.beats * 60.0 / beatsPerMinute;
    }
    return c;
}

class HostPlayback
{
public:
    // ── The page's side (its thread) ──

    /** Swaps a take in. The old one is freed here, never on the audio thread. */
    void load(std::unique_ptr<HostTake> take)
    {
        if (take) std::stable_sort(take->events.begin(), take->events.end(), [](const TakeEvent& a, const TakeEvent& b) { return a.t < b.t; });
        {
            const std::lock_guard<std::mutex> lock(fTakeMutex);
            std::swap(fTake, take);
            fFresh = true;
        }
        fLength.store(fTake ? fTake->length : 0.0);
    }

    void play(double from) { fOwnAt.store(std::max(0.0, from)); fJumped.store(true); fOwnPlaying.store(true); }
    void stop() { fOwnPlaying.store(false); }
    void seek(double to) { fOwnAt.store(std::max(0.0, to)); fJumped.store(true); }
    void setLoop(bool on) { fLoop.store(on); }
    void setFollow(bool on) { fFollow.store(on); }
    void setFollowTempo(bool on) { fFollowTempo.store(on); }

    bool playing() const { return fPlaying.load(); }
    double at() const { return fAt.load(); }
    bool following() const { return fFollowing.load(); }
    bool followingTempo() const { return fTempoNow.load(); }
    double rate() const { return fRate.load(); }

    /** { playing, at, following, tempo, rate }, for the page's cursor. */
    std::string stateJson() const
    {
        enkerli::Json o = enkerli::Json::object();
        o.set("playing", enkerli::Json::boolean(playing()));
        o.set("at", enkerli::Json::number(std::round(at() * 1000.0) / 1000.0));
        o.set("following", enkerli::Json::boolean(following()));
        o.set("tempo", enkerli::Json::boolean(followingTempo()));
        o.set("rate", enkerli::Json::number(std::round(rate() * 1000.0) / 1000.0));
        return o.dump();
    }

    /** The messages above; false when the id isn't one of them. `reply` is (id, payload json). */
    template <class Reply>
    bool handle(const std::string& id, const enkerli::Json& p, Reply&& reply)
    {
        auto flag = [&](bool otherwise) { return p.get("on").isBool() ? p.get("on").asBool() : otherwise; };
        if (id == "takePlayerHostPlay") { play(p.number("from", fOwnAt.load())); return true; }
        if (id == "takePlayerHostStop") { stop(); return true; }
        if (id == "takePlayerHostSeek") { seek(p.number("to", 0.0)); return true; }
        if (id == "takePlayerHostLoop") { setLoop(flag(false)); return true; }
        if (id == "takePlayerHostFollow") { setFollow(flag(true)); return true; }
        if (id == "takePlayerHostTempo") { setFollowTempo(flag(true)); return true; }
        if (id != "takePlayerHostLoad" && id != "takePlayerHostUpdate") return false;
        enkerli::Json o = enkerli::Json::object();
        std::string error;
        bool again = false;
        std::unique_ptr<HostTake> take;
        if (id == "takePlayerHostLoad") take = takeFrom(p, error);
        else
        {
            // The sounds the page sent last, by position: copied under the lock, so the audio thread can't be
            // swapping them meanwhile (it never swaps; only load() does, on this thread, but say it anyway).
            std::vector<std::shared_ptr<const Pcm>> kept;
            {
                const std::lock_guard<std::mutex> lock(fTakeMutex);
                if (fTake) for (const TakeSound& s : fTake->sounds) kept.push_back(s.pcm);
            }
            take = takeFrom(p, error, &kept, &again);
        }
        if (take)
        {
            o.set("ok", enkerli::Json::boolean(true));
            o.set("seconds", enkerli::Json::number(take->length));
            load(std::move(take));
        }
        else
        {
            o.set("ok", enkerli::Json::boolean(false));
            o.set("error", enkerli::Json::string(error));
            if (again) o.set("again", enkerli::Json::boolean(true));
        }
        reply("takePlayerHostLoaded", o.dump());
        return true;
    }

    /**
     * A take from takePlayerHostLoad's payload, or from takePlayerHostUpdate's when `kept` holds the sounds
     * of the last load (then a sound count that doesn't match sets `again`: the page sends a full load).
     * A take may have no sound (only MIDI) or no MIDI.
     */
    static std::unique_ptr<HostTake> takeFrom(const enkerli::Json& p, std::string& error,
                                              const std::vector<std::shared_ptr<const Pcm>>* kept = nullptr, bool* again = nullptr)
    {
        std::unique_ptr<HostTake> take(new HostTake());
        auto readSound = [&](const std::string& b64, double start, bool on) -> bool {
            if (take->sounds.size() >= HostTake::kMaxSounds) return true;
            if (b64.empty())   // a sound the page couldn't decode: silent, and still in its place, so an update lines up
            {
                take->sounds.push_back({ nullptr, std::max(0.0, start), on });
                return true;
            }
            std::vector<uint8_t> bytes;
            if (! enkerli::base64Decode(b64, bytes)) { error = "the sound didn't arrive whole"; return false; }
            std::shared_ptr<Pcm> pcm(new Pcm());
            if (! readWav(bytes.data(), bytes.size(), *pcm, error)) return false;
            take->sounds.push_back({ std::move(pcm), std::max(0.0, start), on });
            return true;
        };
        const auto& list = p.get("sounds").items();
        if (kept != nullptr)
        {
            if (std::min(list.size(), HostTake::kMaxSounds) != kept->size())
            {
                if (again) *again = true;
                error = "the sounds changed: they need sending again";
                return nullptr;
            }
            for (size_t i = 0; i < list.size() && i < HostTake::kMaxSounds; ++i)
                take->sounds.push_back({ (*kept)[i], std::max(0.0, list[i].number("start", 0.0)), ! list[i].get("on").isBool() || list[i].get("on").asBool() });
        }
        else if (p.get("sounds").isArray())
        {
            for (const enkerli::Json& s : list)
                if (! readSound(s.text("wav"), s.number("start", 0.0), ! s.get("on").isBool() || s.get("on").asBool())) return nullptr;
        }
        else if (! p.text("wav").empty() && ! readSound(p.text("wav"), p.number("soundStart", 0.0), true))   // the older form: one sound, or none
            return nullptr;

        // [t, b0, b1, b2?]: channel messages only; data bytes kept to 7 bits.
        auto event = [](const enkerli::Json& e, bool timed, TakeEvent& ev) -> bool {
            const auto& v = e.items();
            const size_t first = timed ? 1 : 0;
            if (v.size() < first + 2 || v.size() > first + 3) return false;
            ev.t = timed ? v[0].asNumber(-1.0) : 0.0;
            const int status = (int) v[first].asNumber(0);
            if (ev.t < 0.0 || status < 0x80 || status > 0xEF) return false;
            ev.size = (uint8_t) (v.size() - first);
            ev.bytes[0] = (uint8_t) status;
            for (size_t k = 1; k < ev.size; ++k) ev.bytes[k] = (uint8_t) std::max(0, std::min(127, (int) v[first + k].asNumber(0)));
            return true;
        };
        for (const enkerli::Json& e : p.get("events").items())
        {
            TakeEvent ev;
            if (event(e, true, ev)) take->events.push_back(ev);
        }
        for (const enkerli::Json& e : p.get("setup").items())
        {
            TakeEvent ev;
            if (event(e, false, ev)) take->setup.push_back(ev);
        }
        for (const enkerli::Json& e : p.get("tempo").items())
        {
            const auto& v = e.items();
            if (v.size() != 3) continue;
            TempoPoint tp { v[0].asNumber(NAN), v[1].asNumber(NAN), v[2].asNumber(0.0) };
            if (std::isfinite(tp.sec) && std::isfinite(tp.beat) && tp.bpm >= 1.0 && tp.bpm <= 2000.0) take->tempo.push_back(tp);
        }
        std::stable_sort(take->tempo.begin(), take->tempo.end(), [](const TempoPoint& a, const TempoPoint& b) { return a.beat < b.beat; });

        double soundEnd = 0.0;
        for (const TakeSound& s : take->sounds)
            if (s.pcm && s.pcm->rate > 0.0) soundEnd = std::max(soundEnd, s.start + s.pcm->frames() / s.pcm->rate);
        double lastEvent = 0.0;
        for (const TakeEvent& e : take->events) lastEvent = std::max(lastEvent, e.t);
        take->length = std::max({ p.number("length", 0.0), soundEnd, lastEvent });
        if (take->length <= 0.0) { error = "an empty take"; return nullptr; }
        return take;
    }

    // ── The audio thread ──

    /**
     * Fills `frames` of left and right (it writes every sample) and sends the
     * take's MIDI through `midi(frameOffset, bytes, size)`, in time order.
     */
    template <class Midi>
    void render(float* left, float* right, uint32_t frames, double sampleRate, const HostClock& host, Midi&& midi)
    {
        std::fill(left, left + frames, 0.0f);
        std::fill(right, right + frames, 0.0f);
        std::unique_lock<std::mutex> lock(fTakeMutex, std::try_to_lock);
        if (! lock.owns_lock() || sampleRate <= 0.0 || frames == 0)
            return;   // a take is being swapped in: one quiet block
        const HostTake* const take = fTake.get();
        if (fFresh) { fFresh = false; endAll(0, midi); fExpect = -1.0; }
        const double length = take ? take->length : 0.0;
        const bool loop = fLoop.load();

        // Which clock, where it is, and how fast the take goes through it (take seconds per host second).
        const bool follow = fFollow.load() && host.valid && host.playing;
        const bool byBeats = follow && fFollowTempo.load() && host.hasBeats && host.bpm > 0.0 && take != nullptr && ! take->tempo.empty();
        double pos, rate = 1.0;
        bool on;
        if (follow)
        {
            if (fOwnPlaying.load()) fOwnPlaying.store(false);   // the host took over
            on = true;
            if (byBeats)
            {
                const double step = frames / sampleRate;
                pos = take->secAtBeat(host.beats);
                rate = std::max(0.125, std::min(8.0, (take->secAtBeat(host.beats + step * host.bpm / 60.0) - pos) / step));
            }
            else pos = host.seconds;
        }
        else
        {
            on = fOwnPlaying.load();
            pos = fOwnAt.load();
        }
        fFollowing.store(follow);
        fTempoNow.store(byBeats);
        fRate.store(rate);
        if (fJumped.exchange(false) && ! follow) fExpect = -1.0;
        if (loop && length > 0.0) pos = std::fmod(std::max(0.0, pos), length);
        // A host's position in beats carries its rounding (and its tempo, ours): a few milliseconds from where
        // the last block ended is where the last block ended, or every block would read as a jump.
        if (byBeats && fExpect >= 0.0 && std::fabs(pos - fExpect) < 0.004 * std::max(1.0, rate)) pos = fExpect;
        if (! on || take == nullptr || (! loop && pos >= length))
        {
            endAll(0, midi);
            if (! follow && on && take != nullptr && pos >= length) { fOwnPlaying.store(false); }
            fPlaying.store(false);
            fAt.store(std::min(pos, length));
            fExpect = -1.0;
            return;
        }
        const double perFrame = rate / sampleRate;   // take seconds per frame of output
        // Not where the last block ended (a start, a seek, a host jump): end what sounds, tell a synth what it
        // needs to know first, and start the grains afresh.
        if (fExpect < 0.0 || std::fabs(pos - fExpect) > 0.5 * perFrame + 1e-9)
        {
            endAll(0, midi);
            for (const TakeEvent& e : take->setup) midi(0, e.bytes, e.size);
            fGrainReset = true;
        }

        // The block, in pieces where a loop wraps inside it.
        uint32_t done = 0;
        double t = pos;
        while (done < frames)
        {
            uint32_t n = frames - done;
            const double rest = length - t;
            if (loop && rest < n * perFrame) n = std::max<uint32_t>(1, (uint32_t) std::ceil(rest / perFrame - 1e-6));
            n = std::min(n, frames - done);
            if (byBeats) stretchSounds(*take, t, perFrame, sampleRate, left + done, right + done, n);
            else playSounds(*take, t, sampleRate, left + done, right + done, n);
            sendEvents(*take, t, t + n * perFrame, done, perFrame, midi);
            done += n;
            t += n * perFrame;
            if (t >= length - 1e-12)
            {
                const uint32_t at = done < frames ? done : frames - 1;
                if (! loop) { endAll(at, midi); if (! follow) fOwnPlaying.store(false); break; }
                endAll(at, midi);
                t = 0.0;
            }
        }
        const double end = loop ? t : std::min(pos + frames * perFrame, length);
        if (! follow) fOwnAt.store(end);
        fExpect = end;
        fPlaying.store(fOwnPlaying.load() || follow);
        fAt.store(end);
    }

private:
    std::mutex fTakeMutex;
    std::unique_ptr<HostTake> fTake;
    bool fFresh = false;                 // under fTakeMutex
    std::atomic<double> fLength { 0.0 };
    std::atomic<double> fOwnAt { 0.0 };
    std::atomic<bool> fOwnPlaying { false }, fLoop { false }, fFollow { true }, fFollowTempo { true }, fJumped { false };
    std::atomic<bool> fPlaying { false }, fFollowing { false }, fTempoNow { false };
    std::atomic<double> fAt { 0.0 }, fRate { 1.0 };

    // Audio thread only.
    double fExpect = -1.0;               // where the next block should start
    uint16_t fSounding[16][8] = {};      // a bit per channel and note
    uint16_t fBent = 0, fPressed = 0;    // a bit per channel left away from rest (bend off centre, pressure above 0)

    // The stretch (audio thread only): grains of 2 × fHop frames, a new one every fHop frames, so two
    // overlap at every moment and their Hann windows add up to exactly 1.
    static constexpr uint32_t kMaxHop = 4096;
    uint32_t fHop = 0, fPhase = 0;
    double fWinRate = 0.0;
    float fWin[2 * kMaxHop] = {};
    double fOld[HostTake::kMaxSounds] = {}, fNew[HostTake::kMaxSounds] = {};   // where each grain starts, in source frames
    bool fGrainReset = true;

    static float sampleAt(const std::vector<float>& v, double x)
    {
        if (x < 0.0 || v.empty() || x > (double) v.size() - 1.0) return 0.0f;
        const size_t k = (size_t) x;
        const size_t k1 = std::min(k + 1, v.size() - 1);
        const float f = (float) (x - k);
        return v[k] + (v[k1] - v[k]) * f;
    }

    /** Every sound that's on, at its own speed (resampled to the host's rate), added in. */
    static void playSounds(const HostTake& take, double t, double sampleRate, float* l, float* r, uint32_t n)
    {
        for (const TakeSound& snd : take.sounds)
        {
            if (! snd.on || ! snd.pcm) continue;
            const Pcm& s = *snd.pcm;
            if (s.rate <= 0.0 || s.frames() == 0) continue;
            const double ratio = s.rate / sampleRate;
            double x = (t - snd.start) * s.rate;
            for (uint32_t i = 0; i < n; ++i, x += ratio)
            {
                l[i] += sampleAt(s.left, x);
                r[i] += sampleAt(s.right, x);
            }
        }
    }

    void ensureWindow(double sampleRate)
    {
        if (fWinRate == sampleRate && fHop > 0) return;
        fWinRate = sampleRate;
        fHop = std::max<uint32_t>(64, std::min<uint32_t>(kMaxHop, (uint32_t) std::lround(sampleRate * 0.02)));
        for (uint32_t i = 0; i < 2 * fHop; ++i) fWin[i] = (float) (0.5 - 0.5 * std::cos(3.14159265358979323846 * i / fHop));
        fGrainReset = true;
    }

    /**
     * Where a new grain of `s` should start, in source frames: near `target` (where the take is now), at the
     * offset whose sound best continues the grain that is ending (which would go on from `natural`). Searched
     * coarsely over ±12 ms, then finely around the best; the plain target wins ties, so a take at its own
     * tempo is read straight through.
     */
    uint32_t searchStride() const { return std::max<uint32_t>(1, (fHop + 127) / 128); }
    double bestStart(const Pcm& s, double target, double natural, double ratio) const
    {
        const uint32_t stride = searchStride();
        float ref[kMaxHop / 32 + 2];   // the ending grain's continuation, read once (fHop / stride points at most)
        uint32_t points = 0;
        for (uint32_t i = 0; i < fHop && points < sizeof ref / sizeof ref[0]; i += stride)
            ref[points++] = sampleAt(s.left, natural + i * ratio) + sampleAt(s.right, natural + i * ratio);
        auto score = [&](double c) {
            double dot = 0.0, energy = 1e-12;
            for (uint32_t j = 0; j < points; ++j)
            {
                const double x = c + (double) j * stride * ratio;
                const double a = sampleAt(s.left, x) + sampleAt(s.right, x);
                dot += a * ref[j];
                energy += a * a;
            }
            return dot / std::sqrt(energy);
        };
        const int reach = (int) std::lround(s.rate * 0.012), coarse = 4;
        double best = target, bestScore = score(target);
        const double margin = 1e-6 * (std::fabs(bestScore) + 1e-9);
        for (int d = -reach; d <= reach; d += coarse)
        {
            if (d == 0) continue;
            const double sc = score(target + d);
            if (sc > bestScore + margin) { bestScore = sc; best = target + d; }
        }
        const double around = best;
        for (int d = -coarse + 1; d < coarse; ++d)
        {
            if (d == 0) continue;
            const double sc = score(around + d);
            if (sc > bestScore + margin) { bestScore = sc; best = around + d; }
        }
        return best;
    }

    /** Every sound that's on, time-stretched to go through the take at `perFrame` take seconds a frame. */
    void stretchSounds(const HostTake& take, double t, double perFrame, double sampleRate, float* l, float* r, uint32_t n)
    {
        ensureWindow(sampleRate);
        const size_t count = take.sounds.size();
        for (uint32_t i = 0; i < n; ++i)
        {
            if (fGrainReset || fPhase == 0)
            {
                const double now = t + i * perFrame;
                for (size_t k = 0; k < count; ++k)
                {
                    const TakeSound& snd = take.sounds[k];
                    if (! snd.on || ! snd.pcm || snd.pcm->rate <= 0.0) continue;   // turned on again: an update, so a reset
                    const double ratio = snd.pcm->rate / sampleRate, target = (now - snd.start) * snd.pcm->rate;
                    fOld[k] = fGrainReset ? target - fHop * ratio : fNew[k];   // after a jump: as if it had been playing
                    fNew[k] = fGrainReset ? target : bestStart(*snd.pcm, target, fOld[k] + fHop * ratio, ratio);
                }
                fGrainReset = false;
                fPhase = 0;
            }
            const float wOld = fWin[fHop + fPhase], wNew = fWin[fPhase];
            for (size_t k = 0; k < count; ++k)
            {
                const TakeSound& snd = take.sounds[k];
                if (! snd.on || ! snd.pcm || snd.pcm->rate <= 0.0) continue;
                const Pcm& s = *snd.pcm;
                const double ratio = s.rate / sampleRate;
                const double a = fOld[k] + (fHop + fPhase) * ratio, b = fNew[k] + fPhase * ratio;
                l[i] += sampleAt(s.left, a) * wOld + sampleAt(s.left, b) * wNew;
                r[i] += sampleAt(s.right, a) * wOld + sampleAt(s.right, b) * wNew;
            }
            if (++fPhase >= fHop) fPhase = 0;
        }
    }

    template <class Midi>
    void sendEvents(const HostTake& take, double from, double to, uint32_t base, double perFrame, Midi& midi)
    {
        auto it = std::lower_bound(take.events.begin(), take.events.end(), from, [](const TakeEvent& e, double v) { return e.t < v; });
        for (; it != take.events.end() && it->t < to; ++it)
        {
            const uint32_t at = base + (uint32_t) std::max(0.0, std::floor((it->t - from) / perFrame));
            const uint8_t type = it->bytes[0] & 0xF0, ch = it->bytes[0] & 0x0F;
            const uint16_t bit = (uint16_t) (1u << ch);
            if (type == 0x90 && it->size == 3 && it->bytes[2] > 0) fSounding[ch][it->bytes[1] >> 4] |= (uint16_t) (1u << (it->bytes[1] & 15));
            else if ((type == 0x80 || type == 0x90) && it->size == 3) fSounding[ch][it->bytes[1] >> 4] &= (uint16_t) ~(1u << (it->bytes[1] & 15));
            else if (type == 0xE0 && it->size == 3) { if (it->bytes[1] != 0 || it->bytes[2] != 0x40) fBent |= bit; else fBent &= (uint16_t) ~bit; }
            else if (type == 0xD0 && it->size == 2) { if (it->bytes[1] != 0) fPressed |= bit; else fPressed &= (uint16_t) ~bit; }
            midi(at, it->bytes, it->size);
        }
    }

    /** Note-offs for whatever sounds, then bend back to centre and pressure to 0 wherever this moved them. */
    template <class Midi>
    void endAll(uint32_t at, Midi& midi)
    {
        for (uint8_t ch = 0; ch < 16; ++ch)
            for (uint8_t g = 0; g < 8; ++g)
            {
                if (fSounding[ch][g] == 0) continue;
                for (uint8_t k = 0; k < 16; ++k)
                    if (fSounding[ch][g] & (1u << k))
                    {
                        const uint8_t off[3] = { (uint8_t) (0x80 | ch), (uint8_t) (g * 16 + k), 0 };
                        midi(at, off, 3);
                    }
                fSounding[ch][g] = 0;
            }
        for (uint8_t ch = 0; ch < 16; ++ch)
        {
            if (fBent & (1u << ch)) { const uint8_t centre[3] = { (uint8_t) (0xE0 | ch), 0x00, 0x40 }; midi(at, centre, 3); }
            if (fPressed & (1u << ch)) { const uint8_t none[2] = { (uint8_t) (0xD0 | ch), 0 }; midi(at, none, 2); }
        }
        fBent = fPressed = 0;
    }
};

} // namespace takeplayer

#endif
