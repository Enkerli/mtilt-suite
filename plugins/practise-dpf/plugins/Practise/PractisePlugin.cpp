/*
 * Practise on DPF (DistrhoPluginInfo.h says what it is).
 *
 * A thin shell around core/PractiseCore.hpp: this file connects it to DPF (MIDI through, the notes heard
 * for the page, the state) and to the page (Consort's ConsortPage class: DPF's web view on Linux and
 * Windows, WKWebView on the Mac and the iPad through PractisePageApple.mm; the suite's "enkerli {id,
 * payload}" wire). The Take Player's TakePlayerPlugin.cpp, with the playing into the host taken out.
 */

#include "DistrhoPlugin.hpp"
#include "DistrhoPluginUtils.hpp"

#include "../../../consort-dpf/plugins/Consort/ConsortPage.hpp"
#include "PractiseShared.hpp"

#include "../../core/PractiseCore.hpp"
#include "../../core/HeardNotes.hpp"

#include <atomic>
#include <cstring>
#include <memory>
#include <mutex>
#include <string>

START_NAMESPACE_DISTRHO

class PractisePlugin : public Plugin,
                       public ConsortPage::Listener,
                       public PractisePageAccess,
                       public practise::Shell
{
public:
    PractisePlugin()
        : Plugin(0, 0, 1), // no parameters, no programs, one state: the session
          fAlive(std::make_shared<PractisePlugin*>(this))
    {
#ifdef PRACTISE_APPLE
        practiseLastCreated() = this;
#endif
    }

    ~PractisePlugin() override
    {
        *fAlive = nullptr;
        closePage();
    }

protected:
    const char* getLabel() const override { return "Practise"; }
    const char* getDescription() const override
    {
        return "A practice partner: play a line, a bass line, comping or a groove along with it, or trade "
               "phrases with a partner that answers what you play. Nothing is scored.";
    }
    const char* getMaker() const override { return "Enkerli"; }
    const char* getHomePage() const override { return "https://github.com/Enkerli/mtilt-suite"; }
    // Dedicated to the public domain (CC0 1.0). DPF's LV2 export takes a URL as the licence's URI.
    const char* getLicense() const override { return "https://creativecommons.org/publicdomain/zero/1.0/"; }
    uint32_t getVersion() const override { return d_version(0, 1, 0); }

    void initState(const uint32_t index, State& state) override
    {
        if (index != 0)
            return;
        state.key = "session";
        state.defaultValue = "";
        state.hints = kStateIsHostReadable | kStateIsOnlyForDSP;
    }

    String getState(const char* const key) const override
    {
        if (std::strcmp(key, "session") != 0)
            return String();
        return String(fCore.sessionState().c_str());
    }

    void setState(const char* const key, const char* const value) override
    {
        if (std::strcmp(key, "session") != 0 || value == nullptr)
            return;
        fCore.restoreSession(value);
    }

    // MIDI passes through untouched; notes and breath (CC2) are copied for the page (core/HeardNotes.hpp),
    // stamped on the wall clock. The output stays silent.
    void run(const float**, float** outputs, const uint32_t frames, const MidiEvent* const in, const uint32_t inCount) override
    {
        std::memset(outputs[0], 0, sizeof(float) * frames);
        std::memset(outputs[1], 0, sizeof(float) * frames);
        if (inCount == 0)
            return;
        const double blockMs = practise::HeardNotes::nowMs(), msPerFrame = 1000.0 / getSampleRate();
        for (uint32_t j = 0; j < inCount; ++j)
        {
            fHeard.push(blockMs + in[j].frame * msPerFrame, in[j].size > MidiEvent::kDataSize ? in[j].dataExt : in[j].data, in[j].size);
            if (! writeMidiEvent(in[j]))
                break;
        }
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

    // The page (ConsortPage::Listener), on the page's thread.

    void pageMessage(char* const msg) override
    {
        if (std::strcmp(msg, "__dpf_focus") == 0)
            return;
        fCore.handleWire(msg, std::strlen(msg), *this);
    }

    void pageIdle() override
    {
        const std::string heard = fHeard.drainJson();
        if (! heard.empty())
            emit("practiseHeard", heard);
    }

    // What the core asks of the shell.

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
        const std::shared_ptr<PractisePlugin*> alive = fAlive;
        page->openFile(patterns, [alive](const std::string& name, const std::vector<uint8_t>& bytes) {
            if (PractisePlugin* const self = *alive)
                self->emit("fileOpened", practise::PractiseCore::fileOpenedPayload(name, bytes));
        });
    }

private:
    practise::PractiseCore fCore;
    practise::HeardNotes fHeard;   // notes in, for the page: written on the audio thread, read on the page's

    std::mutex fPageMutex;
    std::unique_ptr<ConsortPage> fPage;
    std::atomic<ConsortPage*> fLive { nullptr };
    const std::shared_ptr<PractisePlugin*> fAlive;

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
#ifdef PRACTISE_APPLE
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
        // file:///C:/…/resources/index.html: forward slashes, the drive's colon kept (as Twirl's).
        path.replace('\\', '/');
        path.urlEncode();
        return "file:///" + path + "/index.html";
       #else
        path.urlEncode();
        return "file://" + path + "/index.html";
       #endif
#endif
    }

    DISTRHO_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR(PractisePlugin)
};

Plugin* createPlugin()
{
    return new PractisePlugin();
}

END_NAMESPACE_DISTRHO
