# Menagerie on Apple platforms (the Take Player's apple/CMakeLists.txt, itself GloriArp's, renamed):
# DPF's CLAP (the MIDI and the state, without DPF's UI), a window of our own (MenagerieGlue.cpp on enkerli-dpf's glue,
# plugins/Menagerie/MenageriePageApple.mm), and clap-wrapper for the formats, as Consort's
# apple/CMakeLists.txt does:
#   macOS:  CLAP, VST3, AUv2 (an instrument, aumu, with MIDI out), and Menagerie.app
#   iPadOS: the AUv3, in an app that is also a standalone Menagerie (-G Xcode)
#
#   cmake -S apple -B build-mac -DCMAKE_BUILD_TYPE=Release && cmake --build build-mac --config Release
#   cmake -S apple -B build-ios -G Xcode -DCMAKE_SYSTEM_NAME=iOS -DMENAGERIE_IOS_TEAM=XXXXXXXXXX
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

project(Menagerie VERSION 0.1.0 LANGUAGES C CXX OBJC OBJCXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

get_filename_component(MENAGERIE_ROOT "${CMAKE_CURRENT_SOURCE_DIR}/.." ABSOLUTE)
get_filename_component(SUITE_ROOT "${MENAGERIE_ROOT}/../.." ABSOLUTE)
set(CONSORT_ROOT "${SUITE_ROOT}/plugins/consort-dpf")
set(DPF "${CONSORT_ROOT}/dpf")
set(MENAGERIE_SRC "${MENAGERIE_ROOT}/plugins/Menagerie")

option(MENAGERIE_INSTALL "Copy the macOS plug-ins into ~/Library/Audio/Plug-Ins" ON)
set(MENAGERIE_IOS_TEAM "" CACHE STRING "Apple team that signs the iPad app")
set(MENAGERIE_BUNDLE_ID "com.enkerli.menagerie")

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
    # MIDI passes through: this keeps Menagerie.app from hearing a port it plays to,
    # which would loop every message back into itself (Consort.app's script).
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${SUITE_ROOT}/plugins/consort-dpf/apple/clap-wrapper-no-feedback.cmake")
    # The Audio Unit says it plays MPE, so Logic and MainStage send a note per channel (this folder's script).
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${MENAGERIE_ROOT}/apple/clap-wrapper-mpe.cmake")
endif()

# ── The page, built in ───────────────────────────────────────────────────────
set(MENAGERIE_PAGE "${MENAGERIE_ROOT}/WebUI/index.html")
if(NOT EXISTS "${MENAGERIE_PAGE}")
    message(FATAL_ERROR "Menagerie's page not found at ${MENAGERIE_PAGE} (node plugins/menagerie-dpf/WebUI/build.mjs makes it)")
endif()
enkerli_dpf_embed_page(menagerie "${MENAGERIE_PAGE}" MENAGERIE_PAGE_C)   # menagerie_page_html[]
enkerli_dpf_entry_source(menagerie MENAGERIE_ENTRY)                      # exports clap_entry

# ── The plugin: DPF's CLAP and the window ────────────────────────────────────
add_library(menagerie-impl STATIC
    "${DPF}/distrho/DistrhoPluginMain.cpp"
    "${MENAGERIE_SRC}/MenageriePlugin.cpp"
    "${MENAGERIE_SRC}/MenageriePageApple.mm"
    MenagerieGlue.cpp
    "${MENAGERIE_PAGE_C}")
# Consort's page class (ConsortPageApple.hpp) is included by its path, so no
# folder of Consort's is searched (its DistrhoPluginInfo.h must not be found).
target_include_directories(menagerie-impl PRIVATE "${MENAGERIE_SRC}" "${DPF}/distrho")
# DISTRHO_NAMESPACE: DPF's C++ under a name of Menagerie's own, so nothing of it
# can be taken for Consort's when both are loaded in one host.
target_compile_definitions(menagerie-impl PRIVATE MENAGERIE_APPLE=1 DISTRHO_PLUGIN_TARGET_CLAP=1
    DISTRHO_NAMESPACE=MenagerieDISTRHO)
# DPF's entry, renamed (menagerie_dpf_clap_entry): MenagerieGlue.cpp wraps it, and
# the entry from enkerli_dpf_entry_source is the one exported.
enkerli_dpf_glue(menagerie-impl menagerie "${DPF}")
set_source_files_properties("${MENAGERIE_SRC}/MenageriePageApple.mm" PROPERTIES COMPILE_OPTIONS "-fobjc-arc")
target_link_libraries(menagerie-impl PUBLIC clap clap-wrapper-extensions
    "-framework Foundation" "-framework WebKit" "-framework UniformTypeIdentifiers")
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    target_link_libraries(menagerie-impl PUBLIC "-framework UIKit")
    set(MENAGERIE_FORMATS CLAP AUV3)
    set(MENAGERIE_INSTALL OFF)   # the iPad gets the app (menagerie_ios_host), not a Plug-Ins folder
else()
    target_link_libraries(menagerie-impl PUBLIC "-framework AppKit")
    set(MENAGERIE_FORMATS CLAP VST3 AUV2)
endif()

# ── The Mac app: Menagerie without a DAW ─────────────────────────────────────
# clap-wrapper's standalone around the same CLAP: a window with the page, which
# plays its presets through the computer's output itself. Its icon
# is Resources/icon.png, made into an .icns here with macOS's own sips and
# iconutil, as for Consort.app.
set(MENAGERIE_STANDALONE "")
set(MENAGERIE_ICNS "")
if(NOT CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(MENAGERIE_STANDALONE STANDALONE_CONFIGURATIONS standalone "Menagerie" "com.enkerli.menagerie")
    set(_iconset "${CMAKE_CURRENT_BINARY_DIR}/Menagerie.iconset")
    set(MENAGERIE_ICNS "${CMAKE_CURRENT_BINARY_DIR}/Menagerie.icns")
    file(MAKE_DIRECTORY "${_iconset}")
    foreach(_px 16 32 128 256 512)
        math(EXPR _px2 "${_px} * 2")
        execute_process(COMMAND sips -z ${_px} ${_px} "${MENAGERIE_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}.png" OUTPUT_QUIET ERROR_QUIET)
        execute_process(COMMAND sips -z ${_px2} ${_px2} "${MENAGERIE_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}@2x.png" OUTPUT_QUIET ERROR_QUIET)
    endforeach()
    execute_process(COMMAND iconutil -c icns "${_iconset}" -o "${MENAGERIE_ICNS}" RESULT_VARIABLE _icns_failed)
    if(_icns_failed OR NOT EXISTS "${MENAGERIE_ICNS}")
        message(WARNING "Menagerie.icns not made (sips or iconutil failed): the Mac app gets the default icon")
        set(MENAGERIE_ICNS "")
    endif()
endif()

make_clapfirst_plugins(
    TARGET_NAME menagerie
    IMPL_TARGET menagerie-impl
    OUTPUT_NAME "Menagerie"
    ENTRY_SOURCE "${MENAGERIE_ENTRY}"
    BUNDLE_IDENTIFIER "${MENAGERIE_BUNDLE_ID}"
    BUNDLE_VERSION ${PROJECT_VERSION}
    COPY_AFTER_BUILD ${MENAGERIE_INSTALL}
    PLUGIN_FORMATS ${MENAGERIE_FORMATS}
    AUV2_MANUFACTURER_NAME "Enkerli"
    AUV2_MANUFACTURER_CODE "Enke"
    AUV2_SUBTYPE_CODE "Mnag"
    AUV2_INSTRUMENT_TYPE "aumu"   # an instrument: its sound into the host
    STANDALONE_MACOS_ICON "${MENAGERIE_ICNS}"
    STANDALONE_WINDOW_SIZE "900x720"   # the page's own size (MenagerieGlue.cpp)
    ${MENAGERIE_STANDALONE})

# clap-wrapper copies the icon into the app as Resources/Icon.icns but leaves
# CFBundleIconFile empty, so Finder would show a blank app: name the icon, then
# sign the bundle again (ad hoc; the suite installer signs it properly).
if(TARGET menagerie_standalone AND MENAGERIE_ICNS)
    add_custom_command(TARGET menagerie_standalone POST_BUILD
        COMMAND /usr/libexec/PlistBuddy -c "Set :CFBundleIconFile Icon" "$<TARGET_BUNDLE_DIR:menagerie_standalone>/Contents/Info.plist"
        COMMAND codesign --force --sign - "$<TARGET_BUNDLE_DIR:menagerie_standalone>"
        VERBATIM)
endif()

# ── The iPad's app: holds the AUv3, and is a standalone Menagerie ────────────
# The Take Player's, with Menagerie's names. With the suite's App Group the app
# and its AUv3 share the suite library (where presets are kept) with the other apps;
# without it, each keeps its own.
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    add_executable(menagerie_ios_host)
    # MenagerieSceneDelegate (enkerli-dpf): iPadOS 27 stops apps without a scene at launch.
    target_sources(menagerie_ios_host PRIVATE "${MENAGERIE_ENTRY}")
    enkerli_dpf_ios_scene(menagerie_ios_host MenagerieSceneDelegate MENAGERIE_SCENE_PLIST)
    target_link_libraries(menagerie_ios_host PRIVATE menagerie-impl)
    target_add_auv3_standalone_ios_wrapper(
        TARGET menagerie_ios_host
        AUV3_TARGET menagerie_auv3
        OUTPUT_NAME "Menagerie"
        BUNDLE_IDENTIFIER "${MENAGERIE_BUNDLE_ID}"
        BUNDLE_VERSION ${PROJECT_VERSION}
        AU_TYPE "aumu"
        AU_SUBTYPE "Mnag"
        AU_MANUFACTURER "Enke"
        DEVELOPMENT_TEAM "${MENAGERIE_IOS_TEAM}"
        ICON_ASSET_CATALOG "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets"   # Resources/icon.png
        EXTRA_INFO_PLIST_ENTRIES "${MENAGERIE_SCENE_PLIST}${ENKERLI_SUITE_ICLOUD_PLIST}")
    # The AUv3 shows Menagerie's icon too (in AUM and other hosts), as the app does.
    target_sources(menagerie_auv3 PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets")
    set_target_properties(menagerie_auv3 PROPERTIES XCODE_ATTRIBUTE_ASSETCATALOG_COMPILER_APPICON_NAME "AppIcon")
endif()
# The library code is in every build; the App Group only on the iPad.
enkerli_suite_app_group(menagerie-impl menagerie_ios_host menagerie_auv3)
