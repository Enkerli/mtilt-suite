# Menagerie's engines are the suite's own headers, packages/menagerie/cpp (CC0), with Clair's (packages/clair/cpp) for
# the Clair engine: the firmware builds them from there, never from a copy. The board's layout is Swoop's own model's
# (packages/swoop/cpp/swoop_layout.h), from there too. Fieldwork studies need a study from a
# file, which this first version has no way to bring, so the study engine is left out (MENAGERIE_NO_STUDY).
get_filename_component(suite "${CMAKE_CURRENT_LIST_DIR}/../../.." ABSOLUTE)

if(CARDENZA_HAL_WEB)
    set(menagerie_srcs "main.cpp" "charts.cpp")
else()
    set(menagerie_srcs "main.cpp" "charts.cpp" "fastmath.c")
endif()
idf_component_register(SRCS ${menagerie_srcs}
                       INCLUDE_DIRS "." "${CMAKE_CURRENT_LIST_DIR}/../../shared" "${suite}/packages/menagerie/cpp" "${suite}/packages/clair/cpp"
                                    "${suite}/packages/swoop/cpp"
                       LDFRAGMENTS "linker.lf")

# The ESP32-S3's FPU is single precision: the engines run in float (MENAGERIE_REAL), Clair too (CLAIR_REAL), their
# constants too. Wavetables of 1024 samples a cycle (half the page's), and a 1 s made-here sample, for PSRAM's sake.
target_compile_definitions(${COMPONENT_LIB} PRIVATE MENAGERIE_TABLE_SIZE=1024
                           MENAGERIE_FALLBACK_SECONDS=1 CLAIR_REAL=float CLAIR_CONTROL_FRAMES=16)
target_compile_options(${COMPONENT_LIB} PRIVATE -O3)
# builtinTables() and fallbackSample() are function statics, read for every sample. Thread-safe statics call
# __cxa_guard_acquire (a lock) on every read here, as this target cannot inline the guard's check: that was most of
# what the wavetable engines cost. app_main builds both (mg::prepare()) before the audio task starts, and the
# engines have no other guarded statics, so the guard is not needed.
target_compile_options(${COMPONENT_LIB} PRIVATE $<$<COMPILE_LANGUAGE:CXX>:-fno-threadsafe-statics>)
if(NOT CARDENZA_HAL_WEB)
    # Float on the device only: the headers mix their real with double literals, which -fsingle-precision-constant
    # makes float here. The browser's build (clang, no such flag) keeps the headers' default, double: the page's own.
    target_compile_definitions(${COMPONENT_LIB} PRIVATE MENAGERIE_REAL=float)
    # As Clair's firmware: -ffast-math avoids GCC 13.2 (xtensa)'s internal error on Clair.hpp at -O2/-O3.
    target_compile_options(${COMPONENT_LIB} PRIVATE -fsingle-precision-constant -ffast-math)
    # newlib's sinf, expf, fmodf and the rest are exact and slow: hundreds of cycles, called for every sample. The
    # linker hands every call to fastmath.c's instead (good to about 1e-6): phase distortion, for one, went from
    # 1450 to 740 cycles a voice and sample. fastmath.c checks for NaN and infinity itself, so it keeps IEEE rules.
    set_source_files_properties(fastmath.c PROPERTIES COMPILE_OPTIONS "-fno-fast-math;-O2")
    foreach(fn sinf cosf tanf expf exp2f log2f logf powf tanhf fmodf floorf ceilf)
        target_link_libraries(${COMPONENT_LIB} INTERFACE "-Wl,--wrap=${fn}")
    endforeach()
endif()
# As Clair's firmware, the engines run from IRAM (linker.lf: main.cpp and fastmath.c; the charts stay in flash), not from flash through the 16 KB
# instruction cache that both cores share: about 10% faster.
