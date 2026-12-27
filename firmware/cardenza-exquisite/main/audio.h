// SPDX-License-Identifier: CC0-1.0
// Exquisite Fingerings' sound: Clair's synth on both cores, fed by the keys (through Play) and by USB MIDI in. What
// the keys play also goes out over USB MIDI. Every note sounding is counted, wherever it came from, for the screen.
#pragma once

#include <cstdint>

namespace exquisite::audio {

/** Starts the synth and its two tasks; false when the audio output cannot start. */
bool Start(int patch);

void Play(uint8_t status, uint8_t a, uint8_t b);   // a MIDI message from the keys: to the synth and out
void Panic();                                      // all notes off, everywhere
void SetPatch(int patch);                          // Clair's six sounds

int Patch();
int Voices();
int LoadPermille();
int TakePeakPermille();
bool Sounding(int note);                           // held now, from the keys or USB MIDI

}  // namespace exquisite::audio
