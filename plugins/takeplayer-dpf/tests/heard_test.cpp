// The notes coming in, for the practice space (core/HeardNotes.hpp): only notes and breath (CC2) are kept, in order, with their
// times; a full ring drops new notes rather than old ones; one writer and one reader on two threads (TSan).
#include "../core/HeardNotes.hpp"

#include <cstdio>
#include <string>
#include <thread>

static int gChecks = 0, gFailures = 0;
#define CHECK(cond, ...) do { ++gChecks; if (! (cond)) { ++gFailures; std::printf("FAIL %s:%d: ", __FILE__, __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)

int main()
{
    using takeplayer::HeardNotes;
    {
        HeardNotes h;
        CHECK(h.drainJson().empty(), "nothing heard yet");
        const uint8_t on[3] = { 0x90, 60, 100 }, off[3] = { 0x80, 60, 0 }, cc[3] = { 0xB0, 1, 64 }, onCh2[3] = { 0x91, 0xFF, 0x7F };
        CHECK(h.push(1000.5, on, 3), "a note on is kept");
        const uint8_t breath[3] = { 0xB0, 2, 99 };
        CHECK(! h.push(1001, cc, 3), "another controller isn't");
        CHECK(h.push(1001.5, breath, 3), "breath (CC2) is");
        CHECK(! h.push(1001, on, 2), "a short message isn't");
        CHECK(h.push(1002.25, off, 3), "a note off is kept");
        CHECK(h.push(1003, onCh2, 3), "data bytes are masked to 7 bits");
        const std::string j = h.drainJson();
        CHECK(j == "[[1000.500,144,60,100],[1001.500,176,2,99],[1002.250,128,60,0],[1003.000,145,127,127]]", "got %s", j.c_str());
        CHECK(h.drainJson().empty(), "drained");
    }
    {
        HeardNotes h;
        const uint8_t on[3] = { 0x90, 60, 100 };
        for (uint32_t i = 0; i < HeardNotes::kSize; ++i) h.push(i, on, 3);
        CHECK(! h.push(99999, on, 3), "a full ring drops the new note");
        CHECK(h.dropped() == 1, "and counts it");
        const std::string j = h.drainJson();
        CHECK(j.rfind("[[0.000,", 0) == 0, "the oldest is kept first");
        CHECK(j.find("99999") == std::string::npos, "the dropped note isn't there");
        CHECK(h.push(5, on, 3), "room again after a drain");
    }
    {
        HeardNotes h;
        const uint32_t total = 20000;
        uint32_t got = 0;
        double last = -1;
        bool inOrder = true;
        std::thread writer([&] {
            const uint8_t on[3] = { 0x90, 64, 90 };
            for (uint32_t i = 0; i < total; ++i)
                while (! h.push(i, on, 3)) std::this_thread::yield();
        });
        while (got < total)
        {
            const std::string j = h.drainJson();
            for (size_t p = j.find("[", 1); p != std::string::npos; p = j.find("[", p + 1))
            {
                const double ms = std::stod(j.substr(p + 1));
                if (ms <= last) inOrder = false;
                last = ms;
                ++got;
            }
        }
        writer.join();
        CHECK(got == total, "every note crossed (%u of %u)", got, total);
        CHECK(inOrder, "in order");
    }
    const double now = HeardNotes::nowMs();
    CHECK(now > 1.7e12 && now < 4e12, "the wall clock in milliseconds (%f)", now);
    std::printf("heard_test: %d checks, %d failures\n", gChecks, gFailures);
    return gFailures ? 1 : 0;
}
