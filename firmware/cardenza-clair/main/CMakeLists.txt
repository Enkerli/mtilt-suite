# Clair's DSP is the suite's own header, packages/clair/cpp/Clair.hpp (CC0), shared with GloriArp and Twirl: the
# firmware builds it from there, not from a copy.
get_filename_component(clair_cpp "${CMAKE_CURRENT_LIST_DIR}/../../../packages/clair/cpp" ABSOLUTE)

# Without REQUIRES, main depends on every component, CardenzaHAL included (whatever its folder is called).
idf_component_register(SRCS "main.cpp" INCLUDE_DIRS "." "${CMAKE_CURRENT_LIST_DIR}/../../shared" "${clair_cpp}" LDFRAGMENTS "linker.lf")

# The ESP32-S3's FPU is single precision: the synth runs in float, its constants too (GCC; the web build's clang
# keeps double constants, which WebAssembly runs natively). -O2 for the audio loop whatever the build's level.
# Slow terms every 16 frames (0.36 ms), ramped: Clair.hpp's CLAIR_CONTROL_FRAMES. The board and the browser alike.
target_compile_definitions(${COMPONENT_LIB} PRIVATE CLAIR_REAL=float CLAIR_CONTROL_FRAMES=16)
target_compile_options(${COMPONENT_LIB} PRIVATE -O3)
if(NOT CARDENZA_HAL_WEB)
    # -ffast-math too: ESP-IDF 5.3.5's GCC 13.2 (xtensa) stops with an internal compiler error on Clair.hpp's
    # renderSpan at -O2 with -fsingle-precision-constant alone; fast math (reciprocals for the voice loop's
    # divisions) avoids it, and Clair's patches are always finite.
    target_compile_options(${COMPONENT_LIB} PRIVATE -fsingle-precision-constant -ffast-math)
endif()
