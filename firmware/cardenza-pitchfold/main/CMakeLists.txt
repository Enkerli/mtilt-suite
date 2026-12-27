# Clair's DSP is the suite's own header, packages/clair/cpp/Clair.hpp (CC0), shared with the Clair firmware: the
# firmware builds it from there, not from a copy. PitchFold's engine is components/pitchfold (its own headers).
get_filename_component(clair_cpp "${CMAKE_CURRENT_LIST_DIR}/../../../packages/clair/cpp" ABSOLUTE)

idf_component_register(SRCS "main.cpp" INCLUDE_DIRS "." "${CMAKE_CURRENT_LIST_DIR}/../../shared" "${clair_cpp}" LDFRAGMENTS "linker.lf")

# As the Clair firmware: the synth in float, slow terms every 16 frames, -O3; on the device -fsingle-precision-constant
# and -ffast-math (which also keeps GCC 13.2's internal compiler error away).
target_compile_definitions(${COMPONENT_LIB} PRIVATE CLAIR_REAL=float CLAIR_CONTROL_FRAMES=16)
target_compile_options(${COMPONENT_LIB} PRIVATE -O3 -Wno-format-truncation)   # (names cut to the screen on purpose)
if(NOT CARDENZA_HAL_WEB)
    target_compile_options(${COMPONENT_LIB} PRIVATE -fsingle-precision-constant -ffast-math)
endif()
