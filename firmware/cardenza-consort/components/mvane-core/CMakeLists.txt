# The arranger, the recorder, adaptive intonation and the chord builder: mvane yard's portable C core
# (github.com/Enkerli/mvane-yard, core/, GPL-3.0-only), copied as it is. SOURCE.md names the commit.
# Built without fast math: its float costs are checked against the suite's engine, ties included.
idf_component_register(SRCS "arrange.c" "arrtake.c" "rec.c" "intone.c" "chords.c" INCLUDE_DIRS ".")
target_compile_options(${COMPONENT_LIB} PRIVATE -O2)
