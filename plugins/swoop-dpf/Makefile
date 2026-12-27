#!/usr/bin/make -f
# Swoop on DPF (Linux). `make` builds bin/: Swoop (JACK), Swoop.lv2,
# .clap and .vst3, and the same for Swoop MIDI, the MIDI-effect version
# (SwoopMIDI, SwoopMIDI.lv2, .clap, .vst3); `make test` runs the core tests and
# a CLAP host test of each;
# `make page` rebuilds WebUI/index.html (committed, like Consort's);
# `make install` copies the plug-ins into ~/.lv2, ~/.clap and ~/.vst3.
#
# DPF is Consort's (../consort-dpf/dpf, a submodule, with its patches), and
# the shared glue and DPF fixes are enkerli-dpf's (also a submodule):
#   git submodule update --init --recursive plugins/consort-dpf/dpf plugins/enkerli-dpf

CONSORT = ../consort-dpf
DPF = $(CONSORT)/dpf

include $(DPF)/Makefile.base.mk

all: dgl plugins gen

# DPF at Consort's pin, with Consort's patches, built with the web view.
dgl:
	$(MAKE) -C $(CONSORT) dgl

plugins: dgl
	$(MAKE) all -C plugins/Swoop
	$(MAKE) all -C plugins/SwoopMIDI

ifneq ($(CROSS_COMPILING),true)
gen: plugins $(DPF)/utils/lv2_ttl_generator
	@cd $(CURDIR) && $(abspath $(DPF))/utils/generate-ttl.sh
$(DPF)/utils/lv2_ttl_generator:
	$(MAKE) -C $(DPF)/utils/lv2-ttl-generator
else
gen:
endif

# The page: apps/swoop's page with page/'s shell bridge, one file.
page:
	node WebUI/build.mjs

# The core (plain, ASan, TSan), then the built CLAP through a minimal host.
# The page's tests run with the suite's (npx vitest run plugins/swoop-dpf).
test:
	$(MAKE) -C tests all clap

install: all
	mkdir -p ~/.lv2 ~/.clap ~/.vst3
	rm -rf ~/.lv2/Swoop.lv2 ~/.clap/Swoop.clap ~/.vst3/Swoop.vst3
	rm -rf ~/.lv2/SwoopMIDI.lv2 ~/.clap/SwoopMIDI.clap ~/.vst3/SwoopMIDI.vst3
	cp -r bin/Swoop.lv2 bin/SwoopMIDI.lv2 ~/.lv2/
	cp -r bin/Swoop.clap bin/SwoopMIDI.clap ~/.clap/
	cp -r bin/Swoop.vst3 bin/SwoopMIDI.vst3 ~/.vst3/

clean:
	$(MAKE) clean -C plugins/Swoop
	$(MAKE) clean -C plugins/SwoopMIDI
	rm -rf bin build

.PHONY: all dgl plugins gen page test install clean
