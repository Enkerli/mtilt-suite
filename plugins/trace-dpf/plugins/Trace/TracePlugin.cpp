/*
 * Trace on DPF (DistrhoPluginInfo.h says what it is).
 *
 * A thin shell around core/TraceCore.hpp: this file connects it to DPF (the host's MIDI, the
 * output, the state) and to the page (Consort's ConsortPage class: DPF's web view on Linux and Windows,
 * WKWebView on the Mac and the iPad through TracePageApple.mm; the suite's "enkerli {id, payload}"
 * wire). The Take Player's TakePlayerPlugin.cpp is the model.
 */

#include "DistrhoPlugin.hpp"
#include "DistrhoPluginUtils.hpp"

#include "../../../consort-dpf/plugins/Consort/ConsortPage.hpp"
#include "TraceShared.hpp"

#include "../../core/TraceCore.hpp"

#include <atomic>
#include <cstring>
#include <memory>
#include <mutex>
#include <string>

START_NAMESPACE_DISTRHO

class TracePlugin : public Plugin,
                        public ConsortPage::Listener,
                        public TracePageAccess,
                        public traceplug::Shell
{
public:
    TracePlugin()
        : Plugin(0, 0, 1), // no parameters, no programs, one state: the traced curve
          fCore(getSampleRate()),
          fAlive(std::make_shared<TracePlugin*>(this))
    {
#ifdef TRACE_APPLE
        traceLastCreated() = this;
#endif
    }

    ~TracePlugin() override
    {
        *fAlive = nullptr;
        fCore.stopListening();
        closePage();
    }

protected:
    const char* getLabel() const override { return "Trace"; }
    const char* getDescription() const override
    {
        return "Traces the pitch of one melodic line as it really moves: every scoop, glide, vibrato and drift, to a "
               "fraction of a cent, never snapped to a scale. Listens to the track it sits on, or opens a recording; "
               "saves the curve as CSV, JSON, MIDI with pitch bend, or a drawing. The audio passes through untouched.";
    }
    const char* getMaker() const override { return "Enkerli"; }
    const char* getHomePage() const override { return "https://github.com/Enkerli/mtilt-suite"; }
    const char* getLicense() const override { return "MIT"; }
    uint32_t getVersion() const override { return d_version(0, 2, 0); }

    void initState(const uint32_t index, State& state) override
    {
        (void) index;
        state.key = "curve";
        state.defaultValue = "";
        state.hints = kStateIsHostReadable | kStateIsOnlyForDSP;
    }

    String getState(const char* const key) const override
    {
        if (std::strcmp(key, "curve") == 0) return String(fCore.curveState().c_str());
        return String();
    }

    void setState(const char* const key, const char* const value) override
    {
        if (value == nullptr || value[0] == '\0') return;
        if (std::strcmp(key, "curve") == 0) fCore.restoreCurve(value);
    }

    void sampleRateChanged(const double rate) override { fCore.setSampleRate(rate); }

    void run(const float** inputs, float** outputs, const uint32_t frames) override
    {
        fCore.render(inputs[0], inputs[1], outputs[0], outputs[1], frames);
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

    void pageIdle() override { fCore.idle(*this); } // the input level, for the status row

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
        const std::shared_ptr<TracePlugin*> alive = fAlive;
        page->openFile(patterns, [alive](const std::string& name, const std::vector<uint8_t>& bytes) {
            if (TracePlugin* const self = *alive)
                self->emit("fileOpened", traceplug::TraceCore::fileOpenedPayload(name, bytes));
        });
    }

private:
    traceplug::TraceCore fCore;

    std::mutex fPageMutex;
    std::unique_ptr<ConsortPage> fPage;
    std::atomic<ConsortPage*> fLive { nullptr };
    const std::shared_ptr<TracePlugin*> fAlive;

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
#ifdef TRACE_APPLE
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

    DISTRHO_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR(TracePlugin)
};

Plugin* createPlugin()
{
    return new TracePlugin();
}

END_NAMESPACE_DISTRHO
