/*
 * Fieldwork on DPF (DistrhoPluginInfo.h says what it is).
 *
 * A thin shell around core/FieldworkCore.hpp: this file connects it to DPF (the host's MIDI, the
 * output, the state) and to the page (Consort's ConsortPage class: DPF's web view on Linux and Windows,
 * WKWebView on the Mac and the iPad through FieldworkPageApple.mm; the suite's "enkerli {id, payload}"
 * wire). The Take Player's TakePlayerPlugin.cpp is the model.
 */

#include "DistrhoPlugin.hpp"
#include "DistrhoPluginUtils.hpp"

#include "../../../consort-dpf/plugins/Consort/ConsortPage.hpp"
#include "FieldworkShared.hpp"

#include "../../core/FieldworkCore.hpp"

#include <atomic>
#include <cstring>
#include <memory>
#include <mutex>
#include <string>

START_NAMESPACE_DISTRHO

class FieldworkPlugin : public Plugin,
                        public ConsortPage::Listener,
                        public FieldworkPageAccess,
                        public fieldworkplug::Shell
{
public:
    FieldworkPlugin()
        : Plugin(0, 0, 2), // no parameters, no programs, two states: the study and the settings
          fCore(getSampleRate()),
          fAlive(std::make_shared<FieldworkPlugin*>(this))
    {
#ifdef FIELDWORK_APPLE
        fieldworkLastCreated() = this;
#endif
    }

    ~FieldworkPlugin() override
    {
        *fAlive = nullptr;
        closePage();
    }

protected:
    const char* getLabel() const override { return "Fieldwork"; }
    const char* getDescription() const override
    {
        return "Listens to a sound (a sample, a recording, a synth) and learns a playable study of it: its harmonics, "
               "noise, envelope and articulations, with a small network for the colour between the notes it heard. "
               "Plays the study from MIDI, and says what it heard in words you can use on any synth.";
    }
    const char* getMaker() const override { return "Enkerli"; }
    const char* getHomePage() const override { return "https://github.com/Enkerli/mtilt-suite"; }
    const char* getLicense() const override { return "MIT"; }
    uint32_t getVersion() const override { return d_version(0, 2, 0); }

    void initState(const uint32_t index, State& state) override
    {
        state.key = index == 0 ? "study" : "settings";
        state.defaultValue = "";
        state.hints = kStateIsHostReadable | kStateIsOnlyForDSP;
    }

    String getState(const char* const key) const override
    {
        if (std::strcmp(key, "study") == 0) return String(fCore.studyText().c_str());
        if (std::strcmp(key, "settings") == 0) return String(fCore.settingsState().c_str());
        return String();
    }

    void setState(const char* const key, const char* const value) override
    {
        if (value == nullptr || value[0] == '\0') return;
        if (std::strcmp(key, "study") == 0) fCore.loadStudy(value);
        else if (std::strcmp(key, "settings") == 0) fCore.restoreSettings(value);
    }

    void sampleRateChanged(const double rate) override { fCore.setSampleRate(rate); }

    void run(const float**, float** outputs, const uint32_t frames, const MidiEvent* const in, const uint32_t inCount) override
    {
        uint32_t n = 0;
        for (uint32_t i = 0; i < inCount && n < kMaxIn; ++i)
            fIn[n++] = { in[i].frame, in[i].size > MidiEvent::kDataSize ? in[i].dataExt : in[i].data, in[i].size };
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

    void pageIdle() override {}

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
        const std::shared_ptr<FieldworkPlugin*> alive = fAlive;
        page->openFile(patterns, [alive](const std::string& name, const std::vector<uint8_t>& bytes) {
            if (FieldworkPlugin* const self = *alive)
                self->emit("fileOpened", fieldworkplug::FieldworkCore::fileOpenedPayload(name, bytes));
        });
    }

private:
    fieldworkplug::FieldworkCore fCore;
    static constexpr uint32_t kMaxIn = 1024;
    fieldworkplug::HostMidi fIn[kMaxIn];

    std::mutex fPageMutex;
    std::unique_ptr<ConsortPage> fPage;
    std::atomic<ConsortPage*> fLive { nullptr };
    const std::shared_ptr<FieldworkPlugin*> fAlive;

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
#ifdef FIELDWORK_APPLE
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

    DISTRHO_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR(FieldworkPlugin)
};

Plugin* createPlugin()
{
    return new FieldworkPlugin();
}

END_NAMESPACE_DISTRHO
