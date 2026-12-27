// SPDX-License-Identifier: CC0-1.0
// The Take Player's sound: Clair's synth on both cores, a take's MIDI sent on its own clock (to Clair when Clair is
// what is heard, and always out over USB MIDI), and one of the take's recordings streamed from the card or from the
// firmware's own takes, mixed in. USB MIDI in plays Clair too, to play along.
#pragma once

#include <cstdint>
#include <vector>

#include "TakeFile.hpp"

namespace takeplayer::audio {

/** A take's MIDI as the audio task plays it: every channel message, by time. Main owns it. */
struct Program
{
    struct Event
    {
        double t;
        uint8_t bytes[3];
        uint8_t size;
    };
    std::vector<Event> events;
    double length = 0;   // seconds: where playing ends (or loops)
};

/** A recording to stream: a WAV on the card (the stream task opens and closes it) or one in flash. */
struct Sound
{
    char path[200] = {};               // the file on the card ("" when built in)
    const uint8_t* memory = nullptr;   // the WAV file's bytes, when built in
    takefile::WavInfo wav;
    double start = 0;                  // where it begins in the take, seconds
    bool valid() const { return (path[0] != 0 || memory != nullptr) && wav.rate > 0 && wav.channels > 0; }
};

bool Start(int patch);

/** A take's MIDI (nullptr: none). Stops playing; returns once the audio task has let go of the last one. */
void Load(const Program* program);
/** The recording heard (an invalid one: none, the take's MIDI through Clair instead when `synth`). */
void Hear(const Sound& sound, bool synth);
/** true: lets go of every file on the card (before lending it to a computer), returning once they are closed, and
 *  opens none until called with false. */
void CloseFiles(bool close);

void Play(bool play);
void Seek(double seconds);
void SetLoop(bool loop);

void Midi(uint8_t status, uint8_t a, uint8_t b);   // a message of our own: to Clair and out
void Panic();
void SetPatch(int patch);

double Position();      // seconds into the take
bool Playing();
bool Waiting();         // playing, but the recording is still on its way from the card
int Patch();
int LoadPermille();
int TakePeakPermille();
int Underruns();        // blocks the recording came late for, since the start
bool Sounding(int note);

}  // namespace takeplayer::audio
