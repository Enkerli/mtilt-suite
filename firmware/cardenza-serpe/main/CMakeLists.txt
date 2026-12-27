# The drums are the suite's own synth, packages/drumsynth/cpp/DrumSynth.hpp (CC0, checked against the JS voices): the
# firmware builds it from there, not from a copy. UPI is components/mvane-upi (GPL-3.0).
get_filename_component(drumsynth_cpp "${CMAKE_CURRENT_LIST_DIR}/../../../packages/drumsynth/cpp" ABSOLUTE)

idf_component_register(SRCS "main.cpp" INCLUDE_DIRS "." "${CMAKE_CURRENT_LIST_DIR}/../../shared" "${drumsynth_cpp}" LDFRAGMENTS "linker.lf")

# Single precision and a table sine on the ESP32-S3 (its FPU has no double), in the browser too, so both sound alike.
target_compile_definitions(${COMPONENT_LIB} PRIVATE DRUMSYNTH_REAL=float DRUMSYNTH_TABLE_SINE)
target_compile_options(${COMPONENT_LIB} PRIVATE -O2)
if(NOT CARDENZA_HAL_WEB)
    target_compile_options(${COMPONENT_LIB} PRIVATE -fsingle-precision-constant)
endif()
