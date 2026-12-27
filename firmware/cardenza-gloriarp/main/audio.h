// SPDX-License-Identifier: CC0-1.0
// GloriArp's sound and clock: Clair (packages/clair/cpp) on both cores, a 4/4 clock, the loop it plays and the bars it
// hears. Everything here runs in the audio task (core 1), from IRAM; main.cpp talks to it through these calls only.
#pragma once

#include <cstdint>

namespace gloriarp::audio {

/** One note of the loop the clock plays: quarter notes from the loop's start. ch 1–16; 16 is the backing (kept off USB). */
struct LoopNote
{
    float start, len;
    uint8_t pitch, vel, ch;
};

inline constexpr int kLoopMax = 8192;     // 16 bars x 8 rounds x 3 parts, with room (PSRAM: 98 KB a buffer)
inline constexpr int kBackingChannel = 16;

struct Loop
{
    int count = 0;
    float lengthQ = 16;
    LoopNote notes[kLoopMax];   // sorted by start
};

/** One note of a bar heard while listening: quarter notes from the bar's start (as live.ts's CapturedNote). */
struct HeardNote
{
    float start, len;
    uint8_t pitch, vel, ch;
};

inline constexpr int kHeardMax = 64;

struct HeardBar
{
    int index = 0;              // bars since the clock started
    int count = 0;
    HeardNote notes[kHeardMax];
};

/** The synth and the two tasks. Call from app_main (Clair's constructor needs the FPU ready). False: no sound. */
bool Start(int patch);

/** A message played on the keys: to the synth and out over USB MIDI, and heard while listening (as USB MIDI in is). */
void Play(uint8_t status, uint8_t a, uint8_t b);
void Panic();
void SetPatch(int patch);

/** The clock: run from bar 1, or stop (everything it played let go). */
void Run(bool run);
void SetTempo(int bpm);
/** Listening: what is played (the keys, USB MIDI) is cut into bars for NextHeard. */
void SetListening(bool listening);

/** The loop buffer not playing: fill it, then Publish(). The clock takes it at the next barline. */
Loop& Draft();
void Publish();

bool NextHeard(HeardBar& out);

/** Quarter notes since the clock started; negative when stopped. */
double Position();
int Patch();
int Voices();
int LoadPermille();
int TakePeakPermille();
bool Sounding(int note);

}  // namespace gloriarp::audio
