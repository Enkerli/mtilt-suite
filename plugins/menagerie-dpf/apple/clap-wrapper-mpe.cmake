# Tells hosts that Menagerie's Audio Unit plays MPE (kAudioUnitProperty_SupportsMPE), as its CLAP already does
# (DISTRHO_PLUGIN_WANT_MIDI_AS_MPE declares the MIDI-MPE dialect). Logic Pro, MainStage and GarageBand send an MPE
# controller's note-per-channel MIDI to an instrument only when it says so; without it they fold the channels into
# one, and per-note bends and pressure are lost.
#
# This edits clap-wrapper's fetched copy (in the build folder) of its AUv2 wrapper: the property is answered as
# read-only, 1, before the SDK's own default (0). Only Menagerie's build fetches with this script, so the other
# suite pieces are unchanged.
#
# Run with -DCW_SOURCE=<clap-wrapper source dir>. Safe to run again: it looks for its own marker first. Each anchor
# must be found exactly as written, or nothing is changed and the build says so.

set(_file "${CW_SOURCE}/src/wrapasauv2.cpp")
if(NOT EXISTS "${_file}")
    message(WARNING "clap-wrapper-mpe: ${_file} not found; the Audio Unit won't say it plays MPE")
    return()
endif()

file(READ "${_file}" _src)
set(_marker "enkerli: the AU plays MPE")
string(FIND "${_src}" "${_marker}" _done)
if(NOT _done EQUAL -1)
    return()
endif()

# ── GetPropertyInfo ──────────────────────────────────────────────────────────
set(_old1 [=[      case kMusicDeviceProperty_SupportsStartStopNote:
        outWritable = true;
        outDataSize = sizeof(UInt32);
        return noErr;]=])
set(_new1 [=[      case kAudioUnitProperty_SupportsMPE:  // enkerli: the AU plays MPE
        outWritable = false;
        outDataSize = sizeof(UInt32);
        return noErr;
      case kMusicDeviceProperty_SupportsStartStopNote:
        outWritable = true;
        outDataSize = sizeof(UInt32);
        return noErr;]=])

# ── GetProperty ──────────────────────────────────────────────────────────────
set(_old2 [=[      case kMusicDeviceProperty_SupportsStartStopNote:
        // TODO: change this when figured out how the NoteParamsControlValue actually do work.]=])
set(_new2 [=[      case kAudioUnitProperty_SupportsMPE:  // enkerli: the AU plays MPE
        *static_cast<UInt32 *>(outData) = 1;
        return noErr;
      case kMusicDeviceProperty_SupportsStartStopNote:
        // TODO: change this when figured out how the NoteParamsControlValue actually do work.]=])

foreach(_i 1 2)
    string(FIND "${_src}" "${_old${_i}}" _at)
    if(_at EQUAL -1)
        message(WARNING "clap-wrapper-mpe: anchor ${_i} not found in ${_file}; the Audio Unit won't say it plays MPE")
        return()
    endif()
endforeach()

string(REPLACE "${_old1}" "${_new1}" _src "${_src}")
string(REPLACE "${_old2}" "${_new2}" _src "${_src}")
file(WRITE "${_file}" "${_src}")
message(STATUS "clap-wrapper-mpe: the Audio Unit says it plays MPE")
