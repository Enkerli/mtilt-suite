# Flue's tests. `make` runs the router's own tests (core/wind_test.c, the JUCE Flue's and mvane's), the engine's
# block and order checks (engine_test.cpp, the JUCE Flue's), and the plugin without DPF (core_test.cpp: plain,
# ASan/UBSan, TSan); `make clap` the built CLAP in a minimal host; `make glue` the Mac code path built on Linux.
CC ?= cc
CXX ?= g++
OUT = ../build/tests
FLAGS = -std=c++17 -Wall -Wextra
CORE = ../core/wind.c ../core/wind.h ../core/port.h ../core/FlueEngine.hpp ../core/FlueCore.hpp
.PHONY: all wind engine core core-asan core-tsan clap glue
all: wind engine core core-asan core-tsan
$(OUT):
	mkdir -p $@
$(OUT)/wind.o: ../core/wind.c ../core/wind.h ../core/port.h | $(OUT)
	$(CC) -std=c99 -O2 -Wall -c $< -o $@
$(OUT)/wind-asan.o: ../core/wind.c ../core/wind.h ../core/port.h | $(OUT)
	$(CC) -std=c99 -O1 -g -fsanitize=address,undefined -c $< -o $@
$(OUT)/wind-tsan.o: ../core/wind.c ../core/wind.h ../core/port.h | $(OUT)
	$(CC) -std=c99 -O1 -g -fsanitize=thread -c $< -o $@
wind: ../core/wind_test.c $(CORE) | $(OUT)
	$(CC) -std=c99 -O2 -Wall ../core/wind.c $< -o $(OUT)/$@ -lm && $(OUT)/$@
engine: engine_test.cpp $(OUT)/wind.o $(CORE) | $(OUT)
	$(CXX) $(FLAGS) -O2 $< $(OUT)/wind.o -o $(OUT)/$@ && $(OUT)/$@
core: core_test.cpp $(OUT)/wind.o $(CORE) | $(OUT)
	$(CXX) $(FLAGS) -O2 $< $(OUT)/wind.o -o $(OUT)/$@ -lpthread && $(OUT)/$@
core-asan: core_test.cpp $(OUT)/wind-asan.o $(CORE) | $(OUT)
	$(CXX) $(FLAGS) -O1 -g -fsanitize=address,undefined -fno-sanitize-recover $< $(OUT)/wind-asan.o -o $(OUT)/$@ -lpthread && $(OUT)/$@
core-tsan: core_test.cpp $(OUT)/wind-tsan.o $(CORE) | $(OUT)
	$(CXX) $(FLAGS) -O1 -g -fsanitize=thread $< $(OUT)/wind-tsan.o -o $(OUT)/$@ -lpthread && $(OUT)/$@

CLAP ?= ../bin/Flue.clap/Flue.clap
clap: clap_host_test.cpp | $(OUT)
	$(CXX) $(FLAGS) -O1 -g $< -o $(OUT)/clap_host_test -ldl -lpthread && $(OUT)/clap_host_test "$(CLAP)"

# The Mac code path (apple/FlueGlue.cpp around DPF's CLAP, FLUE_APPLE), built on Linux with a stand-in page and
# run through the same host, with a project saved by the JUCE Flue. Fetches the CLAP headers once.
DPF = ../../consort-dpf/dpf
ENKERLI_DPF = ../../enkerli-dpf/apple
CLAPH = $(OUT)/clap-headers
GLUE_FLAGS = -std=c++17 -fPIC -O1 -g -Wall -Wextra -Wno-unused-result -fvisibility=hidden \
  -DFLUE_APPLE=1 -DDISTRHO_NAMESPACE=FlueDISTRHO \
  -I../plugins/Flue -I$(DPF)/distrho -I$(ENKERLI_DPF) -Iapple-stub -I$(CLAPH)/include
$(CLAPH):
	git clone -q --depth 1 https://github.com/free-audio/clap $@
glue: clap_host_test.cpp ../apple/*.cpp $(ENKERLI_DPF)/* ../plugins/Flue/* $(CORE) | $(OUT) $(CLAPH)
	mkdir -p $(OUT)/glue
	$(CC) -std=c99 -fPIC -O1 -g -fvisibility=hidden -c ../core/wind.c -o $(OUT)/glue/wind.o
	$(CXX) $(GLUE_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -Dclap_entry=flue_dpf_clap_entry -c $(DPF)/distrho/DistrhoPluginMain.cpp -o $(OUT)/glue/main.o
	$(CXX) $(GLUE_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -include page_stub.hpp -c ../plugins/Flue/FluePlugin.cpp -o $(OUT)/glue/plugin.o
	$(CXX) $(GLUE_FLAGS) -c ../apple/FlueGlue.cpp -o $(OUT)/glue/glue.o
	$(CXX) $(GLUE_FLAGS) -DENKERLI_DPF_PREFIX=flue -c $(ENKERLI_DPF)/ClapEntry.cpp -o $(OUT)/glue/entry.o
	$(CXX) -shared -o $(OUT)/glue/Flue.clap $(OUT)/glue/*.o -lpthread -ldl
	$(CXX) $(FLAGS) -O1 -g -DFLUE_TEST_STUB_PAGE=1 clap_host_test.cpp -o $(OUT)/glue/clap_host_test -ldl -lpthread && $(OUT)/glue/clap_host_test $(OUT)/glue/Flue.clap
