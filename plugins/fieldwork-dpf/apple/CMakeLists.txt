# Fieldwork on Apple platforms (the Take Player's apple/CMakeLists.txt, itself GloriArp's, renamed):
# DPF's CLAP (the MIDI and the state, without DPF's UI), a window of our own (FieldworkGlue.cpp on enkerli-dpf's glue,
# plugins/Fieldwork/FieldworkPageApple.mm), and clap-wrapper for the formats, as Consort's
# apple/CMakeLists.txt does:
#   macOS:  CLAP, VST3, AUv2 (an instrument, aumu, with MIDI out), and Fieldwork.app
#   iPadOS: the AUv3, in an app that is also a standalone Fieldwork (-G Xcode)
#
#   cmake -S apple -B build-mac -DCMAKE_BUILD_TYPE=Release && cmake --build build-mac --config Release
#   cmake -S apple -B build-ios -G Xcode -DCMAKE_SYSTEM_NAME=iOS -DFIELDWORK_IOS_TEAM=XXXXXXXXXX
#   cmake --build build-ios --config Release -- -allowProvisioningUpdates
#   (or apple/build.sh, apple/build.sh --ios)
#
# The page is WebUI/index.html (page/, built by WebUI/build.mjs), committed.
# DPF is Consort's (../consort-dpf/dpf, a submodule). clap-wrapper comes from
# a checkout beside music-suite, else is fetched (its `next`), as for Consort.

cmake_minimum_required(VERSION 3.21)

if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(CMAKE_OSX_DEPLOYMENT_TARGET "16.0" CACHE STRING "iPadOS version")
else()
    set(CMAKE_OSX_DEPLOYMENT_TARGET "11.0" CACHE STRING "macOS version")
endif()

project(Fieldwork VERSION 0.2.0 LANGUAGES C CXX OBJC OBJCXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

get_filename_component(FIELDWORK_ROOT "${CMAKE_CURRENT_SOURCE_DIR}/.." ABSOLUTE)
get_filename_component(SUITE_ROOT "${FIELDWORK_ROOT}/../.." ABSOLUTE)
set(CONSORT_ROOT "${SUITE_ROOT}/plugins/consort-dpf")
set(DPF "${CONSORT_ROOT}/dpf")
set(FIELDWORK_SRC "${FIELDWORK_ROOT}/plugins/Fieldwork")

option(FIELDWORK_INSTALL "Copy the macOS plug-ins into ~/Library/Audio/Plug-Ins" ON)
set(FIELDWORK_IOS_TEAM "" CACHE STRING "Apple team that signs the iPad app")
set(FIELDWORK_BUNDLE_ID "com.enkerli.fieldwork")

if(NOT EXISTS "${DPF}/distrho/DistrhoPluginMain.cpp")
    message(FATAL_ERROR "DPF not found at ${DPF}: git submodule update --init --recursive plugins/consort-dpf/dpf")
endif()

# ── enkerli-dpf: the glue, entry, scene and page helpers the DPF plugins share
include("${SUITE_ROOT}/plugins/enkerli-dpf/apple/EnkerliDpf.cmake")

# ── The suite library's App Group (iPadOS): the app and its AUv3 share the
# suite's library folder with the other suite apps (ENKERLI_APP_GROUP).
include("${SUITE_ROOT}/packages/library/native/SuiteAppGroup.cmake")

# ── clap-wrapper ─────────────────────────────────────────────────────────────
set(CLAP_WRAPPER_DOWNLOAD_DEPENDENCIES TRUE CACHE BOOL "")
if(EXISTS "${SUITE_ROOT}/../clap-wrapper/CMakeLists.txt")
    add_subdirectory("${SUITE_ROOT}/../clap-wrapper" clap-wrapper)
else()
    include(FetchContent)
    FetchContent_Declare(clap-wrapper GIT_REPOSITORY https://github.com/free-audio/clap-wrapper GIT_TAG next)
    FetchContent_MakeAvailable(clap-wrapper)
    # No audio ports on the Mac, as GloriArp: GloriArp's script lets the app open the
    # output device all the same. A checkout beside mtilt-suite is left as it is.
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${SUITE_ROOT}/plugins/gloriarp-dpf/apple/clap-wrapper-note-effect.cmake")
    # MIDI passes through: this keeps Fieldwork.app from hearing a port it plays to,
    # which would loop every message back into itself (Consort.app's script).
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${SUITE_ROOT}/plugins/consort-dpf/apple/clap-wrapper-no-feedback.cmake")
endif()

# ── The page, built in ───────────────────────────────────────────────────────
set(FIELDWORK_PAGE "${FIELDWORK_ROOT}/WebUI/index.html")
if(NOT EXISTS "${FIELDWORK_PAGE}")
    message(FATAL_ERROR "Fieldwork's page not found at ${FIELDWORK_PAGE} (node plugins/fieldwork-dpf/WebUI/build.mjs makes it)")
endif()
enkerli_dpf_embed_page(fieldwork "${FIELDWORK_PAGE}" FIELDWORK_PAGE_C)   # fieldwork_page_html[]
enkerli_dpf_entry_source(fieldwork FIELDWORK_ENTRY)                      # exports clap_entry

# ── The plugin: DPF's CLAP and the window ────────────────────────────────────
add_library(fieldwork-impl STATIC
    "${DPF}/distrho/DistrhoPluginMain.cpp"
    "${FIELDWORK_SRC}/FieldworkPlugin.cpp"
    "${FIELDWORK_SRC}/FieldworkPageApple.mm"
    FieldworkGlue.cpp
    "${FIELDWORK_PAGE_C}")
# Consort's page class (ConsortPageApple.hpp) is included by its path, so no
# folder of Consort's is searched (its DistrhoPluginInfo.h must not be found).
target_include_directories(fieldwork-impl PRIVATE "${FIELDWORK_SRC}" "${DPF}/distrho")
# DISTRHO_NAMESPACE: DPF's C++ under a name of Fieldwork's own, so nothing of it
# can be taken for Consort's when both are loaded in one host.
target_compile_definitions(fieldwork-impl PRIVATE FIELDWORK_APPLE=1 DISTRHO_PLUGIN_TARGET_CLAP=1
    DISTRHO_NAMESPACE=FieldworkDISTRHO)
# DPF's entry, renamed (fieldwork_dpf_clap_entry): FieldworkGlue.cpp wraps it, and
# the entry from enkerli_dpf_entry_source is the one exported.
enkerli_dpf_glue(fieldwork-impl fieldwork "${DPF}")
set_source_files_properties("${FIELDWORK_SRC}/FieldworkPageApple.mm" PROPERTIES COMPILE_OPTIONS "-fobjc-arc")
target_link_libraries(fieldwork-impl PUBLIC clap clap-wrapper-extensions
    "-framework Foundation" "-framework WebKit" "-framework UniformTypeIdentifiers")
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    target_link_libraries(fieldwork-impl PUBLIC "-framework UIKit")
    set(FIELDWORK_FORMATS CLAP AUV3)
    set(FIELDWORK_INSTALL OFF)   # the iPad gets the app (fieldwork_ios_host), not a Plug-Ins folder
else()
    target_link_libraries(fieldwork-impl PUBLIC "-framework AppKit")
    set(FIELDWORK_FORMATS CLAP VST3 AUV2)
endif()

# ── The Mac app: Fieldwork without a DAW ─────────────────────────────────────
# clap-wrapper's standalone around the same CLAP: a window with the page, which
# plays its study through the computer's output itself. Its icon
# is Resources/icon.png, made into an .icns here with macOS's own sips and
# iconutil, as for Consort.app.
set(FIELDWORK_STANDALONE "")
set(FIELDWORK_ICNS "")
if(NOT CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(FIELDWORK_STANDALONE STANDALONE_CONFIGURATIONS standalone "Fieldwork" "com.enkerli.fieldwork")
    set(_iconset "${CMAKE_CURRENT_BINARY_DIR}/Fieldwork.iconset")
    set(FIELDWORK_ICNS "${CMAKE_CURRENT_BINARY_DIR}/Fieldwork.icns")
    file(MAKE_DIRECTORY "${_iconset}")
    foreach(_px 16 32 128 256 512)
        math(EXPR _px2 "${_px} * 2")
        execute_process(COMMAND sips -z ${_px} ${_px} "${FIELDWORK_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}.png" OUTPUT_QUIET ERROR_QUIET)
        execute_process(COMMAND sips -z ${_px2} ${_px2} "${FIELDWORK_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}@2x.png" OUTPUT_QUIET ERROR_QUIET)
    endforeach()
    execute_process(COMMAND iconutil -c icns "${_iconset}" -o "${FIELDWORK_ICNS}" RESULT_VARIABLE _icns_failed)
    if(_icns_failed OR NOT EXISTS "${FIELDWORK_ICNS}")
        message(WARNING "Fieldwork.icns not made (sips or iconutil failed): the Mac app gets the default icon")
        set(FIELDWORK_ICNS "")
    endif()
endif()

make_clapfirst_plugins(
    TARGET_NAME fieldwork
    IMPL_TARGET fieldwork-impl
    OUTPUT_NAME "Fieldwork"
    ENTRY_SOURCE "${FIELDWORK_ENTRY}"
    BUNDLE_IDENTIFIER "${FIELDWORK_BUNDLE_ID}"
    BUNDLE_VERSION ${PROJECT_VERSION}
    COPY_AFTER_BUILD ${FIELDWORK_INSTALL}
    PLUGIN_FORMATS ${FIELDWORK_FORMATS}
    AUV2_MANUFACTURER_NAME "Enkerli"
    AUV2_MANUFACTURER_CODE "Enke"
    AUV2_SUBTYPE_CODE "Fldw"
    AUV2_INSTRUMENT_TYPE "aumu"   # an instrument: the study's sound into the host
    STANDALONE_MACOS_ICON "${FIELDWORK_ICNS}"
    STANDALONE_WINDOW_SIZE "900x720"   # the page's own size (FieldworkGlue.cpp)
    ${FIELDWORK_STANDALONE})

# clap-wrapper copies the icon into the app as Resources/Icon.icns but leaves
# CFBundleIconFile empty, so Finder would show a blank app: name the icon, then
# sign the bundle again (ad hoc; the suite installer signs it properly).
if(TARGET fieldwork_standalone AND FIELDWORK_ICNS)
    add_custom_command(TARGET fieldwork_standalone POST_BUILD
        COMMAND /usr/libexec/PlistBuddy -c "Set :CFBundleIconFile Icon" "$<TARGET_BUNDLE_DIR:fieldwork_standalone>/Contents/Info.plist"
        COMMAND codesign --force --sign - "$<TARGET_BUNDLE_DIR:fieldwork_standalone>"
        VERBATIM)
endif()

# ── The iPad's app: holds the AUv3, and is a standalone Fieldwork ────────────
# The Take Player's, with Fieldwork's names. With the suite's App Group the app
# and its AUv3 share the suite library (where studies are kept) with the other apps;
# without it, each keeps its own.
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    add_executable(fieldwork_ios_host)
    # FieldworkSceneDelegate (enkerli-dpf): iPadOS 27 stops apps without a scene at launch.
    target_sources(fieldwork_ios_host PRIVATE "${FIELDWORK_ENTRY}")
    enkerli_dpf_ios_scene(fieldwork_ios_host FieldworkSceneDelegate FIELDWORK_SCENE_PLIST)
    target_link_libraries(fieldwork_ios_host PRIVATE fieldwork-impl)
    target_add_auv3_standalone_ios_wrapper(
        TARGET fieldwork_ios_host
        AUV3_TARGET fieldwork_auv3
        OUTPUT_NAME "Fieldwork"
        BUNDLE_IDENTIFIER "${FIELDWORK_BUNDLE_ID}"
        BUNDLE_VERSION ${PROJECT_VERSION}
        AU_TYPE "aumu"
        AU_SUBTYPE "Fldw"
        AU_MANUFACTURER "Enke"
        DEVELOPMENT_TEAM "${FIELDWORK_IOS_TEAM}"
        ICON_ASSET_CATALOG "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets"   # Resources/icon.png
        EXTRA_INFO_PLIST_ENTRIES "${FIELDWORK_SCENE_PLIST}${ENKERLI_SUITE_ICLOUD_PLIST}")
    # The AUv3 shows Fieldwork's icon too (in AUM and other hosts), as the app does.
    target_sources(fieldwork_auv3 PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets")
    set_target_properties(fieldwork_auv3 PROPERTIES XCODE_ATTRIBUTE_ASSETCATALOG_COMPILER_APPICON_NAME "AppIcon")
endif()
# The library code is in every build; the App Group only on the iPad.
enkerli_suite_app_group(fieldwork-impl fieldwork_ios_host fieldwork_auv3)
