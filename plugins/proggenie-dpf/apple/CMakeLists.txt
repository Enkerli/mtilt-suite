# ProgGenie on Apple platforms (Consort's apple/CMakeLists.txt, with ProgGenie's names): DPF's
# CLAP (the MIDI and the state, without DPF's UI), a window of our own (ProgGenieGlue.cpp on enkerli-dpf's glue,
# plugins/ProgressionStudio/ProgGeniePageApple.mm), and clap-wrapper for the formats:
#   macOS:  CLAP, VST3, AUv2 (a MIDI processor, aumi), and "ProgGenie.app"
#   iPadOS: the AUv3, in an app that is also a standalone ProgGenie (-G Xcode)
#
#   cmake -S apple -B build-mac -DCMAKE_BUILD_TYPE=Release && cmake --build build-mac --config Release
#   cmake -S apple -B build-ios -G Xcode -DCMAKE_SYSTEM_NAME=iOS -DPROGGENIE_IOS_TEAM=XXXXXXXXXX
#   cmake --build build-ios --config Release -- -allowProvisioningUpdates
#   (or apple/build.sh, apple/build.sh --ios)
#
# The page is WebUI/index.html (apps/progression-studio, built by WebUI/build.mjs), committed.
#
# The identity is the JUCE Progression Studio's (Enkerli/progression-studio-plugin), which this build replaces
# (README: "Identity"): the bundle id
# com.enkerli.progressionstudio, the AU codes aumi Prst Enke, JUCE's VST3 class id and its AU state key, so sessions
# saved with the JUCE build open here. Only the name changed: "ProgGenie" since 2026-12-28 (the JUCE build's
# "Progression Studio" before), for the plug-ins, the apps and their bundles; enkerli-juce's installers take the
# old bundles away. The CLAP id is in DistrhoPluginInfo.h. DPF is Consort's (../consort-dpf/dpf,
# a submodule); clap-wrapper comes from a checkout beside mtilt-suite, else is fetched (its `next`), as for Consort.

cmake_minimum_required(VERSION 3.21)

if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(CMAKE_OSX_DEPLOYMENT_TARGET "16.0" CACHE STRING "iPadOS version")
else()
    set(CMAKE_OSX_DEPLOYMENT_TARGET "11.0" CACHE STRING "macOS version")
endif()

project(ProgressionStudio VERSION 0.3.0 LANGUAGES C CXX OBJC OBJCXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

get_filename_component(PROGGENIE_ROOT "${CMAKE_CURRENT_SOURCE_DIR}/.." ABSOLUTE)
get_filename_component(SUITE_ROOT "${PROGGENIE_ROOT}/../.." ABSOLUTE)
set(CONSORT_ROOT "${SUITE_ROOT}/plugins/consort-dpf")
set(DPF "${CONSORT_ROOT}/dpf")
set(PROGGENIE_SRC "${PROGGENIE_ROOT}/plugins/ProgressionStudio")

option(PROGGENIE_INSTALL "Copy the macOS plug-ins into ~/Library/Audio/Plug-Ins" ON)
set(PROGGENIE_IOS_TEAM "" CACHE STRING "Apple team that signs the iPad app")
set(PROGGENIE_BUNDLE_ID "com.enkerli.progressionstudio")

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
    # No audio ports on the Mac: Consort's script lets the app open the output device all the
    # same. A checkout beside mtilt-suite is left as it is.
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${CONSORT_ROOT}/apple/clap-wrapper-note-effect.cmake")
    # MIDI passes through: this keeps the app from hearing a port it plays to (Consort.app's script).
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${CONSORT_ROOT}/apple/clap-wrapper-no-feedback.cmake")
endif()

# ── The page, built in ───────────────────────────────────────────────────────
set(PROGGENIE_PAGE "${PROGGENIE_ROOT}/WebUI/index.html")
if(NOT EXISTS "${PROGGENIE_PAGE}")
    message(FATAL_ERROR "ProgGenie's page not found at ${PROGGENIE_PAGE} (node plugins/proggenie-dpf/WebUI/build.mjs makes it)")
endif()
enkerli_dpf_embed_page(proggenie "${PROGGENIE_PAGE}" PROGGENIE_PAGE_C)   # proggenie_page_html[]
enkerli_dpf_entry_source(proggenie PROGGENIE_ENTRY)                       # exports clap_entry

# ── The plugin: DPF's CLAP and the window ────────────────────────────────────
add_library(proggenie-impl STATIC
    "${DPF}/distrho/DistrhoPluginMain.cpp"
    "${PROGGENIE_SRC}/ProgGeniePlugin.cpp"
    "${PROGGENIE_SRC}/ProgGeniePageApple.mm"
    ProgGenieGlue.cpp
    ProgGenieJuceAUv3.mm
    "${PROGGENIE_PAGE_C}")
# Consort's page class (ConsortPageApple.hpp) is included by its path, so no folder of Consort's is searched.
target_include_directories(proggenie-impl PRIVATE "${PROGGENIE_SRC}" "${DPF}/distrho")
# DISTRHO_NAMESPACE: DPF's C++ under a name of its own, so nothing of it can be taken for Consort's in one host.
target_compile_definitions(proggenie-impl PRIVATE PROGGENIE_APPLE=1 DISTRHO_PLUGIN_TARGET_CLAP=1
    DISTRHO_NAMESPACE=ProgGenieDISTRHO)
# DPF's entry, renamed (proggenie_dpf_clap_entry): ProgGenieGlue.cpp wraps it, and
# the entry from enkerli_dpf_entry_source is the one exported.
enkerli_dpf_glue(proggenie-impl proggenie "${DPF}")
set_source_files_properties(ProgGenieJuceAUv3.mm PROPERTIES COMPILE_OPTIONS "-fobjc-arc")
set_source_files_properties("${PROGGENIE_SRC}/ProgGeniePageApple.mm" PROPERTIES COMPILE_OPTIONS "-fobjc-arc"
    COMPILE_DEFINITIONS "PROGGENIE_APP_BUNDLE_ID=\"${PROGGENIE_BUNDLE_ID}\"")   # the apps' (consortIsStandaloneApp)
target_link_libraries(proggenie-impl PUBLIC clap clap-wrapper-extensions
    "-framework Foundation" "-framework WebKit" "-framework UniformTypeIdentifiers")
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    target_link_libraries(proggenie-impl PUBLIC "-framework UIKit")
    set(PROGGENIE_FORMATS CLAP AUV3)
    set(PROGGENIE_INSTALL OFF)   # the iPad gets the app (proggenie_ios_host), not a Plug-Ins folder
else()
    target_link_libraries(proggenie-impl PUBLIC "-framework AppKit")
    set(PROGGENIE_FORMATS CLAP VST3 AUV2)
endif()

# ── The Mac app: ProgGenie without a DAW ────── ─────────────────────────────
# clap-wrapper's standalone (CoreAudio and CoreMIDI) around the same CLAP: a
# window with the page, MIDI in and out picked in its Audio/MIDI settings; the
# page plays the progression itself there (its own play controls), as the JUCE
# build's standalone did. Its icon
# is Resources/icon.png, made into an .icns here with macOS's own sips and
# iconutil. The iPad's app is further down.
set(PROGGENIE_STANDALONE "")
set(PROGGENIE_ICNS "")
if(NOT CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(PROGGENIE_STANDALONE STANDALONE_CONFIGURATIONS standalone "ProgGenie" "com.enkerli.progressionstudio")
    set(_iconset "${CMAKE_CURRENT_BINARY_DIR}/ProgressionStudio.iconset")
    set(PROGGENIE_ICNS "${CMAKE_CURRENT_BINARY_DIR}/ProgressionStudio.icns")
    file(MAKE_DIRECTORY "${_iconset}")
    foreach(_px 16 32 128 256 512)
        math(EXPR _px2 "${_px} * 2")
        execute_process(COMMAND sips -z ${_px} ${_px} "${PROGGENIE_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}.png" OUTPUT_QUIET ERROR_QUIET)
        execute_process(COMMAND sips -z ${_px2} ${_px2} "${PROGGENIE_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}@2x.png" OUTPUT_QUIET ERROR_QUIET)
    endforeach()
    execute_process(COMMAND iconutil -c icns "${_iconset}" -o "${PROGGENIE_ICNS}" RESULT_VARIABLE _icns_failed)
    if(_icns_failed OR NOT EXISTS "${PROGGENIE_ICNS}")
        message(WARNING "ProgressionStudio.icns not made (sips or iconutil failed): the Mac app gets the default icon")
        set(PROGGENIE_ICNS "")
    endif()
endif()

make_clapfirst_plugins(
    TARGET_NAME proggenie
    IMPL_TARGET proggenie-impl
    OUTPUT_NAME "ProgGenie"   # was "Progression Studio" (the JUCE build's); the ids stay the JUCE build's
    ENTRY_SOURCE "${PROGGENIE_ENTRY}"
    BUNDLE_IDENTIFIER "${PROGGENIE_BUNDLE_ID}"
    BUNDLE_VERSION ${PROJECT_VERSION}
    COPY_AFTER_BUILD ${PROGGENIE_INSTALL}
    PLUGIN_FORMATS ${PROGGENIE_FORMATS}
    AUV2_MANUFACTURER_NAME "Enkerli"
    AUV2_MANUFACTURER_CODE "Enke"
    AUV2_SUBTYPE_CODE "Prst"
    AUV2_INSTRUMENT_TYPE "aumi"
    STANDALONE_MACOS_ICON "${PROGGENIE_ICNS}"
    STANDALONE_WINDOW_SIZE "900x700"   # the JUCE editor's size (ProgGenieGlue.cpp)
    ${PROGGENIE_STANDALONE})

# clap-wrapper copies the icon into the app as Resources/Icon.icns but leaves
# CFBundleIconFile empty, so Finder would show a blank app: name the icon, then
# sign the bundle again (ad hoc; the suite installer signs it properly).
if(TARGET proggenie_standalone AND PROGGENIE_ICNS)
    add_custom_command(TARGET proggenie_standalone POST_BUILD
        COMMAND /usr/libexec/PlistBuddy -c "Set :CFBundleIconFile Icon" "$<TARGET_BUNDLE_DIR:proggenie_standalone>/Contents/Info.plist"
        COMMAND codesign --force --sign - "$<TARGET_BUNDLE_DIR:proggenie_standalone>"
        VERBATIM)
endif()

# Sessions the JUCE build saved. The AU keeps its state where JUCE did, under
# "jucePluginState" (clap-wrapper's JUCE format), and reads it from there. The
# VST3 has JUCE's class id for Enke/Prst (ABCDEF01 9182FAEB, then "Enke" and
# "Prst" in hex, as Consort's for Enke/Arrg). What either hands over is the JUCE
# session, which ProgGenieGlue.cpp gives DPF as its own stream.
# (The iPad's AUv3 reads "jucePluginState" too: ProgGenieJuceAUv3.mm.)
if(NOT CMAKE_SYSTEM_NAME STREQUAL "iOS")
    target_compile_definitions(proggenie_auv2 PRIVATE DICTIONARY_STREAM_FORMAT_JUCE=1)
    target_compile_options(proggenie_vst3-clap-wrapper-vst3-lib PRIVATE
        -DCLAP_VST3_TUID_STRING="ABCDEF019182FAEB456E6B6550727374")
endif()

# ── The iPad's app: holds the AUv3, and is a standalone ProgGenie ────
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    add_executable(proggenie_ios_host)
    # ProgGenieSceneDelegate (enkerli-dpf): iPadOS 27 stops apps without a scene at launch.
    target_sources(proggenie_ios_host PRIVATE "${PROGGENIE_ENTRY}")
    enkerli_dpf_ios_scene(proggenie_ios_host ProgGenieSceneDelegate PROGGENIE_SCENE_PLIST)
    target_link_libraries(proggenie_ios_host PRIVATE proggenie-impl)
    target_add_auv3_standalone_ios_wrapper(
        TARGET proggenie_ios_host
        AUV3_TARGET proggenie_auv3
        OUTPUT_NAME "ProgGenie"
        BUNDLE_IDENTIFIER "${PROGGENIE_BUNDLE_ID}"
        BUNDLE_VERSION ${PROJECT_VERSION}
        AU_TYPE "aumi"
        AU_SUBTYPE "Prst"
        AU_MANUFACTURER "Enke"
        DEVELOPMENT_TEAM "${PROGGENIE_IOS_TEAM}"
        ICON_ASSET_CATALOG "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets"   # Resources/icon.png
        EXTRA_INFO_PLIST_ENTRIES "${PROGGENIE_SCENE_PLIST}${ENKERLI_SUITE_ICLOUD_PLIST}")
    # The AUv3 shows ProgGenie's icon too (in AUM and other hosts), as the app does.
    target_sources(proggenie_auv3 PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets")
    set_target_properties(proggenie_auv3 PROPERTIES XCODE_ATTRIBUTE_ASSETCATALOG_COMPILER_APPICON_NAME "AppIcon")
endif()
# The library code is in every build; the App Group only on the iPad.
enkerli_suite_app_group(proggenie-impl proggenie_ios_host proggenie_auv3)
