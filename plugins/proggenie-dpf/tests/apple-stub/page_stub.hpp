// For `make glue` (tests/Makefile): the Mac code path on Linux, its page as nothing (no WKWebView here).
#pragma once
#define CONSORT_PAGE_HPP_INCLUDED
#include "DistrhoUtils.hpp"
#include <cstdint>
#include <functional>
#include <string>
#include <vector>
START_NAMESPACE_DISTRHO
class ConsortPage {
public:
    struct Listener { virtual ~Listener() {} virtual void pageMessage(char*) = 0; virtual void pageIdle() = 0; };
    explicit ConsortPage(Listener&) {}
    void start(const char*, const std::string& = std::string()) {}
    void evaluate(const std::string&) {}
    void attach(uintptr_t, unsigned, unsigned) {}
    void detach() {}
    void resize(unsigned, unsigned) {}
    void saveFile(const std::string&, const std::vector<uint8_t>&) {}
    void openFile(const std::string&, std::function<void(const std::string&, const std::vector<uint8_t>&)>) {}
};
// ConsortPageApple.mm's, here: a plugin in a host.
inline double consortMemoryMB() { return -1.0; }
inline bool consortIsStandaloneApp() { return false; }
END_NAMESPACE_DISTRHO
