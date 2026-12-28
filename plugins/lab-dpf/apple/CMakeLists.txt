# The Lab on Apple platforms (Menagerie's apple/CMakeLists.txt, renamed; the Lab plays Menagerie's core):
# DPF's CLAP (the MIDI and the state, without DPF's UI), a window of our own (LabGlue.cpp on enkerli-dpf's glue,
# plugins/Lab/LabPageApple.mm), and clap-wrapper for the formats, as Consort's
# apple/CMakeLists.txt does:
#   macOS:  CLAP, VST3, AUv2 (an instrument, aumu, with MIDI out), and Lab.app
#   iPadOS: the AUv3, in an app that is also a standalone Lab (-G Xcode)
#
#   cmake -S apple -B build-mac -DCMAKE_BUILD_TYPE=Release && cmake --build build-mac --config Release
#   cmake -S apple -B build-ios -G Xcode -DCMAKE_SYSTEM_NAME=iOS -DLAB_IOS_TEAM=XXXXXXXXXX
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

project(Lab VERSION 0.1.0 LANGUAGES C CXX OBJC OBJCXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

get_filename_component(LAB_ROOT "${CMAKE_CURRENT_SOURCE_DIR}/.." ABSOLUTE)
get_filename_component(SUITE_ROOT "${LAB_ROOT}/../.." ABSOLUTE)
set(CONSORT_ROOT "${SUITE_ROOT}/plugins/consort-dpf")
set(DPF "${CONSORT_ROOT}/dpf")
set(LAB_SRC "${LAB_ROOT}/plugins/Lab")

option(LAB_INSTALL "Copy the macOS plug-ins into ~/Library/Audio/Plug-Ins" ON)
set(LAB_IOS_TEAM "" CACHE STRING "Apple team that signs the iPad app")
set(LAB_BUNDLE_ID "com.enkerli.lab")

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
    # MIDI passes through: this keeps Lab.app from hearing a port it plays to,
    # which would loop every message back into itself (Consort.app's script).
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${SUITE_ROOT}/plugins/consort-dpf/apple/clap-wrapper-no-feedback.cmake")
    # The Audio Unit says it plays MPE, so Logic and MainStage send a note per channel (Menagerie's script).
    execute_process(COMMAND "${CMAKE_COMMAND}" -DCW_SOURCE=${clap-wrapper_SOURCE_DIR}
        -P "${SUITE_ROOT}/plugins/menagerie-dpf/apple/clap-wrapper-mpe.cmake")
endif()

# ── The page, built in ───────────────────────────────────────────────────────
set(LAB_PAGE "${LAB_ROOT}/WebUI/index.html")
if(NOT EXISTS "${LAB_PAGE}")
    message(FATAL_ERROR "Lab's page not found at ${LAB_PAGE} (node plugins/lab-dpf/WebUI/build.mjs makes it)")
endif()
enkerli_dpf_embed_page(lab "${LAB_PAGE}" LAB_PAGE_C)   # lab_page_html[]
enkerli_dpf_entry_source(lab LAB_ENTRY)                      # exports clap_entry

# ── The plugin: DPF's CLAP and the window ────────────────────────────────────
add_library(lab-impl STATIC
    "${DPF}/distrho/DistrhoPluginMain.cpp"
    "${LAB_SRC}/LabPlugin.cpp"
    "${LAB_SRC}/LabPageApple.mm"
    LabGlue.cpp
    "${LAB_PAGE_C}")
# Consort's page class (ConsortPageApple.hpp) is included by its path, so no
# folder of Consort's is searched (its DistrhoPluginInfo.h must not be found).
target_include_directories(lab-impl PRIVATE "${LAB_SRC}" "${DPF}/distrho")
# DISTRHO_NAMESPACE: DPF's C++ under a name of Lab's own, so nothing of it
# can be taken for Consort's when both are loaded in one host.
target_compile_definitions(lab-impl PRIVATE LAB_APPLE=1 DISTRHO_PLUGIN_TARGET_CLAP=1
    DISTRHO_NAMESPACE=LabDISTRHO)
# DPF's entry, renamed (lab_dpf_clap_entry): LabGlue.cpp wraps it, and
# the entry from enkerli_dpf_entry_source is the one exported.
enkerli_dpf_glue(lab-impl lab "${DPF}")
set_source_files_properties("${LAB_SRC}/LabPageApple.mm" PROPERTIES COMPILE_OPTIONS "-fobjc-arc")
target_link_libraries(lab-impl PUBLIC clap clap-wrapper-extensions
    "-framework Foundation" "-framework WebKit" "-framework UniformTypeIdentifiers")
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    target_link_libraries(lab-impl PUBLIC "-framework UIKit")
    set(LAB_FORMATS CLAP AUV3)
    set(LAB_INSTALL OFF)   # the iPad gets the app (lab_ios_host), not a Plug-Ins folder
else()
    target_link_libraries(lab-impl PUBLIC "-framework AppKit")
    set(LAB_FORMATS CLAP VST3 AUV2)
endif()

# ── The Mac app: Lab without a DAW ─────────────────────────────────────
# clap-wrapper's standalone around the same CLAP: a window with the page, which
# plays its presets through the computer's output itself. Its icon
# is Resources/icon.png, made into an .icns here with macOS's own sips and
# iconutil, as for Consort.app.
set(LAB_STANDALONE "")
set(LAB_ICNS "")
if(NOT CMAKE_SYSTEM_NAME STREQUAL "iOS")
    set(LAB_STANDALONE STANDALONE_CONFIGURATIONS standalone "Lab" "com.enkerli.lab")
    set(_iconset "${CMAKE_CURRENT_BINARY_DIR}/Lab.iconset")
    set(LAB_ICNS "${CMAKE_CURRENT_BINARY_DIR}/Lab.icns")
    file(MAKE_DIRECTORY "${_iconset}")
    foreach(_px 16 32 128 256 512)
        math(EXPR _px2 "${_px} * 2")
        execute_process(COMMAND sips -z ${_px} ${_px} "${LAB_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}.png" OUTPUT_QUIET ERROR_QUIET)
        execute_process(COMMAND sips -z ${_px2} ${_px2} "${LAB_ROOT}/Resources/icon.png"
                        --out "${_iconset}/icon_${_px}x${_px}@2x.png" OUTPUT_QUIET ERROR_QUIET)
    endforeach()
    execute_process(COMMAND iconutil -c icns "${_iconset}" -o "${LAB_ICNS}" RESULT_VARIABLE _icns_failed)
    if(_icns_failed OR NOT EXISTS "${LAB_ICNS}")
        message(WARNING "Lab.icns not made (sips or iconutil failed): the Mac app gets the default icon")
        set(LAB_ICNS "")
    endif()
endif()

make_clapfirst_plugins(
    TARGET_NAME lab
    IMPL_TARGET lab-impl
    OUTPUT_NAME "Lab"
    ENTRY_SOURCE "${LAB_ENTRY}"
    BUNDLE_IDENTIFIER "${LAB_BUNDLE_ID}"
    BUNDLE_VERSION ${PROJECT_VERSION}
    COPY_AFTER_BUILD ${LAB_INSTALL}
    PLUGIN_FORMATS ${LAB_FORMATS}
    AUV2_MANUFACTURER_NAME "Enkerli"
    AUV2_MANUFACTURER_CODE "Enke"
    AUV2_SUBTYPE_CODE "MLab"
    AUV2_INSTRUMENT_TYPE "aumu"   # an instrument: its sound into the host
    STANDALONE_MACOS_ICON "${LAB_ICNS}"
    STANDALONE_WINDOW_SIZE "900x720"   # the page's own size (LabGlue.cpp)
    ${LAB_STANDALONE})

# clap-wrapper copies the icon into the app as Resources/Icon.icns but leaves
# CFBundleIconFile empty, so Finder would show a blank app: name the icon, then
# sign the bundle again (ad hoc; the suite installer signs it properly).
if(TARGET lab_standalone AND LAB_ICNS)
    add_custom_command(TARGET lab_standalone POST_BUILD
        COMMAND /usr/libexec/PlistBuddy -c "Set :CFBundleIconFile Icon" "$<TARGET_BUNDLE_DIR:lab_standalone>/Contents/Info.plist"
        COMMAND codesign --force --sign - "$<TARGET_BUNDLE_DIR:lab_standalone>"
        VERBATIM)
endif()

# ── The iPad's app: holds the AUv3, and is a standalone Lab ────────────
# The Take Player's, with Lab's names. With the suite's App Group the app
# and its AUv3 share the suite library (where presets are kept) with the other apps;
# without it, each keeps its own.
if(CMAKE_SYSTEM_NAME STREQUAL "iOS")
    add_executable(lab_ios_host)
    # LabSceneDelegate (enkerli-dpf): iPadOS 27 stops apps without a scene at launch.
    target_sources(lab_ios_host PRIVATE "${LAB_ENTRY}")
    enkerli_dpf_ios_scene(lab_ios_host LabSceneDelegate LAB_SCENE_PLIST)
    target_link_libraries(lab_ios_host PRIVATE lab-impl)
    target_add_auv3_standalone_ios_wrapper(
        TARGET lab_ios_host
        AUV3_TARGET lab_auv3
        OUTPUT_NAME "Lab"
        BUNDLE_IDENTIFIER "${LAB_BUNDLE_ID}"
        BUNDLE_VERSION ${PROJECT_VERSION}
        AU_TYPE "aumu"
        AU_SUBTYPE "MLab"
        AU_MANUFACTURER "Enke"
        DEVELOPMENT_TEAM "${LAB_IOS_TEAM}"
        ICON_ASSET_CATALOG "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets"   # Resources/icon.png
        EXTRA_INFO_PLIST_ENTRIES "${LAB_SCENE_PLIST}${ENKERLI_SUITE_ICLOUD_PLIST}")
    # The AUv3 shows Lab's icon too (in AUM and other hosts), as the app does.
    target_sources(lab_auv3 PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/Assets.xcassets")
    set_target_properties(lab_auv3 PROPERTIES XCODE_ATTRIBUTE_ASSETCATALOG_COMPILER_APPICON_NAME "AppIcon")
endif()
# The library code is in every build; the App Group only on the iPad.
enkerli_suite_app_group(lab-impl lab_ios_host lab_auv3)
