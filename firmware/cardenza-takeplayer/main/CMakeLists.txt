# Clair's DSP is the suite's own header, packages/clair/cpp/Clair.hpp; the take reader the Take Player plugin's
# plugins/takeplayer-dpf/core/TakeFile.hpp (on consort-dpf/core/Json.hpp) (all CC0): the firmware builds them from
# there, not from copies. builtin_takes.bin is the suite's sample takes (tools/pack_takes.py).
get_filename_component(clair_cpp "${CMAKE_CURRENT_LIST_DIR}/../../../packages/clair/cpp" ABSOLUTE)
get_filename_component(takes_cpp "${CMAKE_CURRENT_LIST_DIR}/../../../plugins/takeplayer-dpf/core" ABSOLUTE)

idf_component_register(SRCS "main.cpp" "audio.cpp" INCLUDE_DIRS "." "${CMAKE_CURRENT_LIST_DIR}/../../shared" "${clair_cpp}" "${takes_cpp}"
                       EMBED_FILES "builtin_takes.bin" LDFRAGMENTS "linker.lf")

# Clair as its firmware builds it: in float, slow terms every 16 frames (both files see the same definitions).
target_compile_definitions(${COMPONENT_LIB} PRIVATE CLAIR_REAL=float CLAIR_CONTROL_FRAMES=16)

# The audio task alone gets Clair's flags: -O3, and on the device -fsingle-precision-constant and -ffast-math (which
# also keeps GCC 13.2's internal compiler error away). main.cpp reads takes in standard maths, as the pages do (the
# MIDI's times in double). No guards on the audio task's statics.
set(audio_options "-O3;-fno-threadsafe-statics")
if(NOT CARDENZA_HAL_WEB)
    list(APPEND audio_options "-fsingle-precision-constant" "-ffast-math")
endif()
set_source_files_properties("audio.cpp" PROPERTIES COMPILE_OPTIONS "${audio_options}")
set_source_files_properties("main.cpp" PROPERTIES COMPILE_OPTIONS "-O2")
