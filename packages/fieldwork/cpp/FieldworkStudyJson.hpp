// SPDX-License-Identifier: CC0-1.0
/*
 * A study's JSON (format fieldwork-study, docs/FIELDWORK.md) into FieldworkVoice.hpp's Study.
 * Off the audio thread only: it allocates. Uses the suite's JSON reader (consort-dpf/core/Json.hpp): include
 * it first, or put its folder on the include path.
 */
#pragma once

#include "FieldworkVoice.hpp"
#ifndef ENKERLI_JSON_HPP_INCLUDED
#include "Json.hpp"
#endif

#include <memory>
#include <string>

namespace fieldwork {

inline std::vector<double> numbers(const enkerli::Json& a, size_t want, double fill) {
    std::vector<double> out;
    for (const auto& v : a.items()) out.push_back(v.isNumber() ? v.asNumber() : fill);
    if (want) out.resize(want, fill);
    return out;
}

/** A study from its JSON text, or nullptr (and why) when it isn't one. */
inline std::unique_ptr<Study> studyFromJson(const std::string& text, std::string* why = nullptr) {
    bool ok = false;
    const enkerli::Json j = enkerli::Json::parse(text, &ok);
    auto fail = [&](const char* m) { if (why) *why = m; return std::unique_ptr<Study>(); };
    if (! ok || ! j.isObject()) return fail("not JSON");
    const enkerli::Json& root = j.get("format").asString() == "fieldwork-study" ? j : j.get("payload");   // a library item carries it as its payload
    if (root.get("format").asString() != "fieldwork-study") return fail("not a Fieldwork study");
    auto s = std::make_unique<Study>();
    s->name = root.text("name", "Study");
    for (const auto& z : root.get("zones").items()) {
        Zone o;
        o.pitch = z.number("pitch", z.number("note", 60));
        o.velocity = z.number("velocity", 100);
        o.levelDb = z.number("levelDb", -20);
        o.struck = z.text("kind") == "struck";
        const auto& e = z.get("envelope");
        o.attack = e.number("attack", 0.01); o.decay = e.number("decay", 0.1);
        o.sustain = e.number("sustain", 1); o.release = e.number("release", 0.1);
        o.harm = numbers(z.get("harm"), kMaxH, -120);
        o.attackDelta = numbers(z.get("attackDelta"), kMaxH, 0);
        o.noise = numbers(z.get("noise"), kBands, -120);
        o.noiseAttack = numbers(z.get("noiseAttack"), kBands, -120);
        if (z.get("harmDecay").isArray()) o.harmDecay = numbers(z.get("harmDecay"), kMaxH, 0);
        s->zones.push_back(std::move(o));
    }
    if (s->zones.empty()) return fail("a study with no zones");
    s->glide = root.number("glide", 0);
    s->scoopCents = root.get("scoop").number("cents", 0);
    s->scoopSeconds = root.get("scoop").number("seconds", 0);
    s->vibRate = root.get("vibrato").number("rate", 0);
    s->vibDepth = root.get("vibrato").number("depth", 0);
    s->vibDelay = root.get("vibrato").number("delay", 0);
    s->dbPerVelocity = root.get("dynamics").number("dbPerVelocity", 0.3);
    s->attackPerVelocity = root.get("dynamics").number("attackPerVelocity", 0);
    s->brightnessPerDb = root.get("brightness").number("perDb", 0);
    s->inharmonicity = root.number("inharmonicity", 0);
    const auto& net = root.get("shape").get("net");
    if (net.isObject()) {
        for (const auto& n : net.get("sizes").items()) s->shape.sizes.push_back(int(n.asNumber()));
        const auto& layers = net.get("layers").items();
        bool good = s->shape.sizes.size() == layers.size() + 1 && s->shape.sizes.front() == 5
                 && s->shape.sizes.back() == kMaxH + kBands;
        for (size_t l = 0; good && l < layers.size(); ++l) {
            const int nIn = s->shape.sizes[l], nOut = s->shape.sizes[l + 1];
            if (nIn > kMaxWidth || nOut > kMaxWidth) { good = false; break; }
            s->shape.w.push_back(numbers(layers[l].get("w"), 0, 0));
            s->shape.b.push_back(numbers(layers[l].get("b"), 0, 0));
            if (s->shape.w.back().size() != size_t(nIn) * nOut || s->shape.b.back().size() != size_t(nOut)) good = false;
        }
        if (! good) { s->shape = ShapeNet(); }
    }
    return s;
}

} // namespace fieldwork
