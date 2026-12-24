/*
 * Progression Studio on Apple platforms, through clap-wrapper: DPF's CLAP, with a window. Consort's ConsortGlue.cpp
 * with Progression Studio's names, for the same reasons:
 *
 * The glue itself is shared (plugins/enkerli-dpf/apple/ClapGlue.hpp): DPF's CLAP, built without DPF's UI
 * (PROGGENIE_APPLE), with the CLAP GUI extension added, which shows the page (ProgGeniePageApple.mm).
 *
 * The state extension is wrapped. Progression Studio has the JUCE build's identity, so hosts hand it sessions the
 * JUCE build saved ({"sessionFormat":2,…}, or before that the page's state alone), which DPF can't read as they are.
 * Those become DPF's stream first, with Consort's core/JuceSession.hpp (the same key, "session"); DPF's own stream
 * goes through untouched, and saving is DPF's alone. Just before each plugin is made, the iPad's AUv3 learns to find
 * JUCE's state key (ProgGenieJuceAUv3.mm), and on the iPad the library moves to the suite's shared folder.
 */

#ifndef PROGGENIE_APPLE
#define PROGGENIE_APPLE 1
#endif
#include "ProgGenieShared.hpp"
#include "../../consort-dpf/core/JuceSession.hpp"

#include "ClapGlue.hpp"
#include "../../../packages/library/native/SuiteLibraryApple.h"
#include "../../../packages/library/native/SuiteLibraryCloud.h"

#include <algorithm>
#include <cstring>
#include <string>

#ifdef __APPLE__
void proggenieReadJuceAUv3State(); // ProgGenieJuceAUv3.mm
#endif

namespace {

// ── The state: sessions the JUCE build saved, read too ────────────────────

const clap_plugin_state_t* gDpfState = nullptr;

struct Bytes {
    const std::string* data;
    std::size_t at;
};

int64_t CLAP_ABI bytesRead(const clap_istream_t* const stream, void* const buffer, const uint64_t size)
{
    Bytes* const b = static_cast<Bytes*>(stream->ctx);
    const std::size_t n = std::min<std::size_t>(static_cast<std::size_t>(size), b->data->size() - b->at);
    std::memcpy(buffer, b->data->data() + b->at, n);
    b->at += n;
    return static_cast<int64_t>(n);
}

bool CLAP_ABI stateSave(const clap_plugin_t* const plugin, const clap_ostream_t* const stream)
{
    return gDpfState->save(plugin, stream);
}

bool CLAP_ABI stateLoad(const clap_plugin_t* const plugin, const clap_istream_t* const stream)
{
    std::string saved;
    char block[4096];
    for (int64_t n; (n = stream->read(stream, block, sizeof(block))) != 0;)
    {
        if (n < 0)
            return false;
        saved.append(block, static_cast<std::size_t>(n));
    }
    std::string dpf;
    Bytes bytes { consort::sessionFromJuce(saved, dpf) ? &dpf : &saved, 0 };
    const clap_istream_t in { &bytes, bytesRead };
    return gDpfState->load(plugin, &in);
}

const clap_plugin_state_t kState = { stateSave, stateLoad };

} // namespace

struct ProgGenieGlue : enkerli::dpf::GlueDefaults {
    using Page = ProgGeniePageAccess;
    static constexpr unsigned width = 900, height = 700;
    static Page*& lastCreated() { return proggenieLastCreated(); }

    static void beforeCreate()
    {
#ifdef __APPLE__
        proggenieReadJuceAUv3State();
#endif
        enkerliSuiteLibraryUseAppGroup();   // the iPad's shared library folder
        enkerliSuiteLibraryUseICloud();     // and, in the app, the suite's iCloud folder
    }

    static const void* extension(const clap_plugin_t* const plugin, const char* const id,
                                 const enkerli::dpf::DpfGetExtension dpf)
    {
        if (id == nullptr || std::strcmp(id, CLAP_EXT_STATE) != 0)
            return nullptr;
        gDpfState = static_cast<const clap_plugin_state_t*>(dpf(plugin, id));
        return gDpfState != nullptr ? &kState : nullptr;
    }
};

ENKERLI_DPF_GLUE(ProgGenieGlue, proggenie)
