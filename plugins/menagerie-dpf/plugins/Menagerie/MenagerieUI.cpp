/*
 * Menagerie as a plugin, the UI side: a window for the page, which the plugin
 * runs (Consort's ConsortPage.hpp). Opening starts a page in this window;
 * closing ends it, and the sound goes on playing. From Consort's
 * ConsortUI.cpp (and Twirl's TwirlUI.cpp before it).
 */

#include "DistrhoUI.hpp"
#include "Window.hpp"
#include "DistrhoPlugin.hpp"
#include "MenagerieShared.hpp"

START_NAMESPACE_DISTRHO

class MenagerieUI : public UI
{
public:
    MenagerieUI()
        : UI(DISTRHO_UI_DEFAULT_WIDTH, DISTRHO_UI_DEFAULT_HEIGHT),
          fPlugin(dynamic_cast<MenageriePageAccess*>(static_cast<Plugin*>(getPluginInstancePointer())))
    {
        if (fPlugin != nullptr)
            fPlugin->uiAttach(getWindow().getNativeWindowHandle(), getWidth(), getHeight());
    }

    ~MenagerieUI() override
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
    MenageriePageAccess* const fPlugin;

    DISTRHO_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR(MenagerieUI)
};

UI* createUI()
{
    return new MenagerieUI();
}

END_NAMESPACE_DISTRHO
