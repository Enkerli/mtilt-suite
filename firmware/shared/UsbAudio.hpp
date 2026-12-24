// SPDX-License-Identifier: CC0-1.0
//
// USB audio for the suite's Cardenza firmware, in one place: the Cardenza is an audio device on the computer
// (CardenzaHAL's USB Audio 2.0, stereo int16 at 44.1 kHz, both ways). Call UsbAudioExchange on every block, just
// before it goes to the speaker:
//   - the computer records the block (what the firmware plays, and only that);
//   - what the computer plays is mixed into the block for the speaker, at the computer's own volume and mute.
//     It is not sent back, so nothing loops.
// The firmware's USB::Config needs audio = true (its default). Call it from one task only (it keeps a buffer).
#pragma once

#include <algorithm>
#include <cmath>
#include <cstddef>
#include <cstdint>

#include "usb/usb.h"

namespace cardenza {

inline void UsbAudioExchange(int16_t* stereo, std::size_t frames)
{
    namespace USB = CardenzaHAL::USB;
    USB::AudioWrite(stereo, frames);
    constexpr std::size_t kChunk = 256;
    static int16_t host[2 * kChunk];
    for (std::size_t done = 0; done < frames;)
    {
        const std::size_t want = std::min(kChunk, frames - done);
        const std::size_t got = USB::AudioRead(host, want);
        if (got == 0) break;
        if (!USB::HostMuted())
        {
            const float gain = std::pow(10.0f, static_cast<float>(USB::HostVolume()) / (256.0f * 20.0f));
            int16_t* out = stereo + 2 * done;
            for (std::size_t i = 0; i < 2 * got; ++i)
                out[i] = static_cast<int16_t>(std::max(-32768.0f, std::min(32767.0f, out[i] + host[i] * gain)));
        }
        done += got;
    }
}

}  // namespace cardenza
