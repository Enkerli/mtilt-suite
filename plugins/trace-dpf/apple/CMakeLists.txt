# Trace on Apple platforms (the Take Player's apple/CMakeLists.txt, itself GloriArp's, renamed):
# DPF's CLAP (the MIDI and the state, without DPF's UI), a window of our own (TraceGlue.cpp on enkerli-dpf's glue,
# plugins/Trace/TracePageApple.mm), and clap-wrapper for the formats, as Consort's
# apple/CMakeLists.txt does:
#   macOS:  CLAP, VST3, AUv2 (an effect, aufx: audio passes through), and Trace.app
#   iPadOS: the AUv3, in an app that is also a standalone Trace (-G Xcode)
#
#   cmake -S apple -B build-mac -DCMAKE_BUILD_TYPE=Release && cmake --build build-mac --config Release
#   cmake -S apple -B build-ios -G Xcode -DCMAKE_SYSTEM_NAME=iOS -DTRACE_IOS_TEAM=XXXXXXXXXX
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

project(Trace VERSION 0.1.0 LANGUAGES C CXX OBJC OBJCXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

get_filename_component(TRACE_ROOT "${CMAKE_CURRENT_SOURCE_DIR}/.." ABSOLUTE)
get_filename_component(SUITE_ROOT "${TRACE_ROOT}/../.." ABSOLUTE)
set(CONSORT_ROOT "${SUITE_ROOT}/plugins/consort-dpf")
set(DPF "${CONSORT_ROOT}/dpf")
set(TRACE_SRC "${TRACE_ROOT}/plugins/Trace")

option(TRACE_INSTALL "Copy the macOS plug-ins into ~/Library/Audio/Plug-Ins" ON)
set(TRACE_IOS_TEAM "" CACHE STRING "Apple team that signs the iPad app")
set(TRACE_BUNDLE_ID "com.enkerli.trace")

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
    # MIDI passes through: this keeps Trace.app from hearing a port it plays to,
    # which would loop every message back into itself (Consort.app's script).
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${SUITE_ROOT}/plugins/consort-dpf/apple/clap-wrapper-no-feedback.cmake")
endif()

# ── The page, built in ───────────────────────────────────────────────────────
set(TRACE_PAGE "${TRACE_ROOT}/WebUI/index.html")
if(NOT EXISTS "${TRACE_PAGE}")
    message(FATAL_ERROR "Trace's page not found at ${TRACE_PAGE} (node plugins/trace-dpf/WebUI/build.mjs makes it)")
endif()
enkerli_dpf_embed_page(trace "${TRACE_PAGE}" TRACE_PAGE_C)   # trace_page_html[]
enkerli_dpf_entry_source(trace TRACE_ENTRY)                      # exports clap_entry

# ── The plugin: DPF's CLAP and the window ────────────────────────────────────
add_library(trace-impl STATIC
    "${DPF}/distrho/DistrhoPluginMain.cpp"
    "${TRACE_SRC}/TracePlugin.cpp"
    "${TRACE_SRC}/TracePageApple.mm"
    TraceGlue.cpp
    "${TRACE_PAGE_C}")
# Consort's page class (ConsortPageApple.hpp) is included by its path, so no
# folder of Consort's is searched (its DistrhoPluginInfo.h must not be found).
target_include_directories(trace-impl PRIVATE "${TRACE_SRC}" "${DPF}/distrho")
# DISTRHO_NAMESPACE: DPF's C++ under a name of Trace's own, so nothing of it
# can be taken for Consort's when both are loaded in one host.
target_compile_definitions(trace-impl PRIVATE TRACE_APPLE=1 DISTRHO_PLUGIN_TARGET_CLAP=1
    DISTRHO_NAMESPACE=TraceDISTRHO)
# DPF's entry, renamed (trace_dpf_clap_entry): TraceGlue.cpp wraps it, and
# the entry from enkerli_dpf_entry_source is the one exported.
enkerli_dpf_glue(trace-impl trace "${DPF}")
set_source_files_properties("${TRACE_SRC}/TracePageApple.mm" PROPERTIES COMPILE_OPTIONS "-fobjc-arc")
target_link_libraries(trace-impl PUBLIC clap clap-wrapper-extensions
    "-framework Foundation" "-framework WebKit" "-framework UniformTypeIdentifiers")
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    target_link_libraries(trace-impl PUBLIC "-framework UIKit")
    set(TRACE_FORMATS CLAP AUV3)
    set(TRACE_INSTALL OFF)   # the iPad gets the app (trace_ios_host), not a Plug-Ins folder
else()
    target_link_libraries(trace-impl PUBLIC "-framework AppKit")
    set(TRACE_FORMATS CLAP VST3 AUV2)
endif()

# ── The Mac app: Trace without a DAW ─────────────────────────────────────
# clap-wrapper's standalone around the same CLAP: a window with the page, which
# listens to the computer's input (the microphone, or an interface). Its icon
# is Resources/icon.png, made into an .icns here with macOS's own sips and
# iconutil, as for Consort.app.
set(TRACE_STANDALONE "")
set(TRACE_ICNS "")
if(NOT CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(TRACE_STANDALONE STANDALONE_CONFIGURATIONS standalone "Trace" "com.enkerli.trace")
    set(_iconset "${CMAKE_CURRENT_BINARY_DIR}/Trace.iconset")
    set(TRACE_ICNS "${CMAKE_CURRENT_BINARY_DIR}/Trace.icns")
    file(MAKE_DIRECTORY "${_iconset}")
    foreach(_px 16 32 128 256 512)
        math(EXPR _px2 "${_px} * 2")
        execute_process(COMMAND sips -z ${_px} ${_px} "${TRACE_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}.png" OUTPUT_QUIET ERROR_QUIET)
        execute_process(COMMAND sips -z ${_px2} ${_px2} "${TRACE_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}@2x.png" OUTPUT_QUIET ERROR_QUIET)
    endforeach()
    execute_process(COMMAND iconutil -c icns "${_iconset}" -o "${TRACE_ICNS}" RESULT_VARIABLE _icns_failed)
    if(_icns_failed OR NOT EXISTS "${TRACE_ICNS}")
        message(WARNING "Trace.icns not made (sips or iconutil failed): the Mac app gets the default icon")
        set(TRACE_ICNS "")
    endif()
endif()

make_clapfirst_plugins(
    TARGET_NAME trace
    IMPL_TARGET trace-impl
    OUTPUT_NAME "Trace"
    ENTRY_SOURCE "${TRACE_ENTRY}"
    BUNDLE_IDENTIFIER "${TRACE_BUNDLE_ID}"
    BUNDLE_VERSION ${PROJECT_VERSION}
    COPY_AFTER_BUILD ${TRACE_INSTALL}
    PLUGIN_FORMATS ${TRACE_FORMATS}
    AUV2_MANUFACTURER_NAME "Enkerli"
    AUV2_MANUFACTURER_CODE "Enke"
    AUV2_SUBTYPE_CODE "Trce"
    AUV2_INSTRUMENT_TYPE "aufx"   # an effect: the track passes through, and Trace can listen to it
    STANDALONE_MACOS_ICON "${TRACE_ICNS}"
    STANDALONE_WINDOW_SIZE "1000x760"   # the page's own size (TraceGlue.cpp)
    ${TRACE_STANDALONE})

# clap-wrapper copies the icon into the app as Resources/Icon.icns but leaves
# CFBundleIconFile empty, so Finder would show a blank app: name the icon, then
# sign the bundle again (ad hoc; the suite installer signs it properly).
if(TARGET trace_standalone AND TRACE_ICNS)
    add_custom_command(TARGET trace_standalone POST_BUILD
        COMMAND /usr/libexec/PlistBuddy -c "Set :CFBundleIconFile Icon" "$<TARGET_BUNDLE_DIR:trace_standalone>/Contents/Info.plist"
        # The app listens to the computer's input: macOS asks first, in these words.
        COMMAND plutil -replace NSMicrophoneUsageDescription -string "Trace listens to the input you choose, to trace the pitch of what you play or sing." "$<TARGET_BUNDLE_DIR:trace_standalone>/Contents/Info.plist"
        COMMAND codesign --force --sign - "$<TARGET_BUNDLE_DIR:trace_standalone>"
        VERBATIM)
endif()

# ── The iPad's app: holds the AUv3, and is a standalone Trace ────────────
# The Take Player's, with Trace's names. With the suite's App Group the app
# and its AUv3 share the suite library with the other apps;
# without it, each keeps its own.
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    add_executable(trace_ios_host)
    # TraceSceneDelegate (enkerli-dpf): iPadOS 27 stops apps without a scene at launch.
    target_sources(trace_ios_host PRIVATE "${TRACE_ENTRY}")
    enkerli_dpf_ios_scene(trace_ios_host TraceSceneDelegate TRACE_SCENE_PLIST)
    target_link_libraries(trace_ios_host PRIVATE trace-impl)
    target_add_auv3_standalone_ios_wrapper(
        TARGET trace_ios_host
        AUV3_TARGET trace_auv3
        OUTPUT_NAME "Trace"
        BUNDLE_IDENTIFIER "${TRACE_BUNDLE_ID}"
        BUNDLE_VERSION ${PROJECT_VERSION}
        AU_TYPE "aufx"
        AU_SUBTYPE "Trce"
        AU_MANUFACTURER "Enke"
        DEVELOPMENT_TEAM "${TRACE_IOS_TEAM}"
        ICON_ASSET_CATALOG "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets"   # Resources/icon.png
        EXTRA_INFO_PLIST_ENTRIES "${TRACE_SCENE_PLIST}${ENKERLI_SUITE_ICLOUD_PLIST}<key>NSMicrophoneUsageDescription</key><string>Trace listens to the microphone, to trace the pitch of what you play or sing.</string>")
    # The AUv3 shows Trace's icon too (in AUM and other hosts), as the app does.
    target_sources(trace_auv3 PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets")
    set_target_properties(trace_auv3 PROPERTIES XCODE_ATTRIBUTE_ASSETCATALOG_COMPILER_APPICON_NAME "AppIcon")
endif()
# The library code is in every build; the App Group only on the iPad.
enkerli_suite_app_group(trace-impl trace_ios_host trace_auv3)
