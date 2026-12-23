/*
 * GloriArp's own sound: Clair (packages/clair/cpp/Clair.hpp), a sample-free electric piano, playing what
 * GloriArp sends out, so the Mac app (which has no synth after it) is heard without one. In a host it is
 * off unless chosen: there, an instrument after GloriArp makes the sound.
 *
 * The setting: "auto" (Clair's Clearwater in the Mac app, nothing in a host), "off", or one of Clair's six
 * sounds by name. Drums (MIDI channel 10) aren't played: an electric piano has no kit.
 *
 * Threads: set() from any thread; prepare() off the audio thread (it allocates); render() and panic() on
 * the audio thread, which never allocate or lock.
 */

#ifndef GLORIARP_SOUND_HPP_INCLUDED
#define GLORIARP_SOUND_HPP_INCLUDED

#include "../../../packages/clair/cpp/Clair.hpp"

#include <atomic>
#include <cstdint>
#include <cstring>
#include <string>

namespace gloriarp {

class Sound {
public:
    static constexpr int kAuto = -2, kOff = -1;

    /** "auto", "off", or a Clair sound's name; anything else is "auto". */
    void set(const std::string& name) noexcept { fChoice.store(parse(name), std::memory_order_relaxed); }
    std::string name() const { return nameOf(fChoice.load(std::memory_order_relaxed)); }
    /** What plays now: a Clair sound's index, or kOff. `inApp`: GloriArp is the Mac app (no host). */
    int heard(const bool inApp) const noexcept
    {
        const int c = fChoice.load(std::memory_order_relaxed);
        return c == kAuto ? (inApp ? clair::kClearwater : kOff) : c;
    }
    static std::string nameOf(const int c) { return c == kAuto ? "auto" : c == kOff ? "off" : clair::soundName(c); }

    void prepare(const double rate)
    {
        fSynth.setSampleRate(rate, 32);
        fSynth.zones(0, 0, 2);   // plain MIDI: GloriArp's takes are a channel each, bends of ±2
        fSynth.setPatch(clair::bank(clair::kClearwater));
        fNow = kOff;
    }

    void panic() noexcept { fSynth.panic(); }

    /** One block: the events GloriArp sends out (frame order), heard in `which` (heard()); writes `left` and `right`. */
    template <class Event>
    void render(const int which, float* left, float* right, const uint32_t frames, const Event* events, const uint32_t count) noexcept
    {
        if (which != fNow)
        {
            if (which == kOff) fSynth.panic();
            else fSynth.setPatch(clair::bank(which));
            fNow = which;
        }
        if (fNow == kOff)
        {
            std::memset(left, 0, sizeof(float) * frames);
            std::memset(right, 0, sizeof(float) * frames);
            return;
        }
        uint32_t pos = 0;
        for (uint32_t i = 0; i < count; ++i)
        {
            const Event& e = events[i];
            if (e.size == 0 || e.data[0] >= 0xF0 || (e.data[0] & 0x0F) == 9) continue;
            const uint32_t at = std::min<uint32_t>(e.frame, frames);
            if (at > pos) { fSynth.render(left + pos, right + pos, at - pos); pos = at; }
            fSynth.midi(e.data, (int) e.size);
        }
        if (pos < frames) fSynth.render(left + pos, right + pos, frames - pos);
    }

    const clair::Synth& synth() const noexcept { return fSynth; }

private:
    static int parse(const std::string& name) noexcept
    {
        if (name == "off") return kOff;
        const int s = clair::soundIndex(name.c_str());
        return s >= 0 ? s : kAuto;
    }

    std::atomic<int> fChoice { kAuto };
    int fNow = kOff;
    clair::Synth fSynth;
};

} // namespace gloriarp

#endif // GLORIARP_SOUND_HPP_INCLUDED
