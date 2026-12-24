# Without REQUIRES, main depends on every component: CardenzaHAL and windcore (Vane's WindCore headers).
idf_component_register(SRCS "main.cpp" "audio.cpp" INCLUDE_DIRS "." "${CMAKE_CURRENT_LIST_DIR}/../../shared" LDFRAGMENTS "linker.lf")

# WindCore in float on the ESP32-S3 (its FPU is single precision), control terms every 128 internal steps, the
# embouchure term at the control rate: components/windcore/WindCore.h, which defaults to all three.
# -O2 and fast math for the audio loop whatever the build's level (reciprocals for the step's divisions).
target_compile_options(${COMPONENT_LIB} PRIVATE -O2 -ffast-math)
