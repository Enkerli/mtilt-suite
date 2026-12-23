# Fieldwork's tests. `make` runs the core (plain, ASan/UBSan, TSan); `make clap` the built CLAP in a minimal host;
# `make glue` the Mac code path built on Linux. The C++ voice against voice.js is packages/fieldwork/cpp/native.test.js.
CXX ?= g++
OUT = ../build/tests
FLAGS = -std=c++17 -Wall -Wextra
DEPS = core_test.cpp ../core/*.hpp ../../../packages/fieldwork/cpp/*.hpp
.PHONY: all core core-asan core-tsan clap glue
all: core core-asan core-tsan
$(OUT):
	mkdir -p $@
core: $(DEPS) | $(OUT)
	$(CXX) $(FLAGS) -O2 $< -o $(OUT)/$@ -lpthread && $(OUT)/$@
core-asan: $(DEPS) | $(OUT)
	$(CXX) $(FLAGS) -O1 -g -fsanitize=address,undefined -fno-sanitize-recover $< -o $(OUT)/$@ -lpthread && $(OUT)/$@
core-tsan: $(DEPS) | $(OUT)
	$(CXX) $(FLAGS) -O1 -g -fsanitize=thread $< -o $(OUT)/$@ -lpthread && $(OUT)/$@

CLAP ?= ../bin/Fieldwork.clap/Fieldwork.clap
STUDY = ../../../packages/fieldwork/examples/clair-air-choir.study.json
clap: clap_host_test.cpp | $(OUT)
	$(CXX) $(FLAGS) -O1 -g $< -o $(OUT)/clap_host_test -ldl -lpthread && $(OUT)/clap_host_test "$(CLAP)" "$(STUDY)"

# The Mac code path (apple/FieldworkGlue.cpp around DPF's CLAP, FIELDWORK_APPLE), built on Linux with a
# stand-in page and run through the same host. Fetches the CLAP headers once.
DPF = ../../consort-dpf/dpf
ENKERLI_DPF = ../../enkerli-dpf/apple
CLAPH = $(OUT)/clap-headers
GLUE_FLAGS = -std=c++17 -fPIC -O1 -g -Wall -Wextra -Wno-unused-result -fvisibility=hidden \
  -DFIELDWORK_APPLE=1 -DDISTRHO_NAMESPACE=FieldworkDISTRHO \
  -I../plugins/Fieldwork -I$(DPF)/distrho -I$(ENKERLI_DPF) -Iapple-stub -I$(CLAPH)/include
$(CLAPH):
	git clone -q --depth 1 https://github.com/free-audio/clap $@
glue: clap_host_test.cpp ../apple/*.cpp $(ENKERLI_DPF)/* ../plugins/Fieldwork/* ../core/*.hpp | $(OUT) $(CLAPH)
	mkdir -p $(OUT)/glue
	$(CXX) $(GLUE_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -Dclap_entry=fieldwork_dpf_clap_entry -c $(DPF)/distrho/DistrhoPluginMain.cpp -o $(OUT)/glue/main.o
	$(CXX) $(GLUE_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -include page_stub.hpp -c ../plugins/Fieldwork/FieldworkPlugin.cpp -o $(OUT)/glue/plugin.o
	$(CXX) $(GLUE_FLAGS) -c ../apple/FieldworkGlue.cpp -o $(OUT)/glue/glue.o
	$(CXX) $(GLUE_FLAGS) -DENKERLI_DPF_PREFIX=fieldwork -c $(ENKERLI_DPF)/ClapEntry.cpp -o $(OUT)/glue/entry.o
	$(CXX) -shared -o $(OUT)/glue/Fieldwork.clap $(OUT)/glue/*.o -lpthread -ldl
	$(CXX) $(FLAGS) -O1 -g -DFIELDWORK_TEST_STUB_PAGE=1 clap_host_test.cpp -o $(OUT)/glue/clap_host_test -ldl -lpthread && $(OUT)/glue/clap_host_test $(OUT)/glue/Fieldwork.clap $(STUDY)
