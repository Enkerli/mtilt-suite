# Swoop for the Cardenza on a computer: the key rows and pads (main/Swoop.hpp) and the charts (main/charts.h, from
# packages/swoop). `make` runs it plain and under ASan/UBSan.
CXX ?= c++
OUT = ../build-host
FLAGS = -std=c++17 -Wall -Wextra -DMENAGERIE_NO_STUDY=1 -I../main -I../../../packages/menagerie/cpp -I../../../packages/clair/cpp -I../../../packages/swoop/cpp
.PHONY: all host host-asan
all: host host-asan
$(OUT):
	mkdir -p $@
host: host_test.cpp ../main/*.hpp ../main/charts.h ../main/charts.cpp | $(OUT)
	$(CXX) $(FLAGS) -O1 $< ../main/charts.cpp -o $(OUT)/$@ && $(OUT)/$@
host-asan: host_test.cpp ../main/*.hpp ../main/charts.h ../main/charts.cpp | $(OUT)
	$(CXX) $(FLAGS) -O1 -g -fsanitize=address,undefined -fno-sanitize-recover $< ../main/charts.cpp -o $(OUT)/$@ && $(OUT)/$@
