// SPDX-License-Identifier: CC0-1.0
/*
 * Swoop on DPF (DistrhoPluginInfo.h says what it is). Swoop MIDI, the MIDI-effect version, is this same file built
 * with ../SwoopMIDI's DistrhoPluginInfo.h, which sets SWOOP_MIDI_ONLY: no sound of its own, its notes out as MPE.
 *
 * A thin shell around core/SwoopCore.hpp: this file connects it to DPF (the host's MIDI, the
 * output, the state) and to the page (Consort's ConsortPage class: DPF's web view on Linux and Windows,
 * WKWebView on the Mac and the iPad through SwoopPageApple.mm; the suite's "enkerli {id, payload}"
 * wire). The Take Player's TakePlayerPlugin.cpp is the model.
 */

#include "DistrhoPlugin.hpp"
#include "DistrhoPluginUtils.hpp"

#include "../../../consort-dpf/plugins/Consort/ConsortPage.hpp"
#include "SwoopShared.hpp"

#include "../../core/SwoopCore.hpp"

#ifndef SWOOP_MIDI_ONLY
#define SWOOP_MIDI_ONLY 0
#endif

#include <atomic>
#include <cstring>
#include <memory>
#include <mutex>
#include <string>

START_NAMESPACE_DISTRHO

class SwoopPlugin : public Plugin,
                        public ConsortPage::Listener,
                        public SwoopPageAccess,
                        public menagerieplug::Shell
{
public:
    SwoopPlugin()
        : Plugin(0, 0, 1), // no parameters, no programs, one state: the session
          fCoreOwned(new swoopplug::SwoopCore(getSampleRate(), SWOOP_MIDI_ONLY != 0)),
          fCore(*fCoreOwned),
          fAlive(std::make_shared<SwoopPlugin*>(this))
    {
#ifdef SWOOP_APPLE
        swoopLastCreated() = this;
#endif
    }

    ~SwoopPlugin() override
    {
        *fAlive = nullptr;
        closePage();
    }

protected:
#if SWOOP_MIDI_ONLY
    const char* getLabel() const override { return "SwoopMIDI"; }
    const char* getDescription() const override
    {
        return "Swoop as a MIDI effect: four ribbons that follow a chord chart, played between their targets with fingers, "
               "a pen or the keyboard, out as MPE for the instrument after it. No sound of its own. The chords held on the "
               "track's MIDI become its pad and aren't passed on.";
    }
#else
    const char* getLabel() const override { return "Swoop"; }
    const char* getDescription() const override
    {
        return "Four ribbons that follow a chord chart: guide tones, a pentatonic set, tensions and the next chord's tones, "
               "played between their targets with fingers, a pen or the keyboard. Its sound is one of Menagerie's (a synth "
               "lead to start); its gestures also go out as MPE for any other instrument, and the chords held on a host's "
               "track become its pad.";
    }
#endif
    const char* getMaker() const override { return "Enkerli"; }
    const char* getHomePage() const override { return "https://mtilt.ca/apps/swoop/"; }
    const char* getLicense() const override { return "https://creativecommons.org/publicdomain/zero/1.0/"; }
    uint32_t getVersion() const override { return d_version(0, 3, 0); }

    void initParameter(uint32_t, Parameter&) override {}

    void initState(const uint32_t index, State& state) override
    {
        if (index != 0) return;
        state.key = "session";
        state.defaultValue = "";
        state.hints = kStateIsOnlyForDSP;
    }

    String getState(const char* const key) const override
    {
        if (std::strcmp(key, "session") == 0) return String(fCore.sessionText().c_str());
        return String();
    }

    void setState(const char* const key, const char* const value) override
    {
        if (value == nullptr || value[0] == '\0') return;
        if (std::strcmp(key, "session") == 0) fCore.restoreSession(value);
    }

    void sampleRateChanged(const double rate) override { fCore.setSampleRate(rate); }

    void run(const float**, float** outputs, const uint32_t frames, const MidiEvent* const in, const uint32_t inCount) override
    {
        uint32_t n = 0;
        for (uint32_t i = 0; i < inCount && n < kMaxIn; ++i)
            fIn[n++] = { in[i].frame, in[i].size > MidiEvent::kDataSize ? in[i].dataExt : in[i].data, in[i].size };
#if DISTRHO_PLUGIN_NUM_OUTPUTS >= 2
        float* const L = outputs[0];
        float* const R = outputs[1];
#else
        (void)outputs;
        float* const L = nullptr;   // a MIDI effect: no audio at all
        float* const R = nullptr;
#endif
        fCore.render(L, R, frames, fIn, n, [this](uint32_t frame, const uint8_t* data, uint8_t size) {
            MidiEvent ev {};
            ev.frame = frame; ev.size = size;
            std::memcpy(ev.data, data, size);
            return writeMidiEvent(ev);
        });
    }

    // The window: a page while it's open.

    void uiAttach(const uintptr_t window, const unsigned width, const unsigned height) override
    {
        {
            const std::lock_guard<std::mutex> lock(fPageMutex);
            if (fPage == nullptr)
            {
                fPage.reset(new ConsortPage(*this));
                fPage->start(pageUrl().buffer());
                fLive.store(fPage.get());
            }
        }
        if (ConsortPage* const page = fLive.load())
            page->attach(window, width, height);
    }

    void uiDetach() override { closePage(); }

    void uiResize(const unsigned width, const unsigned height) override
    {
        if (ConsortPage* const page = fLive.load())
            page->resize(width, height);
    }

    void pageMessage(char* const msg) override
    {
        if (std::strcmp(msg, "__dpf_focus") == 0)
            return;
        fCore.handleWire(msg, std::strlen(msg), *this);
    }

    void pageIdle() override { fCore.idle(*this); }

    void emit(const char* const id, const std::string& payloadJson) override
    {
        std::string js = "window.__ENKERLI__ && window.__ENKERLI__.receive && window.__ENKERLI__.receive(";
        enkerli::Json::writeString(js, id);
        js += ",";
        js += payloadJson.empty() ? "null" : payloadJson;
        js += ")";
        if (ConsortPage* const page = fLive.load())
            page->evaluate(js);
    }

    void saveFile(const std::string& name, const std::vector<uint8_t>& bytes) override
    {
        if (ConsortPage* const page = fLive.load())
            page->saveFile(name, bytes);
    }

    void openFile(const std::string& patterns) override
    {
        ConsortPage* const page = fLive.load();
        if (page == nullptr)
            return;
        const std::shared_ptr<SwoopPlugin*> alive = fAlive;
        page->openFile(patterns, [alive](const std::string& name, const std::vector<uint8_t>& bytes) {
            if (SwoopPlugin* const self = *alive)
                self->emit("fileOpened", menagerieplug::MenagerieCore::fileOpenedPayload(name, bytes));
        });
    }

private:
    std::unique_ptr<swoopplug::SwoopCore> fCoreOwned;
    swoopplug::SwoopCore& fCore;
    static constexpr uint32_t kMaxIn = 1024;
    menagerieplug::HostMidi fIn[kMaxIn];

    std::mutex fPageMutex;
    std::unique_ptr<ConsortPage> fPage;
    std::atomic<ConsortPage*> fLive { nullptr };
    const std::shared_ptr<SwoopPlugin*> fAlive;

    void closePage()
    {
        std::unique_ptr<ConsortPage> page;
        {
            const std::lock_guard<std::mutex> lock(fPageMutex);
            fLive.store(nullptr);
            page = std::move(fPage);
        }
        if (page == nullptr)
            return;
        page->detach();
        page.reset();
    }

    String pageUrl() const
    {
#ifdef SWOOP_APPLE
        return String(); // built in (apple/CMakeLists.txt)
#else
        String path;
        if (const char* const bundle = getBundlePath())
        {
            path = getResourcePath(bundle);
        }
        else
        {
            path = getBinaryFilename();
            path.truncate(path.rfind(DISTRHO_OS_SEP));
            path += "/resources";
        }
       #ifdef DISTRHO_OS_WINDOWS
        path.replace('\\', '/');
        path.urlEncode();
        return "file:///" + path + "/index.html";
       #else
        path.urlEncode();
        return "file://" + path + "/index.html";
       #endif
#endif
    }

    DISTRHO_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR(SwoopPlugin)
};

Plugin* createPlugin()
{
    return new SwoopPlugin();
}

END_NAMESPACE_DISTRHO
