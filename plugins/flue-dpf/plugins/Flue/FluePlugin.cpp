/*
 * Flue on DPF (DistrhoPluginInfo.h says what it is).
 *
 * A thin shell around core/FlueCore.hpp: this file connects it to DPF (the host's MIDI in and out, the state) and
 * to the page (Consort's ConsortPage class: DPF's web view on Linux and Windows, WKWebView on the Mac and the iPad
 * through FluePageApple.mm; the suite's "enkerli {id, payload}" wire). Trace's TracePlugin.cpp is the model.
 */

#include "DistrhoPlugin.hpp"
#include "DistrhoPluginUtils.hpp"

#include "../../../consort-dpf/plugins/Consort/ConsortPage.hpp"
#include "FlueShared.hpp"

#include "../../core/FlueCore.hpp"

#include <atomic>
#include <cstring>
#include <memory>
#include <mutex>
#include <string>

START_NAMESPACE_DISTRHO

class FluePlugin : public Plugin,
                   public ConsortPage::Listener,
                   public FluePageAccess,
                   public flueplug::Shell
{
public:
    FluePlugin()
        : Plugin(0, 0, 1) // no parameters, no programs, one state: the page's config
    {
        fCore.setSampleRate(getSampleRate());
#ifdef FLUE_APPLE
        flueLastCreated() = this;
#endif
    }

    ~FluePlugin() override
    {
        closePage();
    }

protected:
    const char* getLabel() const override { return "Flue"; }
    const char* getDescription() const override
    {
        return "A breath controller's MIDI, cleaned up before the instrument hears it: smoothed 14-bit breath to up to "
               "four destinations, duplicates dropped, fingering flubs held back (key delay), bite or lip bend "
               "reshaped. Everything else passes through.";
    }
    const char* getMaker() const override { return "Enkerli"; }
    const char* getHomePage() const override { return "https://github.com/Enkerli/mtilt-suite"; }
    // The router's core (core/wind.c) is GPL-3.0-only, so the plugin built from it is GPL-3.0.
    const char* getLicense() const override { return "GPL-3.0"; }
    uint32_t getVersion() const override { return d_version(0, 3, 0); }

    void initState(const uint32_t index, State& state) override
    {
        (void) index;
        state.key = "state";
        state.defaultValue = "";
        state.hints = kStateIsHostReadable | kStateIsOnlyForDSP;
    }

    String getState(const char* const key) const override
    {
        if (std::strcmp(key, "state") == 0) return String(fCore.state().c_str());
        return String();
    }

    void setState(const char* const key, const char* const value) override
    {
        if (value == nullptr || value[0] == '\0') return;
        if (std::strcmp(key, "state") == 0) fCore.restore(value);
    }

    void sampleRateChanged(const double rate) override { fCore.setSampleRate(rate); }

    void run(const float**, float** outputs, const uint32_t frames,
             const MidiEvent* const in, const uint32_t inCount) override
    {
       #if DISTRHO_PLUGIN_NUM_OUTPUTS > 0
        for (uint32_t c = 0; c < DISTRHO_PLUGIN_NUM_OUTPUTS; ++c)   // the iPad's silent output (DistrhoPluginInfo.h)
            std::memset(outputs[c], 0, sizeof(float) * frames);
       #else
        (void) outputs;
       #endif
        if (frames == 0)
            return;
        Out out { *this };
        fCore.process(frames, in, inCount, out);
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

private:
    /** The router's MIDI, out to the host in the order it was made (already in sample order). */
    struct Out : flueplug::MidiOut
    {
        FluePlugin& p;
        explicit Out(FluePlugin& plugin) : p(plugin) {}
        void midi(const uint32_t frame, const uint8_t* const data, const uint32_t size) override
        {
            MidiEvent m;
            m.frame = frame;
            m.size = size;
            if (size <= MidiEvent::kDataSize)
            {
                std::memset(m.data, 0, sizeof m.data);
                std::memcpy(m.data, data, size);
                m.dataExt = nullptr;
            }
            else
            {
                m.dataExt = data; // SysEx passing through: the host's own buffer, valid during run()
            }
            p.writeMidiEvent(m); // a full buffer drops the rest of this block, as the host decides
        }
    };

    flueplug::FlueCore fCore;

    std::mutex fPageMutex;
    std::unique_ptr<ConsortPage> fPage;
    std::atomic<ConsortPage*> fLive { nullptr };

    void closePage()
    {
        fCore.pageClosed();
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
#ifdef FLUE_APPLE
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

    DISTRHO_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR(FluePlugin)
};

Plugin* createPlugin()
{
    return new FluePlugin();
}

END_NAMESPACE_DISTRHO
