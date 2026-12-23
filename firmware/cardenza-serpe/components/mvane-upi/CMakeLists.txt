# UPI, Serpe's rhythm notation: mvane yard's portable C parser and transforms (github.com/Enkerli/mvane-yard,
# core/upi*, GPL-3.0-only), copied as it is. SOURCE.md names the commit. No floating point, no allocation.
idf_component_register(SRCS "upi.c" INCLUDE_DIRS ".")
target_compile_options(${COMPONENT_LIB} PRIVATE -O2)
