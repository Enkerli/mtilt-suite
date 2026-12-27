// SPDX-License-Identifier: CC0-1.0
// The Take Player's audio: Clair's synth rendered on both cores (as the Clair firmware does), a take's MIDI played on
// the take's clock block by block (128 frames, 2.9 ms), and a recording streamed into a ring in PSRAM by a task of
// its own (the card is slow and uneven; the audio task never waits for it), resampled to 44.1 kHz and mixed in.
//
// The ring holds the recording's frames by their number in the file (absolute, so a seek is a new start number,
// not a flush): the stream task writes from `start`, the audio task reads from the same place. Each restart (a seek,
// play, another recording) is a generation: the audio task reads the ring only once the stream task has started
// that generation, and holds the take's clock until a quarter of a second is in (or the file has ended), so MIDI and
// recording start together.

#include "audio.h"

#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstring>

#include <driver/i2s_std.h>
#include <esp_heap_caps.h>
#include <esp_log.h>
#include <esp_timer.h>
#include <fcntl.h>
#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <freertos/task.h>
#include <unistd.h>

#include "audio/audio.h"
#include "usb/usb.h"

#include "Clair.hpp"
#include "UsbAudio.hpp"

namespace takeplayer::audio {
namespace {

namespace HalAudio = CardenzaHAL::Audio;
namespace USB = CardenzaHAL::USB;

constexpr char kTag[] = "takeplayer-audio";
constexpr double kRate = 44100;
constexpr int kPolyphony = 10;
constexpr int kBlock = 128;
constexpr int64_t kRingFrames = 1 << 17;   // 3 s at 44.1 kHz, stereo 16-bit: 512 KB of PSRAM
constexpr int kChunk = 2048;               // frames a card read
constexpr float kSoundGain = 0.9f;
static_assert(kBlock == clair::Synth::kBlock, "blocks of the synth's own size");

enum Kind : uint8_t { kMidi, kPanic, kPatch, kPlay, kStop, kSeek, kLoop, kLoad, kHear };

struct Event
{
    uint8_t kind = 0;
    uint8_t data[3] = {};
    double value = 0;
    const Program* program = nullptr;
    Sound sound;
};

QueueHandle_t g_events = nullptr;
clair::Synth* g_synth = nullptr;
TaskHandle_t g_audioTask = nullptr, g_voiceTask = nullptr, g_streamTask = nullptr;
float g_otherLeft[kBlock], g_otherRight[kBlock];

std::atomic<int> g_patch{0}, g_loadPermille{0}, g_peakPermille{0}, g_underruns{0};
std::atomic<uint8_t> g_sounding[128];
std::atomic<double> g_position{0};
std::atomic<bool> g_playingOut{false}, g_waitingOut{false};
std::atomic<uint32_t> g_loadAck{0};

// ---- The stream (shared between the audio task and the stream task) ---------------------------------------------

struct Request
{
    uint32_t gen = 0;
    Sound sound;
    int64_t start = 0;   // the first frame wanted
};

portMUX_TYPE g_requestLock = portMUX_INITIALIZER_UNLOCKED;
Request g_request;                          // the audio task's latest; the stream task copies it
std::atomic<uint32_t> g_gen{0};             // the audio task's generation
std::atomic<uint32_t> g_streamGen{0};       // the generation the ring holds
std::atomic<int64_t> g_writeFrame{0}, g_readFrame{0};
std::atomic<bool> g_eof{false};
std::atomic<bool> g_closeFiles{false}, g_filesClosed{true};
int16_t* g_ring = nullptr;                  // kRingFrames stereo frames

void StreamTask(void*)
{
    // up to 64-bit samples, two channels (a WAV of more: its first two are read, the rest skipped over), in PSRAM
    uint8_t* raw = static_cast<uint8_t*>(heap_caps_malloc(kChunk * 64, MALLOC_CAP_SPIRAM));
    int16_t* pcm = static_cast<int16_t*>(heap_caps_malloc(sizeof(int16_t) * kChunk * 2, MALLOC_CAP_SPIRAM));
    if (!raw || !pcm) { ESP_LOGE(kTag, "no room for the stream's buffers"); vTaskDelete(nullptr); }
    int fd = -1;
    char openPath[sizeof(Sound::path)] = {};
    uint32_t gen = 0;
    Request req;
    for (;;)
    {
        ulTaskNotifyTake(pdTRUE, pdMS_TO_TICKS(10));
        if (g_closeFiles.load())
        {
            if (fd >= 0) close(fd);
            fd = -1;
            openPath[0] = 0;
            g_filesClosed.store(true);
            continue;
        }
        g_filesClosed.store(fd < 0);
        if (g_gen.load() != gen)
        {
            portENTER_CRITICAL(&g_requestLock);
            req = g_request;
            portEXIT_CRITICAL(&g_requestLock);
            if (std::strcmp(req.sound.path, openPath) != 0)
            {
                if (fd >= 0) close(fd);
                fd = -1;
                std::strncpy(openPath, req.sound.path, sizeof openPath - 1);
                if (openPath[0])
                {
                    fd = open(openPath, O_RDONLY);
                    if (fd < 0) ESP_LOGW(kTag, "cannot open %s", openPath);
                }
            }
            gen = req.gen;
            g_eof.store(false);
            g_writeFrame.store(req.start);
            g_streamGen.store(gen);
        }
        if (!req.sound.valid()) continue;
        const takefile::WavInfo& w = req.sound.wav;
        const int frameBytes = w.channels * (w.bits / 8);
        const int64_t total = int64_t(w.frames());
        const int chunk = std::max(1, std::min(kChunk, kChunk * 64 / std::max(1, frameBytes)));
        while (g_gen.load() == gen && !g_eof.load())
        {
            int64_t write = g_writeFrame.load(std::memory_order_relaxed);
            const int64_t read = g_readFrame.load(std::memory_order_acquire);
            if (read > write) write = read;                       // the audio task went past: catch up
            if (kRingFrames - (write - read) < chunk) break;      // full
            int n = chunk;
            if (write < 0) n = int(std::min<int64_t>(chunk, -write));   // silence before the recording begins
            else if (write >= total) { g_eof.store(true); break; }
            else n = int(std::min<int64_t>(n, total - write));
            if (write < 0) std::memset(pcm, 0, sizeof(int16_t) * 2 * n);
            else
            {
                const size_t bytes = size_t(n) * frameBytes;
                const uint64_t at = w.dataOffset + uint64_t(write) * frameBytes;
                bool ok = true;
                if (req.sound.memory) std::memcpy(raw, req.sound.memory + at, bytes);
                else ok = fd >= 0 && pread(fd, raw, bytes, off_t(at)) == ssize_t(bytes);
                if (!ok) { g_eof.store(true); break; }
                for (int i = 0; i < n; ++i)
                {
                    const uint8_t* f = raw + size_t(i) * frameBytes;
                    const float l = takefile::wavSample(f, w);
                    const float r = w.channels > 1 ? takefile::wavSample(f + w.bits / 8, w) : l;
                    pcm[2 * i] = int16_t(std::lrintf(std::max(-1.0f, std::min(1.0f, l)) * 32767.0f));
                    pcm[2 * i + 1] = int16_t(std::lrintf(std::max(-1.0f, std::min(1.0f, r)) * 32767.0f));
                }
            }
            for (int i = 0; i < n; ++i)
            {
                const int64_t k = (write + i) & (kRingFrames - 1);
                g_ring[2 * k] = pcm[2 * i];
                g_ring[2 * k + 1] = pcm[2 * i + 1];
            }
            g_writeFrame.store(write + n, std::memory_order_release);
        }
    }
}

// ---- The audio task's own state ----------------------------------------------------------------------------------

const Program* g_program = nullptr;
size_t g_next = 0;          // the next event to send
double g_pos = 0;           // seconds into the take
bool g_playing = false, g_loop = false, g_synthOn = true;
Sound g_sound;
bool g_priming = false;
int64_t g_primeSince = 0;
double g_frac = 0;          // between g_readFrame and the next frame

void VoiceTask(void*)
{
    for (;;)
    {
        ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
        g_synth->renderVoices(1, 2, g_otherLeft, g_otherRight);
        xTaskNotifyGive(g_audioTask);
    }
}

void RenderBlock(float* left, float* right)
{
    g_synth->beginBlock();
    xTaskNotifyGive(g_voiceTask);
    g_synth->renderVoices(0, 2, left, right);
    ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
    g_synth->endBlock(left, right, g_otherLeft, g_otherRight);
}

int BytesOfUsbMidi(uint8_t cin)
{
    switch (cin & 0x0F)
    {
    case 0x8: case 0x9: case 0xA: case 0xB: case 0xE: return 3;
    case 0xC: case 0xD: return 2;
    default: return 0;
    }
}

void ClearSounding()
{
    for (auto& n : g_sounding) n.store(0, std::memory_order_relaxed);
}

void ToSynth(const uint8_t* data, int size)
{
    if (size <= 0) return;
    const int op = data[0] >> 4;
    if (size >= 3 && (op == 0x9 || op == 0x8))
    {
        auto& count = g_sounding[data[1] & 0x7F];
        const uint8_t now = count.load(std::memory_order_relaxed);
        if (op == 0x9 && data[2] > 0) count.store(now < 255 ? now + 1 : now, std::memory_order_relaxed);
        else if (now > 0) count.store(now - 1, std::memory_order_relaxed);
    }
    if (op == 0xB && size >= 3 && (data[1] == 120 || data[1] == 123)) ClearSounding();
    g_synth->midi(data, size);
}

void ToUsb(const uint8_t* data, int size)
{
    if (size <= 0 || !USB::Mounted()) return;
    const uint8_t packet[4] = {static_cast<uint8_t>(data[0] >> 4), data[0], size > 1 ? data[1] : uint8_t(0), size > 2 ? data[2] : uint8_t(0)};
    USB::MidiWrite(packet);
}

/** One of the take's messages: out over USB always, to Clair when Clair is what is heard. */
void Send(const uint8_t* data, int size)
{
    if (g_synthOn) ToSynth(data, size);
    ToUsb(data, size);
}

void NotesOff()
{
    for (int ch = 0; ch < 16; ++ch)
    {
        const uint8_t off[3] = {uint8_t(0xB0 | ch), 123, 0};
        ToUsb(off, 3);
    }
    g_synth->panic();
    ClearSounding();
}

/** What the take had set by `pos` on each channel (programs, controllers, bend), sent again: a take can start
 *  anywhere. Bend ranges (RPN) first, in their order. */
void Chase(double pos)
{
    if (!g_program) return;
    static int16_t cc[16][128];
    static int16_t program[16];
    static int32_t bend[16];
    std::memset(cc, 0xFF, sizeof cc);
    std::memset(program, 0xFF, sizeof program);
    std::memset(bend, 0xFF, sizeof bend);
    for (const auto& e : g_program->events)
    {
        if (e.t >= pos) break;
        const int op = e.bytes[0] >> 4, ch = e.bytes[0] & 15;
        if (op == 0xB) cc[ch][e.bytes[1]] = e.bytes[2];
        else if (op == 0xC) program[ch] = e.bytes[1];
        else if (op == 0xE) bend[ch] = e.bytes[1] | (e.bytes[2] << 7);
    }
    for (int ch = 0; ch < 16; ++ch)
    {
        auto send = [&](uint8_t a, uint8_t b, uint8_t c, int size) { const uint8_t m[3] = {a, b, c}; Send(m, size); };
        if (program[ch] >= 0) send(uint8_t(0xC0 | ch), uint8_t(program[ch]), 0, 2);
        for (int n : {101, 100, 6, 38})
            if (cc[ch][n] >= 0) send(uint8_t(0xB0 | ch), uint8_t(n), uint8_t(cc[ch][n]), 3);
        for (int n = 0; n < 120; ++n)
            if (cc[ch][n] >= 0 && n != 101 && n != 100 && n != 6 && n != 38) send(uint8_t(0xB0 | ch), uint8_t(n), uint8_t(cc[ch][n]), 3);
        if (bend[ch] >= 0) send(uint8_t(0xE0 | ch), uint8_t(bend[ch] & 0x7F), uint8_t(bend[ch] >> 7), 3);
    }
}

/** A new start for the recording at `pos` (and the clock held until it is in). */
void Restart(double pos)
{
    const uint32_t gen = g_gen.load() + 1;
    Request r;
    r.gen = gen;
    r.sound = g_sound;
    r.start = g_sound.valid() ? int64_t(std::floor((pos - g_sound.start) * g_sound.wav.rate)) : 0;
    portENTER_CRITICAL(&g_requestLock);
    g_request = r;
    portEXIT_CRITICAL(&g_requestLock);
    g_readFrame.store(r.start, std::memory_order_release);
    g_frac = 0;
    g_gen.store(gen);
    g_priming = g_sound.valid();
    g_primeSince = esp_timer_get_time();
    if (g_streamTask) xTaskNotifyGive(g_streamTask);
}

void SeekTo(double pos)
{
    const double length = g_program ? g_program->length : 0;
    g_pos = std::max<double>(0, std::min<double>(pos, length));
    NotesOff();
    Chase(g_pos);
    g_next = 0;
    if (g_program)
        g_next = size_t(std::lower_bound(g_program->events.begin(), g_program->events.end(), g_pos,
                                         [](const Program::Event& e, double v) { return e.t < v; }) - g_program->events.begin());
    Restart(g_pos);
}

bool StreamReady()
{
    if (!g_sound.valid()) return true;
    if (g_streamGen.load() != g_gen.load()) return false;
    const int64_t have = g_writeFrame.load(std::memory_order_acquire) - g_readFrame.load(std::memory_order_relaxed);
    return g_eof.load() || have >= int64_t(g_sound.wav.rate / 4);
}

/** The recording's next block, resampled to 44.1 kHz and added in. */
void MixSound(float* left, float* right)
{
    if (!g_sound.valid() || g_streamGen.load() != g_gen.load()) return;
    const double step = g_sound.wav.rate / kRate;
    int64_t read = g_readFrame.load(std::memory_order_relaxed);
    const int64_t written = g_writeFrame.load(std::memory_order_acquire);
    bool late = false;
    for (int i = 0; i < kBlock; ++i)
    {
        const int64_t a = read + int64_t(g_frac);
        if (a + 1 < written)
        {
            const float f = float(g_frac - std::floor(g_frac));
            const int64_t ka = a & (kRingFrames - 1), kb = (a + 1) & (kRingFrames - 1);
            const float l = g_ring[2 * ka] + (g_ring[2 * kb] - g_ring[2 * ka]) * f;
            const float r = g_ring[2 * ka + 1] + (g_ring[2 * kb + 1] - g_ring[2 * ka + 1]) * f;
            left[i] += l * (kSoundGain / 32768.0f);
            right[i] += r * (kSoundGain / 32768.0f);
        }
        else if (!g_eof.load(std::memory_order_relaxed)) late = true;
        g_frac += step;
    }
    const double whole = std::floor(g_frac);
    g_frac -= whole;
    g_readFrame.store(read + int64_t(whole), std::memory_order_release);
    if (late) g_underruns.fetch_add(1, std::memory_order_relaxed);
    if (g_streamTask) xTaskNotifyGive(g_streamTask);
}

/** The take's clock: its MIDI for this block, the end (a loop or a stop). False while the recording is not in. */
bool Clock()
{
    if (!g_playing) return false;
    if (g_priming)
    {
        if (!StreamReady() && esp_timer_get_time() - g_primeSince < 1500000) return false;
        g_priming = false;
    }
    const double length = g_program ? g_program->length : 0;
    const double a = g_pos, b = a + kBlock / kRate;
    if (g_program)
        while (g_next < g_program->events.size() && g_program->events[g_next].t < b)
        {
            const auto& e = g_program->events[g_next++];
            Send(e.bytes, e.size);
        }
    g_pos = b;
    if (g_pos >= length)
    {
        if (g_loop && length > 0) SeekTo(0);
        else { g_playing = false; g_pos = length; NotesOff(); }
    }
    return true;
}

void Handle(const Event& e)
{
    switch (e.kind)
    {
    case kPanic: NotesOff(); return;
    case kPatch:
        g_synth->setPatch(clair::bank(e.data[0] % clair::kSoundCount));
        g_patch.store(e.data[0] % clair::kSoundCount, std::memory_order_relaxed);
        return;
    case kPlay:
        if (!g_program) return;
        if (g_pos >= g_program->length - 0.01) g_pos = 0;
        SeekTo(g_pos);
        g_playing = true;
        return;
    case kStop:
        g_playing = false;
        NotesOff();
        return;
    case kSeek: SeekTo(e.value); return;
    case kLoop: g_loop = e.data[0] != 0; return;
    case kLoad:
        g_playing = false;
        NotesOff();
        g_program = e.program;
        g_pos = 0;
        g_next = 0;
        g_sound = Sound();
        Restart(0);
        g_loadAck.fetch_add(1);
        return;
    case kHear:
        if (g_synthOn && !e.data[0]) NotesOff();
        g_synthOn = e.data[0] != 0;
        g_sound = e.sound;
        if (g_playing) Chase(g_pos);
        Restart(g_pos);
        return;
    default:
        ToSynth(e.data, 3);
        ToUsb(e.data, 3);
        return;
    }
}

void AudioTask(void*)
{
    i2s_chan_handle_t tx = HalAudio::GetTxChannel();
    static float left[kBlock], right[kBlock];
    static int16_t pcm[kBlock * 2];
    static Event event;
    const int64_t blockUs = static_cast<int64_t>(kBlock * 1e6 / kRate);
    float load = 0;
    for (;;)
    {
        while (xQueueReceive(g_events, &event, 0) == pdTRUE) Handle(event);
        uint8_t packet[4];
        for (int i = 0; i < 32 && USB::MidiRead(packet); ++i) ToSynth(packet + 1, BytesOfUsbMidi(packet[0]));
        const bool moving = Clock();

        const int64_t start = esp_timer_get_time();
        RenderBlock(left, right);
        if (moving) MixSound(left, right);
        for (int i = 0; i < kBlock; ++i)
        {
            pcm[2 * i] = static_cast<int16_t>(std::lrintf(std::max(-1.0f, std::min(1.0f, left[i])) * 32767.0f));
            pcm[2 * i + 1] = static_cast<int16_t>(std::lrintf(std::max(-1.0f, std::min(1.0f, right[i])) * 32767.0f));
        }
        const int permille = static_cast<int>((esp_timer_get_time() - start) * 1000 / blockUs);
        load += (permille - load) * 0.02f;
        g_loadPermille.store(static_cast<int>(load), std::memory_order_relaxed);
        if (permille > g_peakPermille.load(std::memory_order_relaxed)) g_peakPermille.store(permille, std::memory_order_relaxed);
        g_position.store(g_pos, std::memory_order_relaxed);
        g_playingOut.store(g_playing, std::memory_order_relaxed);
        g_waitingOut.store(g_playing && g_priming, std::memory_order_relaxed);

        cardenza::UsbAudioExchange(pcm, sizeof(pcm) / (2 * sizeof(int16_t)));   // the computer records it, and plays along
        std::size_t written = 0;
        i2s_channel_write(tx, pcm, sizeof(pcm), &written, portMAX_DELAY);
    }
}

void Post(const Event& e)
{
    if (g_events != nullptr) xQueueSend(g_events, &e, pdMS_TO_TICKS(50));
}

void Post(Kind kind, uint8_t a = 0, uint8_t b = 0, uint8_t c = 0, double value = 0)
{
    static Event e;   // main's task only
    e = Event();
    e.kind = kind;
    e.data[0] = a;
    e.data[1] = b;
    e.data[2] = c;
    e.value = value;
    Post(e);
}

}  // namespace

bool Start(int patch)
{
    g_ring = static_cast<int16_t*>(heap_caps_malloc(sizeof(int16_t) * 2 * kRingFrames, MALLOC_CAP_SPIRAM));
    if (!g_ring) return false;
    g_events = xQueueCreate(16, sizeof(Event));
    static clair::Synth synth;
    g_synth = &synth;
    g_synth->setSampleRate(kRate, kPolyphony);
    g_synth->setPatch(clair::bank(patch % clair::kSoundCount));
    g_patch.store(patch % clair::kSoundCount);
    if (i2s_channel_enable(HalAudio::GetTxChannel()) != ESP_OK) return false;
    xTaskCreatePinnedToCore(VoiceTask, "takeplayer-voices", 4096, nullptr, 10, &g_voiceTask, 0);
    xTaskCreatePinnedToCore(StreamTask, "takeplayer-stream", 4096, nullptr, 4, &g_streamTask, 0);
    xTaskCreatePinnedToCore(AudioTask, "takeplayer-audio", 6144, nullptr, 10, &g_audioTask, 1);
    return true;
}

void Load(const Program* program)
{
    if (!g_events) return;
    const uint32_t before = g_loadAck.load();
    static Event e;
    e = Event();
    e.kind = kLoad;
    e.program = program;
    Post(e);
    for (int i = 0; i < 200 && g_loadAck.load() == before; ++i) vTaskDelay(1);
}

void Hear(const Sound& sound, bool synth)
{
    static Event e;
    e = Event();
    e.kind = kHear;
    e.data[0] = synth ? 1 : 0;
    e.sound = sound;
    Post(e);
}

void CloseFiles(bool close)
{
    g_closeFiles.store(close);
    if (g_streamTask) xTaskNotifyGive(g_streamTask);
    if (close)
        for (int i = 0; i < 300 && !g_filesClosed.load(); ++i) vTaskDelay(pdMS_TO_TICKS(1));
}

void Play(bool play) { Post(play ? kPlay : kStop); }
void Seek(double seconds) { Post(kSeek, 0, 0, 0, seconds); }
void SetLoop(bool loop) { Post(kLoop, loop ? 1 : 0); }
void Midi(uint8_t status, uint8_t a, uint8_t b) { Post(kMidi, status, a, b); }
void Panic() { Post(kPanic); }
void SetPatch(int patch) { Post(kPatch, static_cast<uint8_t>(patch)); }

double Position() { return g_position.load(std::memory_order_relaxed); }
bool Playing() { return g_playingOut.load(std::memory_order_relaxed); }
bool Waiting() { return g_waitingOut.load(std::memory_order_relaxed); }
int Patch() { return g_patch.load(std::memory_order_relaxed); }
int LoadPermille() { return g_loadPermille.load(std::memory_order_relaxed); }
int TakePeakPermille() { return g_peakPermille.exchange(0); }
int Underruns() { return g_underruns.load(std::memory_order_relaxed); }
bool Sounding(int note) { return note >= 0 && note < 128 && g_sounding[note].load(std::memory_order_relaxed) > 0; }

}  // namespace takeplayer::audio
