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
        : Plugin(menagerieplug::kParamCount, 0, 2), // Morph, Macro 1–4, Drift, Level; no programs; two states: the preset and the session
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
               "Plays its sounds with MPE, breath, legato and glide, in any tuning an MTS-ESP master sets; morphs between two "
               "of them, lets them drift, and gives the host Morph, four macros, Drift and Level.";
    }
    const char* getMaker() const override { return "Enkerli"; }
    const char* getHomePage() const override { return "https://github.com/Enkerli/mtilt-suite"; }
    const char* getLicense() const override { return "MIT"; }
    uint32_t getVersion() const override { return d_version(0, 2, 0); }

    // The order is for good: a host keeps automation by index (core/MenagerieCore.hpp, "The host's parameters").
    // Morph first, the play control; then the four macros, the sound's main controls (the page's knobs, per engine:
    // packages/menagerie/src/sounds.js MAIN_CONTROLS); then Drift and Level. New parameters go after these.
    void initParameter(const uint32_t index, Parameter& parameter) override
    {
        using namespace menagerieplug;
        parameter.hints = kParameterIsAutomatable;
        parameter.ranges.min = 0.0f;
        parameter.ranges.max = 1.0f;
        parameter.ranges.def = 0.0f;
        switch (index)
        {
        case kParamMorph: parameter.name = "Morph"; parameter.symbol = "morph"; parameter.shortName = "Morph"; break;
        case kParamMacro1: case kParamMacro2: case kParamMacro3: case kParamMacro4:
        {
            static const char* const names[] = { "Macro 1", "Macro 2", "Macro 3", "Macro 4" };
            static const char* const symbols[] = { "macro1", "macro2", "macro3", "macro4" };
            static const char* const shorts[] = { "M1", "M2", "M3", "M4" };
            const int k = int(index) - kParamMacro1;
            parameter.name = names[k]; parameter.symbol = symbols[k]; parameter.shortName = shorts[k];
            parameter.ranges.def = 0.5f;
            break;
        }
        case kParamDrift: parameter.name = "Drift"; parameter.symbol = "drift"; parameter.shortName = "Drift"; break;
        case kParamLevel:
            parameter.name = "Level"; parameter.symbol = "level"; parameter.shortName = "Level"; parameter.unit = "dB";
            parameter.ranges.min = float(kLevelMin); parameter.ranges.max = float(kLevelMax); parameter.ranges.def = 0.0f;
            break;
        default: break;
        }
    }

    float getParameterValue(const uint32_t index) const override { return float(fCore.hostValue(int(index))); }

    void setParameterValue(const uint32_t index, const float value) override
    {
        if (index >= menagerieplug::kParamCount) return;
        fHost[index].store(value);
        fHostSet[index].store(true);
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
        using namespace menagerieplug;
        if (fHostSet[kParamMorph].exchange(false)) fCore.setMorphFromHost(fHost[kParamMorph].load());
        for (int k = 0; k < kMacros; ++k)
            if (fHostSet[kParamMacro1 + k].exchange(false)) fCore.setMacroFromHost(k, fHost[kParamMacro1 + k].load());
        if (fHostSet[kParamDrift].exchange(false)) fCore.setDriftFromHost(fHost[kParamDrift].load());
        if (fHostSet[kParamLevel].exchange(false)) fCore.setLevelFromHost(fHost[kParamLevel].load());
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
    std::atomic<float> fHost[menagerieplug::kParamCount] {};
    std::atomic<bool> fHostSet[menagerieplug::kParamCount] {};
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
