// SPDX-License-Identifier: CC0-1.0
//
// A way around a CardenzaHAL bug (storage/io_queue.cpp, at 7f72ecf), for the suite's Cardenza firmware.
//
// The card's task ends itself after 10 s with nothing to do, but it calls vTaskDelete(nullptr) inside the
// lock_guard on its g_mutex: a task that deletes itself never returns, so the lock is never released. The next
// Io::Run or Io::Post (every settings change goes through one: SettingsFile::Changed) then waits for that lock
// forever, on the caller's task, usually the main one: the screen and the keys stop while the audio task plays
// on. In practice: change a setting, wait more than about 11 s, change another, and the firmware is stuck (with a
// card in, where settings are saved; and in the web simulator).
//
// Until the HAL lets go of the lock before it deletes the task, KeepCardTaskAwake (called from the main loop)
// hands the task a job that does nothing every few seconds, so it never sits idle long enough to end. That keeps
// its stack (CONFIG_CARDENZA_HAL_STORAGE_IO_STACK, 5 KB) for good. When the task cannot be made (no RAM: the
// simulator, sometimes) it stops trying; without a task there is no lock left held either.
#pragma once

#include <cstdint>

#include "esp_timer.h"
#include "storage/io_queue.h"
#include "storage/storage.h"

namespace cardenza {

inline void KeepCardTaskAwake()
{
    static int64_t last = 0;
    static bool gaveUp = false;
    const int64_t now = esp_timer_get_time();
    if (gaveUp || now - last < 4000000) return;   // every 4 s: well inside the task's 10 s
    last = now;
    if (!CardenzaHAL::Storage::IsMounted()) return;
    if (!CardenzaHAL::Storage::Io::Post([](void*) {}, nullptr)) gaveUp = true;
}

}  // namespace cardenza
