#!/usr/bin/make -f
# Swoop MIDI (Swoop as a MIDI effect) as a DPF plugin: LV2, CLAP, VST3 and a JACK standalone (Linux). Swoop's own
# sources (../Swoop) built with this folder's DistrhoPluginInfo.h, against Consort's DPF as Swoop is.

NAME = SwoopMIDI

FILES_DSP = SwoopMIDIPlugin.cpp
FILES_UI  = SwoopMIDIUI.cpp

DPF_TARGET_DIR = ../../bin
DPF_BUILD_DIR = ../../build/$(NAME)

CLAP_BUNDLE = true
UI_TYPE = webview
include ../../../consort-dpf/dpf/Makefile.plugins.mk

BUILD_CXX_FLAGS += -std=gnu++17 -Wno-unused-parameter

TARGETS += jack
ifneq ($(WINDOWS),true)
TARGETS += lv2
endif
TARGETS += vst3
TARGETS += clap

# The page: Swoop's (WebUI/index.html); it learns it is Swoop MIDI from the plugin (swoopSession's midiOnly).
PAGE = ../../WebUI/index.html

clapfiles += $(TARGET_DIR)/$(NAME).clap/resources/index.html
# the JACK app finds its page beside it, in resources/: the same page as Swoop.app's, so one file serves both
jackfiles += $(TARGET_DIR)/resources/index.html
lv2files  += $(TARGET_DIR)/$(NAME).lv2/resources/index.html
vst3files += $(TARGET_DIR)/$(NAME).vst3/Contents/Resources/index.html

ifeq ($(WINDOWS),true)
lv2files =
LINK_FLAGS += -lcomdlg32
endif

all: $(TARGETS) $(jackfiles) $(clapfiles) $(lv2files) $(vst3files)

%/index.html: $(PAGE)
	-@mkdir -p "$(dir $(abspath $@))"
	install -m 644 $< $(abspath $@)
