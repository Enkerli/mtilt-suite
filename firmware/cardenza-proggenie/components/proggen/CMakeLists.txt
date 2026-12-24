# ProgGenie's generator: the suite's own header, packages/proggen/cpp (CC0, checked against the JS), built from there,
# not from a copy. In double and without -fsingle-precision-constant (the walk must match the JS); its 250 KB of
# tables stay in flash (main's linker fragment puts only libmain in IRAM).
get_filename_component(proggen_cpp "${CMAKE_CURRENT_LIST_DIR}/../../../../packages/proggen/cpp" ABSOLUTE)

idf_component_register(SRCS "genie.cpp" INCLUDE_DIRS "." PRIV_INCLUDE_DIRS "${proggen_cpp}")
target_compile_options(${COMPONENT_LIB} PRIVATE -O2)
