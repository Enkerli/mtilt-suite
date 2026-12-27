# Swoop's tests. `make` runs the core (plain, ASan/UBSan, TSan); `make clap` the built CLAP in a minimal host;
# `make glue` and `make glue-midi` the Mac code path built on Linux (Swoop, Swoop MIDI). The engines are Menagerie's (packages/menagerie/cpp/native.test.js checks them).
CXX ?= g++
OUT = ../build/tests
FLAGS = -std=c++17 -Wall -Wextra
DEPS = core_test.cpp ../core/*.hpp ../../menagerie-dpf/core/*.hpp ../../../packages/menagerie/cpp/*.hpp ../../../packages/fieldwork/cpp/*.hpp ../../../packages/clair/cpp/*.hpp
.PHONY: all core core-asan core-tsan clap glue glue-midi
all: core core-asan core-tsan
$(OUT):
	mkdir -p $@
core: $(DEPS) | $(OUT)
	$(CXX) $(FLAGS) -O2 $< -o $(OUT)/$@ -lpthread && $(OUT)/$@
core-asan: $(DEPS) | $(OUT)
	$(CXX) $(FLAGS) -O1 -g -fsanitize=address,undefined -fno-sanitize-recover $< -o $(OUT)/$@ -lpthread && $(OUT)/$@
core-tsan: $(DEPS) | $(OUT)
	$(CXX) $(FLAGS) -O1 -g -fsanitize=thread $< -o $(OUT)/$@ -lpthread && $(OUT)/$@

CLAP ?= ../bin/Swoop.clap/Swoop.clap
CLAP_MIDI ?= ../bin/SwoopMIDI.clap/SwoopMIDI.clap
clap: clap_host_test.cpp | $(OUT)
	$(CXX) $(FLAGS) -O1 -g $< -o $(OUT)/clap_host_test -ldl -lpthread && $(OUT)/clap_host_test "$(CLAP)" && $(OUT)/clap_host_test "$(CLAP_MIDI)"

# The Mac code path (apple/SwoopGlue.cpp around DPF's CLAP, SWOOP_APPLE), built on Linux with a
# stand-in page and run through the same host. Fetches the CLAP headers once.
DPF = ../../consort-dpf/dpf
ENKERLI_DPF = ../../enkerli-dpf/apple
CLAPH = $(OUT)/clap-headers
GLUE_FLAGS = -std=c++17 -fPIC -O1 -g -Wall -Wextra -Wno-unused-result -fvisibility=hidden \
  -DSWOOP_APPLE=1 -DDISTRHO_NAMESPACE=SwoopDISTRHO \
  -I../plugins/Swoop -I$(DPF)/distrho -I$(ENKERLI_DPF) -Iapple-stub -I$(CLAPH)/include
$(CLAPH):
	git clone -q --depth 1 https://github.com/free-audio/clap $@
glue: clap_host_test.cpp ../apple/*.cpp $(ENKERLI_DPF)/* ../plugins/Swoop/* ../core/*.hpp | $(OUT) $(CLAPH)
	mkdir -p $(OUT)/glue
	$(CXX) $(GLUE_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -Dclap_entry=swoop_dpf_clap_entry -c $(DPF)/distrho/DistrhoPluginMain.cpp -o $(OUT)/glue/main.o
	$(CXX) $(GLUE_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -include page_stub.hpp -c ../plugins/Swoop/SwoopPlugin.cpp -o $(OUT)/glue/plugin.o
	$(CXX) $(GLUE_FLAGS) -c ../apple/SwoopGlue.cpp -o $(OUT)/glue/glue.o
	$(CXX) $(GLUE_FLAGS) -DENKERLI_DPF_PREFIX=swoop -c $(ENKERLI_DPF)/ClapEntry.cpp -o $(OUT)/glue/entry.o
	$(CXX) -shared -o $(OUT)/glue/Swoop.clap $(OUT)/glue/*.o -lpthread -ldl
	$(CXX) $(FLAGS) -O1 -g -DSWOOP_TEST_STUB_PAGE=1 clap_host_test.cpp -o $(OUT)/glue/clap_host_test -ldl -lpthread && $(OUT)/glue/clap_host_test $(OUT)/glue/Swoop.clap

# Swoop MIDI's Mac code path: the same, with ../plugins/SwoopMIDI's DistrhoPluginInfo.h and its own glue prefix.
GLUE_MIDI_FLAGS = $(subst -I../plugins/Swoop,-I../plugins/SwoopMIDI,$(subst SwoopDISTRHO,SwoopMidiDISTRHO,$(GLUE_FLAGS))) -DSWOOP_MIDI_ONLY=1
glue-midi: clap_host_test.cpp ../apple/*.cpp $(ENKERLI_DPF)/* ../plugins/Swoop/* ../plugins/SwoopMIDI/* ../core/*.hpp | $(OUT) $(CLAPH)
	mkdir -p $(OUT)/glue-midi
	$(CXX) $(GLUE_MIDI_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -Dclap_entry=swoopmidi_dpf_clap_entry -c $(DPF)/distrho/DistrhoPluginMain.cpp -o $(OUT)/glue-midi/main.o
	$(CXX) $(GLUE_MIDI_FLAGS) -DDISTRHO_PLUGIN_TARGET_CLAP=1 -include page_stub.hpp -c ../plugins/SwoopMIDI/SwoopMIDIPlugin.cpp -o $(OUT)/glue-midi/plugin.o
	$(CXX) $(GLUE_MIDI_FLAGS) -c ../apple/SwoopMidiGlue.cpp -o $(OUT)/glue-midi/glue.o
	$(CXX) $(GLUE_MIDI_FLAGS) -DENKERLI_DPF_PREFIX=swoopmidi -c $(ENKERLI_DPF)/ClapEntry.cpp -o $(OUT)/glue-midi/entry.o
	$(CXX) -shared -o $(OUT)/glue-midi/SwoopMIDI.clap $(OUT)/glue-midi/*.o -lpthread -ldl
	$(CXX) $(FLAGS) -O1 -g -DSWOOP_TEST_STUB_PAGE=1 clap_host_test.cpp -o $(OUT)/glue-midi/clap_host_test -ldl -lpthread && $(OUT)/glue-midi/clap_host_test $(OUT)/glue-midi/SwoopMIDI.clap
