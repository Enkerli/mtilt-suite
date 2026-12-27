/*
 * Menagerie on DPF (DistrhoPluginInfo.h says what it is).
 *
 * A thin shell around core/MenagerieCore.hpp: this file connects it to DPF (the host's MIDI, the
 * output, the state) and to the page (Consort's ConsortPage class: DPF's web view on Linux and Windows,
 * WKWebView on the Mac and the iPad through MenageriePageApple.mm; the suite's "enkerli {id, payload}"
 * wire). The Take Player's TakePlayerPlugin.cpp is the model.
 */

#include "DistrhoPlugin.hpp"
#include "DistrhoPluginUtils.hpp"

// Follow an MTS-ESP master's tuning (mts-esp/README.md): the client is compiled in at the end of this file.
#ifndef MENAGERIE_NO_MTS
#define MENAGERIE_MTS 1
#endif

#include "../../../consort-dpf/plugins/Consort/ConsortPage.hpp"
#include "MenagerieShared.hpp"

#include "../../core/MenagerieCore.hpp"

#include <atomic>
#include <cstring>
#include <memory>
#include <mutex>
#include <string>

START_NAMESPACE_DISTRHO

class MenageriePlugin : public Plugin,
                        public ConsortPage::Listener,
                        public MenageriePageAccess,
                        public menagerieplug::Shell
{
public:
    MenageriePlugin()
        : Plugin(1, 0, 2), // one parameter (the morph's place), no programs, two states: the preset and the session
          fCoreOwned(new menagerieplug::MenagerieCore(getSampleRate())),
          fCore(*fCoreOwned),
          fAlive(std::make_shared<MenageriePlugin*>(this))
    {
#ifdef MENAGERIE_APPLE
        menagerieLastCreated() = this;
#endif
    }

    ~MenageriePlugin() override
    {
        *fAlive = nullptr;
        closePage();
    }

protected:
    const char* getLabel() const override { return "Menagerie"; }
    const char* getDescription() const override
    {
        return "Sixteen synth engines behind one voice: subtractive, FM, additive, wavetable, wavesequence, vector, phase "
               "distortion, wavefolding, formant, Karplus-Strong, modal, waveguide, PCM, granular, Clair and Fieldwork studies. "
               "Models a recording into presets on each, morphs presets across engines, breeds them and lets them drift. "
               "Plays them with MPE, breath, legato and glide, in any tuning an MTS-ESP master sets.";
    }
    const char* getMaker() const override { return "Enkerli"; }
    const char* getHomePage() const override { return "https://github.com/Enkerli/mtilt-suite"; }
    const char* getLicense() const override { return "MIT"; }
    uint32_t getVersion() const override { return d_version(0, 2, 0); }

    void initParameter(const uint32_t index, Parameter& parameter) override
    {
        if (index != 0) return;
        parameter.hints = kParameterIsAutomatable;
        parameter.name = "Morph";
        parameter.symbol = "morph";
        parameter.shortName = "Morph";
        parameter.ranges.def = 0.0f;
        parameter.ranges.min = 0.0f;
        parameter.ranges.max = 1.0f;
    }

    float getParameterValue(const uint32_t index) const override { return index == 0 ? float(fMorph.load()) : 0.0f; }

    void setParameterValue(const uint32_t index, const float value) override
    {
        if (index == 0) { fMorph.store(value); fMorphSet.store(true); }
    }

    void initState(const uint32_t index, State& state) override
    {
        state.key = index == 0 ? "preset" : "session";
        state.defaultValue = "";
        state.hints = kStateIsOnlyForDSP;   // a preset can carry recordings: too big for a host's own display
    }

    String getState(const char* const key) const override
    {
        if (std::strcmp(key, "preset") == 0) return String(fCore.presetText().c_str());
        if (std::strcmp(key, "session") == 0) return String(fCore.sessionText().c_str());
        return String();
    }

    void setState(const char* const key, const char* const value) override
    {
        if (value == nullptr || value[0] == '\0') return;
        if (std::strcmp(key, "preset") == 0) fCore.loadPreset(value);
        else if (std::strcmp(key, "session") == 0) fCore.restoreSession(value);
    }

    void sampleRateChanged(const double rate) override { fCore.setSampleRate(rate); }

    void run(const float**, float** outputs, const uint32_t frames, const MidiEvent* const in, const uint32_t inCount) override
    {
        uint32_t n = 0;
        for (uint32_t i = 0; i < inCount && n < kMaxIn; ++i)
            fIn[n++] = { in[i].frame, in[i].size > MidiEvent::kDataSize ? in[i].dataExt : in[i].data, in[i].size };
        if (fMorphSet.exchange(false)) fCore.setMorphFromHost(fMorph.load());
        fCore.render(outputs[0], outputs[1], frames, fIn, n);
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
        const std::shared_ptr<MenageriePlugin*> alive = fAlive;
        page->openFile(patterns, [alive](const std::string& name, const std::vector<uint8_t>& bytes) {
            if (MenageriePlugin* const self = *alive)
                self->emit("fileOpened", menagerieplug::MenagerieCore::fileOpenedPayload(name, bytes));
        });
    }

private:
    std::unique_ptr<menagerieplug::MenagerieCore> fCoreOwned;
    menagerieplug::MenagerieCore& fCore;
    std::atomic<double> fMorph { 0 };
    std::atomic<bool> fMorphSet { false };
    static constexpr uint32_t kMaxIn = 1024;
    menagerieplug::HostMidi fIn[kMaxIn];

    std::mutex fPageMutex;
    std::unique_ptr<ConsortPage> fPage;
    std::atomic<ConsortPage*> fLive { nullptr };
    const std::shared_ptr<MenageriePlugin*> fAlive;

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
#ifdef MENAGERIE_APPLE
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

    DISTRHO_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR(MenageriePlugin)
};

Plugin* createPlugin()
{
    return new MenageriePlugin();
}

END_NAMESPACE_DISTRHO

#ifdef MENAGERIE_MTS
#include "../../mts-esp/libMTSClient.cpp"
#endif
