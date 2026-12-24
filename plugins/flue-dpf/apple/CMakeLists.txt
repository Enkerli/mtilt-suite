# Flue on Apple platforms (Trace's apple/CMakeLists.txt, with Consort's way of taking over a JUCE build's identity):
# DPF's CLAP (the MIDI and the state, without DPF's UI), a window of our own (FlueGlue.cpp on enkerli-dpf's glue,
# plugins/Flue/FluePageApple.mm), and clap-wrapper for the formats, as Consort's apple/CMakeLists.txt does:
#   macOS:  CLAP, VST3, AUv2 (a MIDI processor, aumi), and Flue.app
#   iPadOS: the AUv3, in an app that is also a standalone Flue (-G Xcode)
#
#   cmake -S apple -B build-mac -DCMAKE_BUILD_TYPE=Release && cmake --build build-mac --config Release
#   cmake -S apple -B build-ios -G Xcode -DCMAKE_SYSTEM_NAME=iOS -DFLUE_IOS_TEAM=XXXXXXXXXX
#   cmake --build build-ios --config Release -- -allowProvisioningUpdates
#   (or apple/build.sh, apple/build.sh --ios)
#
# The page is WebUI/index.html (examples/breath-router, built by WebUI/build.mjs), committed.
#
# The identity is the JUCE Flue's (Enkerli/Flue), which this build replaces (README: "Identity"): the name, the
# bundle id com.enkerli.flue, the AU codes aumi Flue Enke, JUCE's VST3 class id and its AU state key, so projects
# saved with the JUCE build open here. The CLAP id is in DistrhoPluginInfo.h.
# DPF is Consort's (../consort-dpf/dpf, a submodule). clap-wrapper comes from
# a checkout beside music-suite, else is fetched (its `next`), as for Consort.

cmake_minimum_required(VERSION 3.21)

if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(CMAKE_OSX_DEPLOYMENT_TARGET "16.0" CACHE STRING "iPadOS version")
else()
    set(CMAKE_OSX_DEPLOYMENT_TARGET "11.0" CACHE STRING "macOS version")
endif()

project(Flue VERSION 0.2.0 LANGUAGES C CXX OBJC OBJCXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

get_filename_component(FLUE_ROOT "${CMAKE_CURRENT_SOURCE_DIR}/.." ABSOLUTE)
get_filename_component(SUITE_ROOT "${FLUE_ROOT}/../.." ABSOLUTE)
set(CONSORT_ROOT "${SUITE_ROOT}/plugins/consort-dpf")
set(DPF "${CONSORT_ROOT}/dpf")
set(FLUE_SRC "${FLUE_ROOT}/plugins/Flue")

option(FLUE_INSTALL "Copy the macOS plug-ins into ~/Library/Audio/Plug-Ins" ON)
set(FLUE_IOS_TEAM "" CACHE STRING "Apple team that signs the iPad app")
set(FLUE_BUNDLE_ID "com.enkerli.flue")

if(NOT EXISTS "${DPF}/distrho/DistrhoPluginMain.cpp")
    message(FATAL_ERROR "DPF not found at ${DPF}: git submodule update --init --recursive plugins/consort-dpf/dpf")
endif()

# ── enkerli-dpf: the glue, entry, scene and page helpers the DPF plugins share
include("${SUITE_ROOT}/plugins/enkerli-dpf/apple/EnkerliDpf.cmake")

# ── clap-wrapper ─────────────────────────────────────────────────────────────
set(CLAP_WRAPPER_DOWNLOAD_DEPENDENCIES TRUE CACHE BOOL "")
if(EXISTS "${SUITE_ROOT}/../clap-wrapper/CMakeLists.txt")
    add_subdirectory("${SUITE_ROOT}/../clap-wrapper" clap-wrapper)
else()
    include(FetchContent)
    FetchContent_Declare(clap-wrapper GIT_REPOSITORY https://github.com/free-audio/clap-wrapper GIT_TAG next)
    FetchContent_MakeAvailable(clap-wrapper)
    # No audio ports on the Mac, as GloriArp: GloriArp's script lets the app open the
    # output device as its clock all the same. A checkout beside mtilt-suite is left as it is.
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${SUITE_ROOT}/plugins/gloriarp-dpf/apple/clap-wrapper-note-effect.cmake")
    # MIDI passes through: this keeps Flue.app from hearing a port it plays to,
    # which would loop every message back into itself (Consort.app's script).
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${SUITE_ROOT}/plugins/consort-dpf/apple/clap-wrapper-no-feedback.cmake")
endif()

# ── The page, built in ───────────────────────────────────────────────────────
set(FLUE_PAGE "${FLUE_ROOT}/WebUI/index.html")
if(NOT EXISTS "${FLUE_PAGE}")
    message(FATAL_ERROR "Flue's page not found at ${FLUE_PAGE} (node plugins/flue-dpf/WebUI/build.mjs makes it)")
endif()
enkerli_dpf_embed_page(flue "${FLUE_PAGE}" FLUE_PAGE_C)   # flue_page_html[]
enkerli_dpf_entry_source(flue FLUE_ENTRY)                      # exports clap_entry

# ── The plugin: DPF's CLAP and the window ────────────────────────────────────
add_library(flue-impl STATIC
    "${DPF}/distrho/DistrhoPluginMain.cpp"
    "${FLUE_SRC}/FluePlugin.cpp"
    "${FLUE_SRC}/FluePageApple.mm"
    "${FLUE_ROOT}/core/wind.c"
    FlueGlue.cpp
    FlueJuceAUv3.mm
    "${FLUE_PAGE_C}")
# Consort's page class (ConsortPageApple.hpp) is included by its path, so no
# folder of Consort's is searched (its DistrhoPluginInfo.h must not be found).
target_include_directories(flue-impl PRIVATE "${FLUE_SRC}" "${DPF}/distrho")
# DISTRHO_NAMESPACE: DPF's C++ under a name of Flue's own, so nothing of it
# can be taken for Consort's when both are loaded in one host.
target_compile_definitions(flue-impl PRIVATE FLUE_APPLE=1 DISTRHO_PLUGIN_TARGET_CLAP=1
    DISTRHO_NAMESPACE=FlueDISTRHO)
# DPF's entry, renamed (flue_dpf_clap_entry): FlueGlue.cpp wraps it, and
# the entry from enkerli_dpf_entry_source is the one exported.
enkerli_dpf_glue(flue-impl flue "${DPF}")
set_source_files_properties("${FLUE_SRC}/FluePageApple.mm" FlueJuceAUv3.mm PROPERTIES COMPILE_OPTIONS "-fobjc-arc")
target_link_libraries(flue-impl PUBLIC clap clap-wrapper-extensions
    "-framework Foundation" "-framework WebKit" "-framework UniformTypeIdentifiers")
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    target_link_libraries(flue-impl PUBLIC "-framework UIKit")
    set(FLUE_FORMATS CLAP AUV3)
    set(FLUE_INSTALL OFF)   # the iPad gets the app (flue_ios_host), not a Plug-Ins folder
else()
    target_link_libraries(flue-impl PUBLIC "-framework AppKit")
    set(FLUE_FORMATS CLAP VST3 AUV2)
endif()

# ── The Mac app: Flue without a DAW ─────────────────────────────────────
# clap-wrapper's standalone around the same CLAP: a window with the page, the
# breath controller's MIDI in and the cleaned-up MIDI out picked in its Audio/MIDI
# settings (an IAC bus, or a synth's port), as Consort.app. Its icon
# is Resources/icon.png, made into an .icns here with macOS's own sips and
# iconutil, as for Consort.app.
set(FLUE_STANDALONE "")
set(FLUE_ICNS "")
if(NOT CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(FLUE_STANDALONE STANDALONE_CONFIGURATIONS standalone "Flue" "com.enkerli.flue")
    set(_iconset "${CMAKE_CURRENT_BINARY_DIR}/Flue.iconset")
    set(FLUE_ICNS "${CMAKE_CURRENT_BINARY_DIR}/Flue.icns")
    file(MAKE_DIRECTORY "${_iconset}")
    foreach(_px 16 32 128 256 512)
        math(EXPR _px2 "${_px} * 2")
        execute_process(COMMAND sips -z ${_px} ${_px} "${FLUE_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}.png" OUTPUT_QUIET ERROR_QUIET)
        execute_process(COMMAND sips -z ${_px2} ${_px2} "${FLUE_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}@2x.png" OUTPUT_QUIET ERROR_QUIET)
    endforeach()
    execute_process(COMMAND iconutil -c icns "${_iconset}" -o "${FLUE_ICNS}" RESULT_VARIABLE _icns_failed)
    if(_icns_failed OR NOT EXISTS "${FLUE_ICNS}")
        message(WARNING "Flue.icns not made (sips or iconutil failed): the Mac app gets the default icon")
        set(FLUE_ICNS "")
    endif()
endif()

make_clapfirst_plugins(
    TARGET_NAME flue
    IMPL_TARGET flue-impl
    OUTPUT_NAME "Flue"
    ENTRY_SOURCE "${FLUE_ENTRY}"
    BUNDLE_IDENTIFIER "${FLUE_BUNDLE_ID}"
    BUNDLE_VERSION ${PROJECT_VERSION}
    COPY_AFTER_BUILD ${FLUE_INSTALL}
    PLUGIN_FORMATS ${FLUE_FORMATS}
    AUV2_MANUFACTURER_NAME "Enkerli"
    AUV2_MANUFACTURER_CODE "Enke"
    AUV2_SUBTYPE_CODE "Flue"
    AUV2_INSTRUMENT_TYPE "aumi"   # a MIDI processor, as the JUCE Flue
    STANDALONE_MACOS_ICON "${FLUE_ICNS}"
    STANDALONE_WINDOW_SIZE "1100x800"   # the page's own size (FlueGlue.cpp)
    ${FLUE_STANDALONE})

# clap-wrapper copies the icon into the app as Resources/Icon.icns but leaves
# CFBundleIconFile empty, so Finder would show a blank app: name the icon, then
# sign the bundle again (ad hoc; the suite installer signs it properly).
if(TARGET flue_standalone AND FLUE_ICNS)
    add_custom_command(TARGET flue_standalone POST_BUILD
        COMMAND /usr/libexec/PlistBuddy -c "Set :CFBundleIconFile Icon" "$<TARGET_BUNDLE_DIR:flue_standalone>/Contents/Info.plist"
        COMMAND codesign --force --sign - "$<TARGET_BUNDLE_DIR:flue_standalone>"
        VERBATIM)
endif()

# Projects the JUCE build saved. The AU keeps its state where JUCE did, under
# "jucePluginState" (clap-wrapper's JUCE dictionary format), and reads it from there.
# The VST3 has JUCE's class id for Enke/Flue (ABCDEF01 9182FAEB, then "Enke" and
# "Flue" in hex, as Consort's for Enke/Arrg). What either hands over is the JUCE
# state, which FlueGlue.cpp gives DPF as its own stream. (The iPad's AUv3 reads
# "jucePluginState" too: FlueJuceAUv3.mm.)
if(NOT CMAKE_SYSTEM_NAME STREQUAL "iOS")
    target_compile_definitions(flue_auv2 PRIVATE DICTIONARY_STREAM_FORMAT_JUCE=1)
    target_compile_options(flue_vst3-clap-wrapper-vst3-lib PRIVATE
        -DCLAP_VST3_TUID_STRING="ABCDEF019182FAEB456E6B65466C7565")
endif()

# ── The iPad's app: holds the AUv3, and is a standalone Flue ────────────
# Trace's, with Flue's names, without the suite library (Flue keeps nothing there).
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    add_executable(flue_ios_host)
    # FlueSceneDelegate (enkerli-dpf): iPadOS 27 stops apps without a scene at launch.
    target_sources(flue_ios_host PRIVATE "${FLUE_ENTRY}")
    enkerli_dpf_ios_scene(flue_ios_host FlueSceneDelegate FLUE_SCENE_PLIST)
    target_link_libraries(flue_ios_host PRIVATE flue-impl)
    target_add_auv3_standalone_ios_wrapper(
        TARGET flue_ios_host
        AUV3_TARGET flue_auv3
        OUTPUT_NAME "Flue"
        BUNDLE_IDENTIFIER "${FLUE_BUNDLE_ID}"
        BUNDLE_VERSION ${PROJECT_VERSION}
        AU_TYPE "aumi"
        AU_SUBTYPE "Flue"
        AU_MANUFACTURER "Enke"
        DEVELOPMENT_TEAM "${FLUE_IOS_TEAM}"
        ICON_ASSET_CATALOG "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets"   # Resources/icon.png
        EXTRA_INFO_PLIST_ENTRIES "${FLUE_SCENE_PLIST}")
    # The AUv3 shows Flue's icon too (in AUM and other hosts), as the app does.
    target_sources(flue_auv3 PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets")
    set_target_properties(flue_auv3 PROPERTIES XCODE_ATTRIBUTE_ASSETCATALOG_COMPILER_APPICON_NAME "AppIcon")
endif()
