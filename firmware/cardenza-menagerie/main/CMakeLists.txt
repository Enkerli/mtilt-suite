# Menagerie's engines are the suite's own headers, packages/menagerie/cpp (CC0), with Clair's (packages/clair/cpp) for
# the Clair engine: the firmware builds them from there, never from a copy. Fieldwork studies need a study from a
# file, which this first version has no way to bring, so the study engine is left out (MENAGERIE_NO_STUDY).
get_filename_component(suite "${CMAKE_CURRENT_LIST_DIR}/../../.." ABSOLUTE)

idf_component_register(SRCS "main.cpp"
                       INCLUDE_DIRS "." "${suite}/packages/menagerie/cpp" "${suite}/packages/clair/cpp"
                       )

# The ESP32-S3's FPU is single precision: the engines run in float (MENAGERIE_REAL), Clair too (CLAIR_REAL), their
# constants too. Wavetables of 1024 samples a cycle (half the page's), and a 1 s made-here sample, for PSRAM's sake.
target_compile_definitions(${COMPONENT_LIB} PRIVATE MENAGERIE_TABLE_SIZE=1024
                           MENAGERIE_FALLBACK_SECONDS=1 CLAIR_REAL=float CLAIR_CONTROL_FRAMES=16)
target_compile_options(${COMPONENT_LIB} PRIVATE -O3)
if(NOT CARDENZA_HAL_WEB)
    # Float on the device only: the headers mix their real with double literals, which -fsingle-precision-constant
    # makes float here. The browser's build (clang, no such flag) keeps the headers' default, double: the page's own.
    target_compile_definitions(${COMPONENT_LIB} PRIVATE MENAGERIE_REAL=float)
    # As Clair's firmware: -ffast-math avoids GCC 13.2 (xtensa)'s internal error on Clair.hpp at -O2/-O3.
    target_compile_options(${COMPONENT_LIB} PRIVATE -fsingle-precision-constant -ffast-math)
endif()
# Unlike Clair's firmware, the engines run from flash (through the cache), not IRAM: fourteen engines and Clair would
# not fit there. If the screen's DSP figure says a block is too slow, an engine can move to IRAM by itself.
