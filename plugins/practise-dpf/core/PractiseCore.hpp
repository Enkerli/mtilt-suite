/*
 * Practise's native side, without DPF (so tests/core_test.cpp can run it on its own). The page does the
 * practising: the line, the clock, the sound, the partner's replies (docs/excerpts/practice-panel.mjs). This
 * answers what a page can't do for itself:
 *
 *   the suite library        enkerliLibraryList / Load / Save   (LibraryMessages.hpp, as every DPF shell):
 *                            the score-line models for replies, and the takes to start from
 *   the takes folders        enkerliTakesList / Read / Import   (TakeMessages.hpp, LIBRARY_SPEC §8.4): a take's
 *                            MIDI file to start from, and a practice kept as a take
 *   files the musicker picks enkerliSaveFile { name, b64 }      a save dialog (a feel, a vocabulary)
 *                            enkerliOpenFile { patterns }       → fileOpened { name, b64 }  (a MIDI file, a feel)
 *   the session              practiseHello                      → practiseSession { store }
 *                            practiseRemember { key, value }    the page's settings, its taught feel and its
 *                                                               vocabulary, kept with the host's project
 *
 * Messages arrive on the page's thread. Nothing here runs on the audio thread (the notes coming in are
 * HeardNotes.hpp's).
 */
#ifndef PRACTISE_CORE_HPP_INCLUDED
#define PRACTISE_CORE_HPP_INCLUDED

#include "../../consort-dpf/core/Json.hpp"
#include "../../consort-dpf/core/LibraryMessages.hpp"
#include "../../consort-dpf/core/TakeMessages.hpp"

#include <cstring>
#include <mutex>
#include <string>
#include <vector>

namespace practise {

using enkerli::Json;

/** What the core asks of its shell (the DPF plugin, or a test). */
struct Shell
{
    virtual ~Shell() {}
    virtual void emit(const char* id, const std::string& payloadJson) = 0;
    virtual void saveFile(const std::string& name, const std::vector<uint8_t>& bytes) = 0;
    virtual void openFile(const std::string& patterns) = 0;
};

class PractiseCore
{
public:
    // What the session may hold: a few keys the page names, each a string (the page's own JSON), so a project
    // stays small. Anything over these is refused, not cut.
    static constexpr size_t kMaxKeys = 16, kMaxKeyLength = 64, kMaxValue = 256 * 1024, kMaxTotal = 512 * 1024;

    /** The session the host keeps: { "v": 1, "store": { key: text, ... } }. */
    std::string sessionState() const
    {
        const std::lock_guard<std::mutex> lock(fMutex);
        Json o = Json::object();
        o.set("v", Json::number(1));
        o.set("store", fStore);
        return o.dump();
    }

    void restoreSession(const char* text)
    {
        bool ok = false;
        const Json o = Json::parse(text, std::strlen(text), &ok);
        Json store = Json::object();
        if (ok && o.isObject())
            for (const auto& m : o.get("store").members())
                if (m.second.isString() && acceptable(store, m.first, m.second.asString()))
                    store.set(m.first, m.second);
        const std::lock_guard<std::mutex> lock(fMutex);
        fStore = store;
    }

    /** The store as the page reads it (an object of strings). */
    std::string storeJson() const { const std::lock_guard<std::mutex> lock(fMutex); return fStore.dump(); }

    /** A file name the save dialog may suggest: no folders in it. */
    static std::string plainName(std::string name)
    {
        for (char& c : name)
            if (c == '/' || c == '\\' || c == ':' || c == '\0')
                c = '-';
        while (! name.empty() && name[0] == '.')
            name.erase(0, 1);
        return name.empty() ? std::string("practice") : name.substr(0, 160);
    }

    bool handle(const std::string& id, const Json& p, Shell& shell)
    {
        if (id == "practiseHello")
        {
            Json o = Json::object();
            {
                const std::lock_guard<std::mutex> lock(fMutex);
                o.set("store", fStore);
            }
            shell.emit("practiseSession", o.dump());
            return true;
        }
        if (id == "practiseRemember")
        {
            remember(p.text("key"), p.get("value"));
            return true;
        }
        if (id == "enkerliSaveFile")
        {
            std::vector<uint8_t> bytes;
            if (enkerli::base64Decode(p.text("b64"), bytes))
                shell.saveFile(plainName(p.text("name", "practice")), bytes);
            return true;
        }
        if (id == "enkerliOpenFile") { shell.openFile(p.text("patterns", "*")); return true; }
        if (enkerli::suitelib::handleLibraryMessage(id, p, shell)) return true;
        if (enkerli::takes::handleTakeMessage(id, p, shell)) return true;
        return false;
    }

    /** "enkerli {"id":…, "payload":…}", as the page posts it. */
    bool handleWire(const char* msg, size_t length, Shell& shell)
    {
        static const char prefix[] = "enkerli ";
        const size_t n = sizeof prefix - 1;
        if (length < n || std::memcmp(msg, prefix, n) != 0)
            return false;
        bool ok = false;
        const Json m = Json::parse(msg + n, length - n, &ok);
        if (! ok || ! m.get("id").isString())
            return false;
        return handle(m.get("id").asString(), m.get("payload"), shell);
    }

    static std::string fileOpenedPayload(const std::string& name, const std::vector<uint8_t>& bytes)
    {
        Json o = Json::object();
        o.set("name", Json::string(name));
        o.set("b64", Json::string(enkerli::base64Encode(bytes.data(), bytes.size())));
        return o.dump();
    }

private:
    mutable std::mutex fMutex;
    Json fStore = Json::object();

    /** A key the page may keep: letters, digits, - and _, not too long. */
    static bool goodKey(const std::string& key)
    {
        if (key.empty() || key.size() > kMaxKeyLength)
            return false;
        for (const char c : key)
            if (! ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9') || c == '-' || c == '_'))
                return false;
        return true;
    }

    /** Whether `store` can take key = value without going over the limits (a key already there is replaced). */
    static bool acceptable(const Json& store, const std::string& key, const std::string& value)
    {
        if (! goodKey(key) || value.size() > kMaxValue)
            return false;
        size_t total = key.size() + value.size(), keys = 1;
        for (const auto& m : store.members())
        {
            if (m.first == key)
                continue;
            ++keys;
            total += m.first.size() + m.second.asString().size();
        }
        return keys <= kMaxKeys && total <= kMaxTotal;
    }

    /** key = value (a string), or the key taken out (null or an empty string). */
    void remember(const std::string& key, const Json& value)
    {
        const std::lock_guard<std::mutex> lock(fMutex);
        if (value.isNull() || (value.isString() && value.asString().empty()))
        {
            fStore.remove(key);
            return;
        }
        if (value.isString() && acceptable(fStore, key, value.asString()))
            fStore.set(key, value);
    }
};

} // namespace practise

#endif
