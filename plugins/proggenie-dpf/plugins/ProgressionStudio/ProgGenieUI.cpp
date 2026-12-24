/*
 * ProgGenie as a plugin, the UI side: a window for the page, which the plugin
 * runs (Consort's ConsortPage.hpp). Opening starts a page in this window;
 * closing ends it, and the router goes on working on the host's MIDI. From Consort's
 * ConsortUI.cpp (and Twirl's TwirlUI.cpp before it).
 */

#include "DistrhoUI.hpp"
#include "Window.hpp"
#include "DistrhoPlugin.hpp"
#include "ProgGenieShared.hpp"

START_NAMESPACE_DISTRHO

class ProgGenieUI : public UI
{
public:
    ProgGenieUI()
        : UI(DISTRHO_UI_DEFAULT_WIDTH, DISTRHO_UI_DEFAULT_HEIGHT),
          fPlugin(dynamic_cast<ProgGeniePageAccess*>(static_cast<Plugin*>(getPluginInstancePointer())))
    {
        if (fPlugin != nullptr)
            fPlugin->uiAttach(getWindow().getNativeWindowHandle(), getWidth(), getHeight());
    }

    ~ProgGenieUI() override
    {
        if (fPlugin != nullptr)
            fPlugin->uiDetach();
    }

protected:
    void onDisplay() override {}
    void parameterChanged(uint32_t, float) override {}
    void stateChanged(const char*, const char*) override {}

    void onResize(const ResizeEvent& ev) override
    {
        UI::onResize(ev);
        if (fPlugin != nullptr)
            fPlugin->uiResize(ev.size.getWidth(), ev.size.getHeight());
    }

private:
    ProgGeniePageAccess* const fPlugin;

    DISTRHO_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR(ProgGenieUI)
};

UI* createUI()
{
    return new ProgGenieUI();
}

END_NAMESPACE_DISTRHO
