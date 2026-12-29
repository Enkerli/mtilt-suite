// SPDX-License-Identifier: CC0-1.0
// Clair, a Fieldwork study and WindCore through Menagerie's host, from their own C++ headers: prints each one's loudness.
//   borrowed <study.json>
#include "../MenagerieBorrowed.hpp"
#include "Json.hpp"
#include "../../../fieldwork/cpp/FieldworkStudyJson.hpp"
#include <fstream>
#include <sstream>
#include <cstdio>
using namespace menagerie;
int main(int argc, char** argv) {
  if (argc < 2) return 2;
  useBorrowed(); prepare();
  std::ifstream f(argv[1]); std::stringstream ss; ss << f.rdbuf();
  auto st = fieldwork::studyFromJson(ss.str());
  Assets a; a.study = st.get();
  for (const char* id : {"clair", "study", "windcore"}) {
    Host h; h.setEngine(engineIndex(id), 44100); h.setAssets(&a); h.setPreset(0);
    std::vector<float> out(44100, 0.f); h.noteOn(57, 0.8); h.render(out.data(), 0, 22050); h.noteOff(57); h.render(out.data(), 22050, 44100);
    double e = 0; for (float v : out) e += v * v; std::printf("%s rms %.4f\n", id, std::sqrt(e / out.size()));
  }
}
