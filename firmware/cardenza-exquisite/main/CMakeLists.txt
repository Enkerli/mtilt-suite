# Clair's DSP is the suite's own header, packages/clair/cpp/Clair.hpp; the fingerings apps/exquisite-fingerings/cpp/
# Fingerings.hpp; the chord reader packages/learner/cpp/Learner.hpp (all CC0): the firmware builds them from there,
# not from copies.
get_filename_component(clair_cpp "${CMAKE_CURRENT_LIST_DIR}/../../../packages/clair/cpp" ABSOLUTE)
get_filename_component(learner_cpp "${CMAKE_CURRENT_LIST_DIR}/../../../packages/learner/cpp" ABSOLUTE)
get_filename_component(fingerings_cpp "${CMAKE_CURRENT_LIST_DIR}/../../../apps/exquisite-fingerings/cpp" ABSOLUTE)

idf_component_register(SRCS "main.cpp" "audio.cpp" INCLUDE_DIRS "." "${CMAKE_CURRENT_LIST_DIR}/../../shared" "${clair_cpp}" "${learner_cpp}" "${fingerings_cpp}"
                       LDFRAGMENTS "linker.lf")

# Clair as its firmware builds it: in float, slow terms every 16 frames (both files see the same definitions).
target_compile_definitions(${COMPONENT_LIB} PRIVATE CLAIR_REAL=float CLAIR_CONTROL_FRAMES=16)

# The audio task alone gets Clair's flags: -O3, and on the device -fsingle-precision-constant and -ffast-math (which
# also keeps GCC 13.2's internal compiler error away). Never main.cpp: the fingerings score in double against the
# app's limits, so it keeps standard maths. No guards on the audio task's statics.
set(audio_options "-O3;-fno-threadsafe-statics")
if(NOT CARDENZA_HAL_WEB)
    list(APPEND audio_options "-fsingle-precision-constant" "-ffast-math")
endif()
set_source_files_properties("audio.cpp" PROPERTIES COMPILE_OPTIONS "${audio_options}")
set_source_files_properties("main.cpp" PROPERTIES COMPILE_OPTIONS "-O2")
