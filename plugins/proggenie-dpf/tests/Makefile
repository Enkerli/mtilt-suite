# Progression Studio's tests. `make` runs the plugin without DPF (core_test.cpp: plain, ASan/UBSan, TSan);
# `make clap` the built CLAP in a minimal host; `make glue` the Mac code path built on Linux.
CC ?= cc
CXX ?= g++
OUT = ../build/tests
FLAGS = -std=c++17 -Wall -Wextra -Wno-mismatched-new-delete
CORE = ../core/ProgGenieCore.hpp ../../consort-dpf/core/*.hpp ../../../packages/library/native/*.hpp
.PHONY: all core core-asan core-tsan clap glue
all: core core-asan core-tsan
$(OUT):
	mkdir -p $@
core: core_test.cpp $(CORE) | $(OUT)
	$(CXX) $(FLAGS) -O2 $< -o $(OUT)/$@ -lpthread && $(OUT)/$@
core-asan: core_test.cpp $(CORE) | $(OUT)
	$(CXX) $(FLAGS) -O1 -g -fsanitize=address,undefined -fno-sanitize-recover $< -o $(OUT)/$@ -lpthread && $(OUT)/$@
core-tsan: core_test.cpp $(CORE) | $(OUT)
	$(CXX) $(FLAGS) -O1 -g -fsanitize=thread $< -o $(OUT)/$@ -lpthread && $(OUT)/$@

# The built CLAP, through a minimal host: make clap (Linux: bin/ProgressionStudio.clap/ProgressionStudio.clap) or
# make clap CLAP="../build-mac/Progression Studio.clap/Contents/MacOS/Progression Studio"
CLAP ?= ../bin/ProgressionStudio.clap/ProgressionStudio.clap
clap: clap_host_test.cpp | $(OUT)
	$(CXX) $(FLAGS) -O1 -g $< -o $(OUT)/clap_host_test -ldl -lpthread && $(OUT)/clap_host_test "$(CLAP)"

# The Mac code path (apple/ProgGenieGlue.cpp around DPF's CLAP, PROGGENIE_APPLE), built on Linux with a stand-in
# page and run through the same host, with a session saved by the JUCE build. Fetches the CLAP headers once.
DPF = ../../consort-dpf/dpf
ENKERLI_DPF = ../../enkerli-dpf/apple
CLAPH = $(OUT)/clap-headers
GLUE_FLAGS = -std=c++17 -fPIC -O1 -g -Wall -Wextra -Wno-unused-result -Wno-unused-parameter -fvisibility=hidden \
  -DPROGGENIE_APPLE=1 -DDISTRHO_NAMESPACE=ProgGenieDISTRHO \
  -I../plugins/ProgressionStudio -I$(DPF)/distrho -I$(ENKERLI_DPF) -Iapple-stub -I$(CLAPH)/include
$(CLAPH):
	git clone -q --depth 1 https://github.com/free-audio/clap $@
glue: clap_host_test.cpp ../apple/*.cpp $(ENKERLI_DPF)/* ../plugins/ProgressionStudio/* $(CORE) | $(OUT) $(CLAPH)
	mkdir -p $(OUT)/glue
	rm -f $(OUT)/glue/*.o
	$(CXX) $(GLUE_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -Dclap_entry=proggenie_dpf_clap_entry -c $(DPF)/distrho/DistrhoPluginMain.cpp -o $(OUT)/glue/main.o
	$(CXX) $(GLUE_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -include page_stub.hpp -c ../plugins/ProgressionStudio/ProgGeniePlugin.cpp -o $(OUT)/glue/plugin.o
	$(CXX) $(GLUE_FLAGS) -c ../apple/ProgGenieGlue.cpp -o $(OUT)/glue/glue.o
	$(CXX) $(GLUE_FLAGS) -DENKERLI_DPF_PREFIX=proggenie -c $(ENKERLI_DPF)/ClapEntry.cpp -o $(OUT)/glue/entry.o
	$(CXX) -shared -o $(OUT)/glue/ProgressionStudio.clap $(OUT)/glue/*.o -lpthread -ldl
	$(CXX) $(FLAGS) -O1 -g -DPROGGENIE_TEST_STUB_PAGE=1 clap_host_test.cpp -o $(OUT)/glue/clap_host_test -ldl -lpthread && $(OUT)/glue/clap_host_test $(OUT)/glue/ProgressionStudio.clap
