// SuiteChords.hpp: a chord symbol's pitch classes, a name for pitch classes, held notes, and the chord-now files.
#include "SuiteChords.hpp"
#include <cstdio>
using namespace enkerli::suitechords;
static int fails = 0;
#define CHECK(c, ...) do { if (! (c)) { ++fails; std::printf("FAIL %d: ", __LINE__); std::printf(__VA_ARGS__); std::printf("\n"); } } while (0)
static int m(std::initializer_list<int> pcs) { int x = 0; for (int p : pcs) x |= 1 << p; return x; }
int main()
{
    struct Case { const char* sym; int mask, root; };
    const Case cases[] = {
        { "C", m({0,4,7}), 0 }, { "Dm7", m({2,5,9,0}), 2 }, { "G7", m({7,11,2,5}), 7 }, { "Cmaj7", m({0,4,7,11}), 0 },
        { "A7", m({9,1,4,7}), 9 }, { "Bbmaj7", m({10,2,5,9}), 10 }, { "F#m7b5", m({6,9,0,4}), 6 }, { "Bdim7", m({11,2,5,8}), 11 },
        { "Ebm", m({3,6,10}), 3 }, { "Csus4", m({0,5,7}), 0 }, { "Gsus2", m({7,9,2}), 7 }, { "Caug", m({0,4,8}), 0 },
        { "Am9", m({9,0,4,7,11}), 9 }, { "D9", m({2,6,9,0,4}), 2 }, { "C6", m({0,4,7,9}), 0 }, { "Am6", m({9,0,4,6}), 9 },
        { "G7(b9)", m({7,11,2,5,8}), 7 }, { "C/E", m({0,4,7}), 0 }, { "D/F#", m({2,6,9}), 2 }, { "Am/G", m({9,0,4,7}), 9 },
        { "B\xE2\x99\xAD" "7", m({10,2,5,8}), 10 }, { "C\xC2\xB0", m({0,3,6}), 0 }, { "A-7", m({9,0,4,7}), 9 }, { "Cmin", m({0,3,7}), 0 },
        { "CmMaj7", m({0,3,7,11}), 0 }, { "E7#9", m({4,8,11,2,7}), 4 }, { "Fadd9", m({5,9,0,7}), 5 },
    };
    for (const auto& c : cases)
    {
        int root = -9;
        const int got = pcsOf(c.sym, root);
        CHECK(got == c.mask && root == c.root, "%s: pcs %03x root %d (want %03x root %d)", c.sym, got, root, c.mask, c.root);
    }
    int r = 0;
    CHECK(pcsOf("N.C.", r) == -1 && pcsOf("", r) == -1 && pcsOf("H7", r) == -1, "not chords: -1");
    CHECK(nameOf(m({2,5,9,0})) == "Dm7", "Dm7 named %s", nameOf(m({2,5,9,0})).c_str());
    CHECK(nameOf(m({7,11,2,5})) == "G7", "G7 named");
    CHECK(nameOf(m({0,4,7,11})) == "Cmaj7", "Cmaj7 named");
    CHECK(nameOf(m({0,4,7,9}), 9) == "Am7", "over A, C6's notes are Am7 (%s)", nameOf(m({0,4,7,9}), 9).c_str());
    CHECK(nameOf(m({0,4,7}), 4) == "C/E", "C over E (%s)", nameOf(m({0,4,7}), 4).c_str());
    const auto v = voicing(m({2,5,9,0}), 2);
    CHECK(v.size() == 4 && v[0] == 50 && v[1] == 53 && v[2] == 57 && v[3] == 60, "Dm7 held from D3");
    // the files, in a folder of their own
    const auto tmp = fs::temp_directory_path() / ("chords-test-" + std::to_string(steadyNanos()));
    enkerli::suitelib::setLibraryDir(tmp);
    Chord c; c.from = "gloriarp"; c.instance = "abc-123"; c.symbol = "Dm7 \"x\""; c.next = "G7"; c.pcs = 549; c.root = 2; c.at = 42;
    std::string why;
    CHECK(write(c, why), "written (%s)", why.c_str());
    auto got = recent();
    CHECK(got.size() == 1 && got[0].symbol == c.symbol && got[0].next == "G7" && got[0].pcs == 549 && got[0].at == 42 && got[0].from == "gloriarp", "read back");
    CHECK(groupsMatch("", "horns") && groupsMatch("Horns ", "horns") && ! groupsMatch("Horns", "strings"), "groups as group takes have them");
    forget("abc-123");
    CHECK(recent().empty(), "removed");
    std::error_code ec; fs::remove_all(tmp, ec);
    std::printf(fails ? "chords: %d failures\n" : "chords: ok\n", fails);
    return fails != 0;
}
