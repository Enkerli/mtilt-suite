# Swoop on Apple platforms (the Take Player's apple/CMakeLists.txt, itself GloriArp's, renamed):
# DPF's CLAP (the MIDI and the state, without DPF's UI), a window of our own (SwoopGlue.cpp on enkerli-dpf's glue,
# plugins/Swoop/SwoopPageApple.mm), and clap-wrapper for the formats, as Consort's
# apple/CMakeLists.txt does:
#   macOS:  CLAP, VST3, AUv2 (an instrument, aumu, with MIDI out), and Swoop.app;
#           Swoop MIDI, the MIDI-effect version: CLAP, VST3, AUv2 (a MIDI processor, aumi)
#   iPadOS: the AUv3, in an app that is also a standalone Swoop (-G Xcode); Swoop MIDI not yet
#
#   cmake -S apple -B build-mac -DCMAKE_BUILD_TYPE=Release && cmake --build build-mac --config Release
#   cmake -S apple -B build-ios -G Xcode -DCMAKE_SYSTEM_NAME=iOS -DSWOOP_IOS_TEAM=XXXXXXXXXX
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

project(Swoop VERSION 0.3.0 LANGUAGES C CXX OBJC OBJCXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

get_filename_component(SWOOP_ROOT "${CMAKE_CURRENT_SOURCE_DIR}/.." ABSOLUTE)
get_filename_component(SUITE_ROOT "${SWOOP_ROOT}/../.." ABSOLUTE)
set(CONSORT_ROOT "${SUITE_ROOT}/plugins/consort-dpf")
set(DPF "${CONSORT_ROOT}/dpf")
set(SWOOP_SRC "${SWOOP_ROOT}/plugins/Swoop")

option(SWOOP_INSTALL "Copy the macOS plug-ins into ~/Library/Audio/Plug-Ins" ON)
set(SWOOP_IOS_TEAM "" CACHE STRING "Apple team that signs the iPad app")
set(SWOOP_BUNDLE_ID "com.enkerli.swoop")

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
    # MIDI passes through: this keeps Swoop.app from hearing a port it plays to,
    # which would loop every message back into itself (Consort.app's script).
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${SUITE_ROOT}/plugins/consort-dpf/apple/clap-wrapper-no-feedback.cmake")
endif()

# ── The page, built in ───────────────────────────────────────────────────────
set(SWOOP_PAGE "${SWOOP_ROOT}/WebUI/index.html")
if(NOT EXISTS "${SWOOP_PAGE}")
    message(FATAL_ERROR "Swoop's page not found at ${SWOOP_PAGE} (node plugins/swoop-dpf/WebUI/build.mjs makes it)")
endif()
enkerli_dpf_embed_page(swoop "${SWOOP_PAGE}" SWOOP_PAGE_C)   # swoop_page_html[]
enkerli_dpf_entry_source(swoop SWOOP_ENTRY)                      # exports clap_entry

# ── The plugin: DPF's CLAP and the window ────────────────────────────────────
add_library(swoop-impl STATIC
    "${DPF}/distrho/DistrhoPluginMain.cpp"
    "${SWOOP_SRC}/SwoopPlugin.cpp"
    "${SWOOP_SRC}/SwoopPageApple.mm"
    SwoopGlue.cpp
    "${SWOOP_PAGE_C}")
# Consort's page class (ConsortPageApple.hpp) is included by its path, so no
# folder of Consort's is searched (its DistrhoPluginInfo.h must not be found).
target_include_directories(swoop-impl PRIVATE "${SWOOP_SRC}" "${DPF}/distrho")
# DISTRHO_NAMESPACE: DPF's C++ under a name of Swoop's own, so nothing of it
# can be taken for Consort's when both are loaded in one host.
target_compile_definitions(swoop-impl PRIVATE SWOOP_APPLE=1 DISTRHO_PLUGIN_TARGET_CLAP=1
    DISTRHO_NAMESPACE=SwoopDISTRHO)
# DPF's entry, renamed (swoop_dpf_clap_entry): SwoopGlue.cpp wraps it, and
# the entry from enkerli_dpf_entry_source is the one exported.
enkerli_dpf_glue(swoop-impl swoop "${DPF}")
set_source_files_properties("${SWOOP_SRC}/SwoopPageApple.mm" PROPERTIES COMPILE_OPTIONS "-fobjc-arc")
target_link_libraries(swoop-impl PUBLIC clap clap-wrapper-extensions
    "-framework Foundation" "-framework WebKit" "-framework UniformTypeIdentifiers")
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    target_link_libraries(swoop-impl PUBLIC "-framework UIKit")
    set(SWOOP_FORMATS CLAP AUV3)
    set(SWOOP_INSTALL OFF)   # the iPad gets the app (swoop_ios_host), not a Plug-Ins folder
else()
    target_link_libraries(swoop-impl PUBLIC "-framework AppKit")
    set(SWOOP_FORMATS CLAP VST3 AUV2)
endif()

# ── The Mac app: Swoop without a DAW ─────────────────────────────────────
# clap-wrapper's standalone around the same CLAP: a window with the page, which
# plays its sounds through the computer's output itself. Its icon
# is Resources/icon.png, made into an .icns here with macOS's own sips and
# iconutil, as for Consort.app.
set(SWOOP_STANDALONE "")
set(SWOOP_ICNS "")
if(NOT CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(SWOOP_STANDALONE STANDALONE_CONFIGURATIONS standalone "Swoop" "com.enkerli.swoop")
    set(_iconset "${CMAKE_CURRENT_BINARY_DIR}/Swoop.iconset")
    set(SWOOP_ICNS "${CMAKE_CURRENT_BINARY_DIR}/Swoop.icns")
    file(MAKE_DIRECTORY "${_iconset}")
    foreach(_px 16 32 128 256 512)
        math(EXPR _px2 "${_px} * 2")
        execute_process(COMMAND sips -z ${_px} ${_px} "${SWOOP_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}.png" OUTPUT_QUIET ERROR_QUIET)
        execute_process(COMMAND sips -z ${_px2} ${_px2} "${SWOOP_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}@2x.png" OUTPUT_QUIET ERROR_QUIET)
    endforeach()
    execute_process(COMMAND iconutil -c icns "${_iconset}" -o "${SWOOP_ICNS}" RESULT_VARIABLE _icns_failed)
    if(_icns_failed OR NOT EXISTS "${SWOOP_ICNS}")
        message(WARNING "Swoop.icns not made (sips or iconutil failed): the Mac app gets the default icon")
        set(SWOOP_ICNS "")
    endif()
endif()

make_clapfirst_plugins(
    TARGET_NAME swoop
    IMPL_TARGET swoop-impl
    OUTPUT_NAME "Swoop"
    ENTRY_SOURCE "${SWOOP_ENTRY}"
    BUNDLE_IDENTIFIER "${SWOOP_BUNDLE_ID}"
    BUNDLE_VERSION ${PROJECT_VERSION}
    COPY_AFTER_BUILD ${SWOOP_INSTALL}
    PLUGIN_FORMATS ${SWOOP_FORMATS}
    AUV2_MANUFACTURER_NAME "Enkerli"
    AUV2_MANUFACTURER_CODE "Enke"
    AUV2_SUBTYPE_CODE "Swop"
    AUV2_INSTRUMENT_TYPE "aumu"   # an instrument: its sound into the host
    STANDALONE_MACOS_ICON "${SWOOP_ICNS}"
    STANDALONE_WINDOW_SIZE "1100x760"   # the page's own size (SwoopGlue.cpp)
    ${SWOOP_STANDALONE})

# clap-wrapper copies the icon into the app as Resources/Icon.icns but leaves
# CFBundleIconFile empty, so Finder would show a blank app: name the icon, then
# sign the bundle again (ad hoc; the suite installer signs it properly).
if(TARGET swoop_standalone AND SWOOP_ICNS)
    add_custom_command(TARGET swoop_standalone POST_BUILD
        COMMAND /usr/libexec/PlistBuddy -c "Set :CFBundleIconFile Icon" "$<TARGET_BUNDLE_DIR:swoop_standalone>/Contents/Info.plist"
        COMMAND codesign --force --sign - "$<TARGET_BUNDLE_DIR:swoop_standalone>"
        VERBATIM)
endif()

# ── Swoop MIDI: the same plugin as a MIDI effect (macOS) ─────────────────────
# Alex, 2026-12-27 (decision 5): Swoop is an instrument plus a MIDI-effect version, so a host that keeps an
# instrument's MIDI out inside it (Logic: AU aumu) can still route Swoop's MPE to another instrument. The same
# sources, with plugins/SwoopMIDI's DistrhoPluginInfo.h (SWOOP_MIDI_ONLY: no sound, no audio ports on the Mac),
# under names of its own (DPF's namespace, the glue's prefix, the page's symbol, its Objective-C classes) so both can
# sit in one host. No app of its own: Swoop.app already sends its MPE out.
if(NOT CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(SWOOP_MIDI_SRC "${SWOOP_ROOT}/plugins/SwoopMIDI")
    enkerli_dpf_embed_page(swoopmidi "${SWOOP_PAGE}" SWOOP_MIDI_PAGE_C)   # swoopmidi_page_html[]
    enkerli_dpf_entry_source(swoopmidi SWOOP_MIDI_ENTRY)
    # DPF's entry, compiled again for Swoop MIDI: a file of its own, so its renamed entry (swoopmidi_dpf_clap_entry)
    # doesn't clash with Swoop's source properties on DistrhoPluginMain.cpp.
    set(_swoop_midi_main "${CMAKE_CURRENT_BINARY_DIR}/SwoopMIDIMain.cpp")
    file(CONFIGURE OUTPUT "${_swoop_midi_main}" CONTENT
        "// Generated (apple/CMakeLists.txt): DPF's entry for Swoop MIDI.\n#include \"${DPF}/distrho/DistrhoPluginMain.cpp\"\n")
    add_library(swoop-midi-impl STATIC
        "${_swoop_midi_main}"
        "${SWOOP_MIDI_SRC}/SwoopMIDIPlugin.cpp"
        "${SWOOP_MIDI_SRC}/SwoopMIDIPageApple.mm"
        SwoopMidiGlue.cpp
        "${SWOOP_MIDI_PAGE_C}")
    # Only plugins/SwoopMIDI is searched for DistrhoPluginInfo.h, never plugins/Swoop.
    target_include_directories(swoop-midi-impl PRIVATE "${SWOOP_MIDI_SRC}" "${DPF}/distrho" "${ENKERLI_DPF_APPLE}")
    target_compile_definitions(swoop-midi-impl PRIVATE SWOOP_APPLE=1 SWOOP_MIDI_ONLY=1 DISTRHO_PLUGIN_TARGET_CLAP=1
        DISTRHO_NAMESPACE=SwoopMidiDISTRHO)
    set_source_files_properties("${_swoop_midi_main}" PROPERTIES COMPILE_DEFINITIONS "clap_entry=swoopmidi_dpf_clap_entry")
    set_source_files_properties("${SWOOP_MIDI_SRC}/SwoopMIDIPageApple.mm" PROPERTIES COMPILE_OPTIONS "-fobjc-arc")
    target_link_libraries(swoop-midi-impl PUBLIC clap clap-wrapper-extensions
        "-framework Foundation" "-framework WebKit" "-framework UniformTypeIdentifiers" "-framework AppKit")
    make_clapfirst_plugins(
        TARGET_NAME swoopmidi
        IMPL_TARGET swoop-midi-impl
        OUTPUT_NAME "SwoopMIDI"
        ENTRY_SOURCE "${SWOOP_MIDI_ENTRY}"
        BUNDLE_IDENTIFIER "com.enkerli.swoop-midi"
        BUNDLE_VERSION ${PROJECT_VERSION}
        COPY_AFTER_BUILD ${SWOOP_INSTALL}
        PLUGIN_FORMATS CLAP VST3 AUV2
        AUV2_MANUFACTURER_NAME "Enkerli"
        AUV2_MANUFACTURER_CODE "Enke"
        AUV2_SUBTYPE_CODE "Swpm"
        AUV2_INSTRUMENT_TYPE "aumi")   # a MIDI processor: Logic's MIDI FX slot
    enkerli_suite_app_group(swoop-midi-impl "" "")   # the library code; no iPad app here
endif()

# ── The iPad's app: holds the AUv3, and is a standalone Swoop ────────────
# The Take Player's, with Swoop's names. With the suite's App Group the app
# and its AUv3 share the suite library (where takes are kept) with the other apps;
# without it, each keeps its own.
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    add_executable(swoop_ios_host)
    # SwoopSceneDelegate (enkerli-dpf): iPadOS 27 stops apps without a scene at launch.
    target_sources(swoop_ios_host PRIVATE "${SWOOP_ENTRY}")
    enkerli_dpf_ios_scene(swoop_ios_host SwoopSceneDelegate SWOOP_SCENE_PLIST)
    target_link_libraries(swoop_ios_host PRIVATE swoop-impl)
    target_add_auv3_standalone_ios_wrapper(
        TARGET swoop_ios_host
        AUV3_TARGET swoop_auv3
        OUTPUT_NAME "Swoop"
        BUNDLE_IDENTIFIER "${SWOOP_BUNDLE_ID}"
        BUNDLE_VERSION ${PROJECT_VERSION}
        AU_TYPE "aumu"
        AU_SUBTYPE "Swop"
        AU_MANUFACTURER "Enke"
        DEVELOPMENT_TEAM "${SWOOP_IOS_TEAM}"
        ICON_ASSET_CATALOG "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets"   # Resources/icon.png
        EXTRA_INFO_PLIST_ENTRIES "${SWOOP_SCENE_PLIST}${ENKERLI_SUITE_ICLOUD_PLIST}")
    # The AUv3 shows Swoop's icon too (in AUM and other hosts), as the app does.
    target_sources(swoop_auv3 PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets")
    set_target_properties(swoop_auv3 PROPERTIES XCODE_ATTRIBUTE_ASSETCATALOG_COMPILER_APPICON_NAME "AppIcon")
endif()
# The library code is in every build; the App Group only on the iPad.
enkerli_suite_app_group(swoop-impl swoop_ios_host swoop_auv3)
