# Without REQUIRES, main depends on every component: CardenzaHAL and cushion (Vane's Cushion headers).
idf_component_register(SRCS "main.cpp" "audio.cpp" INCLUDE_DIRS "." "${CMAKE_CURRENT_LIST_DIR}/../../shared" LDFRAGMENTS "linker.lf")

# -O2 and fast math for the audio loops whatever the build's level (Cushion's sums may be reordered: its copy
# already reorders them, and tests/cushion_vs_vane.cpp holds it to Vane's within 1e-4 of the peak).
target_compile_options(${COMPONENT_LIB} PRIVATE -O2 -ffast-math)
