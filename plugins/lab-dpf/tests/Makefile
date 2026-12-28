# The Lab's tests. Its core is Menagerie's (menagerie-dpf/core/MenagerieCore.hpp), tested there (plain, ASan/UBSan,
# TSan) and against the page's engines (packages/menagerie/cpp/native.test.js); here, `make clap` runs the built
# CLAP in a minimal host, and `make glue` the Mac code path built on Linux.
CXX ?= g++
OUT = ../build/tests
FLAGS = -std=c++17 -Wall -Wextra
.PHONY: all clap glue
all: clap
$(OUT):
	mkdir -p $@

CLAP ?= ../bin/Lab.clap/Lab.clap
clap: clap_host_test.cpp | $(OUT)
	$(CXX) $(FLAGS) -O1 -g $< -o $(OUT)/clap_host_test -ldl -lpthread && $(OUT)/clap_host_test "$(CLAP)"

# The Mac code path (apple/LabGlue.cpp around DPF's CLAP, LAB_APPLE), built on Linux with a
# stand-in page and run through the same host. Fetches the CLAP headers once.
DPF = ../../consort-dpf/dpf
ENKERLI_DPF = ../../enkerli-dpf/apple
CLAPH = $(OUT)/clap-headers
GLUE_FLAGS = -std=c++17 -fPIC -O1 -g -Wall -Wextra -Wno-unused-result -fvisibility=hidden \
  -DLAB_APPLE=1 -DDISTRHO_NAMESPACE=LabDISTRHO \
  -I../plugins/Lab -I$(DPF)/distrho -I$(ENKERLI_DPF) -Iapple-stub -I$(CLAPH)/include
$(CLAPH):
	git clone -q --depth 1 https://github.com/free-audio/clap $@
glue: clap_host_test.cpp ../apple/*.cpp $(ENKERLI_DPF)/* ../plugins/Lab/* ../../menagerie-dpf/core/*.hpp | $(OUT) $(CLAPH)
	mkdir -p $(OUT)/glue
	$(CXX) $(GLUE_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -Dclap_entry=lab_dpf_clap_entry -c $(DPF)/distrho/DistrhoPluginMain.cpp -o $(OUT)/glue/main.o
	$(CXX) $(GLUE_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -include page_stub.hpp -c ../plugins/Lab/LabPlugin.cpp -o $(OUT)/glue/plugin.o
	$(CXX) $(GLUE_FLAGS) -c ../apple/LabGlue.cpp -o $(OUT)/glue/glue.o
	$(CXX) $(GLUE_FLAGS) -DENKERLI_DPF_PREFIX=lab -c $(ENKERLI_DPF)/ClapEntry.cpp -o $(OUT)/glue/entry.o
	$(CXX) -shared -o $(OUT)/glue/Lab.clap $(OUT)/glue/*.o -lpthread -ldl
	$(CXX) $(FLAGS) -O1 -g -DLAB_TEST_STUB_PAGE=1 clap_host_test.cpp -o $(OUT)/glue/clap_host_test -ldl -lpthread && $(OUT)/glue/clap_host_test $(OUT)/glue/Lab.clap
