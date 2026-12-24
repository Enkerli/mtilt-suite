# Exquisite Fingerings for the Cardenza, on CardenzaHAL (CardenzaHAL docs/FIRMWARE-PROJECT.md).
#   idf.py set-target esp32s3 && idf.py build                      # the device: build/exquisite.bin
#   python3 <HAL>/tools/cardenza_web.py build .                    # the browser: build-web/site
cmake_minimum_required(VERSION 3.16)

# CardenzaHAL: this firmware's own submodule components/CardenzaHAL when it has one (as a repository of its own
# would), else Clair's beside it in mtilt-suite (firmware/cardenza-clair/components/CardenzaHAL), shared, not a
# second copy.
if(EXISTS "${CMAKE_CURRENT_LIST_DIR}/components/CardenzaHAL/cardenzaHAL.h")
    set(hal_dir "${CMAKE_CURRENT_LIST_DIR}/components/CardenzaHAL")
else()
    get_filename_component(hal_dir "${CMAKE_CURRENT_LIST_DIR}/../cardenza-clair/components/CardenzaHAL" ABSOLUTE)
    if(NOT EXISTS "${hal_dir}/cardenzaHAL.h")
        message(FATAL_ERROR "CardenzaHAL not found: git submodule update --init firmware/cardenza-clair/components/CardenzaHAL")
    endif()
    set(EXTRA_COMPONENT_DIRS "${hal_dir}")
endif()

set(SDKCONFIG_DEFAULTS "${hal_dir}/board/sdkconfig.defaults;${CMAKE_CURRENT_LIST_DIR}/sdkconfig.defaults")
include($ENV{IDF_PATH}/tools/cmake/project.cmake)
project(exquisite)
