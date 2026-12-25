# Practise on Apple platforms (the Take Player's apple/CMakeLists.txt, itself GloriArp's, renamed):
# DPF's CLAP (the MIDI and the state, without DPF's UI), a window of our own (PractiseGlue.cpp on enkerli-dpf's glue,
# plugins/Practise/PractisePageApple.mm), and clap-wrapper for the formats, as Consort's
# apple/CMakeLists.txt does:
#   macOS:  CLAP, VST3, AUv2 (an instrument, aumu, with MIDI out), and Practise.app
#   iPadOS: the AUv3, in an app that is also a standalone Practise (-G Xcode)
#
#   cmake -S apple -B build-mac -DCMAKE_BUILD_TYPE=Release && cmake --build build-mac --config Release
#   cmake -S apple -B build-ios -G Xcode -DCMAKE_SYSTEM_NAME=iOS -DPRACTISE_IOS_TEAM=XXXXXXXXXX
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

project(Practise VERSION 0.2.0 LANGUAGES C CXX OBJC OBJCXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

get_filename_component(PRACTISE_ROOT "${CMAKE_CURRENT_SOURCE_DIR}/.." ABSOLUTE)
get_filename_component(SUITE_ROOT "${PRACTISE_ROOT}/../.." ABSOLUTE)
set(CONSORT_ROOT "${SUITE_ROOT}/plugins/consort-dpf")
set(DPF "${CONSORT_ROOT}/dpf")
set(PRACTISE_SRC "${PRACTISE_ROOT}/plugins/Practise")

option(PRACTISE_INSTALL "Copy the macOS plug-ins into ~/Library/Audio/Plug-Ins" ON)
set(PRACTISE_IOS_TEAM "" CACHE STRING "Apple team that signs the iPad app")
set(PRACTISE_BUNDLE_ID "com.enkerli.practise")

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
    # MIDI passes through: this keeps Practise.app from hearing a port it plays to,
    # which would loop every message back into itself (Consort.app's script).
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${SUITE_ROOT}/plugins/consort-dpf/apple/clap-wrapper-no-feedback.cmake")
endif()

# ── The page, built in ───────────────────────────────────────────────────────
set(PRACTISE_PAGE "${PRACTISE_ROOT}/WebUI/index.html")
if(NOT EXISTS "${PRACTISE_PAGE}")
    message(FATAL_ERROR "Practise's page not found at ${PRACTISE_PAGE} (node plugins/practise-dpf/WebUI/build.mjs makes it)")
endif()
enkerli_dpf_embed_page(practise "${PRACTISE_PAGE}" PRACTISE_PAGE_C)   # practise_page_html[]
enkerli_dpf_entry_source(practise PRACTISE_ENTRY)                      # exports clap_entry

# ── The plugin: DPF's CLAP and the window ────────────────────────────────────
add_library(practise-impl STATIC
    "${DPF}/distrho/DistrhoPluginMain.cpp"
    "${PRACTISE_SRC}/PractisePlugin.cpp"
    "${PRACTISE_SRC}/PractisePageApple.mm"
    PractiseGlue.cpp
    "${PRACTISE_PAGE_C}")
# Consort's page class (ConsortPageApple.hpp) is included by its path, so no
# folder of Consort's is searched (its DistrhoPluginInfo.h must not be found).
target_include_directories(practise-impl PRIVATE "${PRACTISE_SRC}" "${DPF}/distrho")
# DISTRHO_NAMESPACE: DPF's C++ under a name of Practise's own, so nothing of it
# can be taken for Consort's when both are loaded in one host.
target_compile_definitions(practise-impl PRIVATE PRACTISE_APPLE=1 DISTRHO_PLUGIN_TARGET_CLAP=1
    DISTRHO_NAMESPACE=PractiseDISTRHO)
# DPF's entry, renamed (practise_dpf_clap_entry): PractiseGlue.cpp wraps it, and
# the entry from enkerli_dpf_entry_source is the one exported.
enkerli_dpf_glue(practise-impl practise "${DPF}")
set_source_files_properties("${PRACTISE_SRC}/PractisePageApple.mm" PROPERTIES COMPILE_OPTIONS "-fobjc-arc")
target_link_libraries(practise-impl PUBLIC clap clap-wrapper-extensions
    "-framework Foundation" "-framework WebKit" "-framework UniformTypeIdentifiers")
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    target_link_libraries(practise-impl PUBLIC "-framework UIKit")
    set(PRACTISE_FORMATS CLAP AUV3)
    set(PRACTISE_INSTALL OFF)   # the iPad gets the app (practise_ios_host), not a Plug-Ins folder
else()
    target_link_libraries(practise-impl PUBLIC "-framework AppKit")
    set(PRACTISE_FORMATS CLAP VST3 AUV2)
endif()

# ── The Mac app: Practise without a DAW ──────────────────────────────────────────
# clap-wrapper's standalone around the same CLAP: a window with the page, which
# hears the computer's MIDI inputs and plays through its output itself. Its icon
# is Resources/icon.png, made into an .icns here with macOS's own sips and
# iconutil, as for Consort.app.
set(PRACTISE_STANDALONE "")
set(PRACTISE_ICNS "")
if(NOT CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(PRACTISE_STANDALONE STANDALONE_CONFIGURATIONS standalone "Practise" "com.enkerli.practise")
    set(_iconset "${CMAKE_CURRENT_BINARY_DIR}/Practise.iconset")
    set(PRACTISE_ICNS "${CMAKE_CURRENT_BINARY_DIR}/Practise.icns")
    file(MAKE_DIRECTORY "${_iconset}")
    foreach(_px 16 32 128 256 512)
        math(EXPR _px2 "${_px} * 2")
        execute_process(COMMAND sips -z ${_px} ${_px} "${PRACTISE_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}.png" OUTPUT_QUIET ERROR_QUIET)
        execute_process(COMMAND sips -z ${_px2} ${_px2} "${PRACTISE_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}@2x.png" OUTPUT_QUIET ERROR_QUIET)
    endforeach()
    execute_process(COMMAND iconutil -c icns "${_iconset}" -o "${PRACTISE_ICNS}" RESULT_VARIABLE _icns_failed)
    if(_icns_failed OR NOT EXISTS "${PRACTISE_ICNS}")
        message(WARNING "Practise.icns not made (sips or iconutil failed): the Mac app gets the default icon")
        set(PRACTISE_ICNS "")
    endif()
endif()

make_clapfirst_plugins(
    TARGET_NAME practise
    IMPL_TARGET practise-impl
    OUTPUT_NAME "Practise"
    ENTRY_SOURCE "${PRACTISE_ENTRY}"
    BUNDLE_IDENTIFIER "${PRACTISE_BUNDLE_ID}"
    BUNDLE_VERSION ${PROJECT_VERSION}
    COPY_AFTER_BUILD ${PRACTISE_INSTALL}
    PLUGIN_FORMATS ${PRACTISE_FORMATS}
    AUV2_MANUFACTURER_NAME "Enkerli"
    AUV2_MANUFACTURER_CODE "Enke"
    AUV2_SUBTYPE_CODE "Prct"
    AUV2_INSTRUMENT_TYPE "aumu"   # an instrument: a track that hears MIDI, MIDI through to its MIDI out
    STANDALONE_MACOS_ICON "${PRACTISE_ICNS}"
    STANDALONE_WINDOW_SIZE "900x720"   # the page's own size (PractiseGlue.cpp)
    ${PRACTISE_STANDALONE})

# clap-wrapper copies the icon into the app as Resources/Icon.icns but leaves
# CFBundleIconFile empty, so Finder would show a blank app: name the icon, then
# sign the bundle again (ad hoc; the suite installer signs it properly).
if(TARGET practise_standalone AND PRACTISE_ICNS)
    add_custom_command(TARGET practise_standalone POST_BUILD
        COMMAND /usr/libexec/PlistBuddy -c "Set :CFBundleIconFile Icon" "$<TARGET_BUNDLE_DIR:practise_standalone>/Contents/Info.plist"
        COMMAND codesign --force --sign - "$<TARGET_BUNDLE_DIR:practise_standalone>"
        VERBATIM)
endif()

# ── The iPad's app: holds the AUv3, and is a standalone Practise ────────────────
# The Take Player's, with Practise's names. With the suite's App Group the app
# and its AUv3 share the suite library and <group>/Takes with the other apps
# (the takes to start from, a practice kept as a take, GloriArp's models);
# without it, each reads only its own sandbox, where no other piece's takes are.
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    add_executable(practise_ios_host)
    # PractiseSceneDelegate (enkerli-dpf): iPadOS 27 stops apps without a scene at launch.
    target_sources(practise_ios_host PRIVATE "${PRACTISE_ENTRY}")
    enkerli_dpf_ios_scene(practise_ios_host PractiseSceneDelegate PRACTISE_SCENE_PLIST)
    target_link_libraries(practise_ios_host PRIVATE practise-impl)
    target_add_auv3_standalone_ios_wrapper(
        TARGET practise_ios_host
        AUV3_TARGET practise_auv3
        OUTPUT_NAME "Practise"
        BUNDLE_IDENTIFIER "${PRACTISE_BUNDLE_ID}"
        BUNDLE_VERSION ${PROJECT_VERSION}
        AU_TYPE "aumu"
        AU_SUBTYPE "Prct"
        AU_MANUFACTURER "Enke"
        DEVELOPMENT_TEAM "${PRACTISE_IOS_TEAM}"
        ICON_ASSET_CATALOG "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets"   # Resources/icon.png
        EXTRA_INFO_PLIST_ENTRIES "${PRACTISE_SCENE_PLIST}${ENKERLI_SUITE_ICLOUD_PLIST}")
    # The AUv3 shows Practise's icon too (in AUM and other hosts), as the app does.
    target_sources(practise_auv3 PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets")
    set_target_properties(practise_auv3 PROPERTIES XCODE_ATTRIBUTE_ASSETCATALOG_COMPILER_APPICON_NAME "AppIcon")
endif()
# The library code is in every build; the App Group only on the iPad.
enkerli_suite_app_group(practise-impl practise_ios_host practise_auv3)
