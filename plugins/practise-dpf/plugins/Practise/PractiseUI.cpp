/*
 * Practise as a plugin, the UI side: a window for the page, which the plugin
 * runs (Consort's ConsortPage.hpp). Opening starts a page in this window;
 * closing ends it, and MIDI goes on passing through. From Consort's
 * ConsortUI.cpp (and Twirl's TwirlUI.cpp before it).
 */

#include "DistrhoUI.hpp"
#include "Window.hpp"
#include "DistrhoPlugin.hpp"
#include "PractiseShared.hpp"

START_NAMESPACE_DISTRHO

class PractiseUI : public UI
{
public:
    PractiseUI()
        : UI(DISTRHO_UI_DEFAULT_WIDTH, DISTRHO_UI_DEFAULT_HEIGHT),
          fPlugin(dynamic_cast<PractisePageAccess*>(static_cast<Plugin*>(getPluginInstancePointer())))
    {
        if (fPlugin != nullptr)
            fPlugin->uiAttach(getWindow().getNativeWindowHandle(), getWidth(), getHeight());
    }

    ~PractiseUI() override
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
    PractisePageAccess* const fPlugin;

    DISTRHO_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR(PractiseUI)
};

UI* createUI()
{
    return new PractiseUI();
}

END_NAMESPACE_DISTRHO
