#!/usr/bin/make -f
# Progression Studio on DPF (Linux). `make` builds bin/: ProgressionStudio (JACK), ProgressionStudio.lv2,
# .clap and .vst3; `make test` runs the core tests and a CLAP host test;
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
	$(MAKE) all -C plugins/ProgressionStudio

ifneq ($(CROSS_COMPILING),true)
gen: plugins $(DPF)/utils/lv2_ttl_generator
	@cd $(CURDIR) && $(abspath $(DPF))/utils/generate-ttl.sh
$(DPF)/utils/lv2_ttl_generator:
	$(MAKE) -C $(DPF)/utils/lv2-ttl-generator
else
gen:
endif

# The page: apps/progression-studio, one file.
page:
	node WebUI/build.mjs

# The plugin without DPF (plain, ASan, TSan), then the built CLAP through a minimal host. The page's tests run
# with the suite's (npx vitest run apps/progression-studio).
test:
	$(MAKE) -C tests all clap

install: all
	mkdir -p ~/.lv2 ~/.clap ~/.vst3
	rm -rf ~/.lv2/ProgressionStudio.lv2 ~/.clap/ProgressionStudio.clap ~/.vst3/ProgressionStudio.vst3
	cp -r bin/ProgressionStudio.lv2 ~/.lv2/
	cp -r bin/ProgressionStudio.clap ~/.clap/
	cp -r bin/ProgressionStudio.vst3 ~/.vst3/

clean:
	$(MAKE) clean -C plugins/ProgressionStudio
	rm -rf bin build

.PHONY: all dgl plugins gen page test install clean
