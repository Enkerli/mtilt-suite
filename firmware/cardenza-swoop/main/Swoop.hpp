// SPDX-License-Identifier: CC0-1.0
// Swoop on keys, without hardware (tests/host_test.cpp runs it on a computer): what the Cardenza's key rows and
// number keys do, as MPE messages for the sound (and for USB MIDI out).
//
// The page's ribbons are continuous; the Cardenza has keys, at most four held at once. So each key row is a
// ribbon whose keys are its targets, rising from left to right (main/charts.h, worked out by packages/swoop), and a
// row plays like one finger on a ribbon:
//
//   a key            the row's voice sounds that target (a new note after silence)
//   a second key     the voice glides to it (Glide sets how fast), and back when it is let go
//   two neighbours   held together, the voice sits between their targets: where the page's curve is halfway
//   tab, held        every sounding row bends up a semitone, gliding there and back (the page's sideways motion)
//
// Each row is its own MPE member channel (2, 3, 4), so the three rows bend apart; the pads play on channels 5 to 12
// at a soft velocity, the bass and the chord tones as the page voices them. The zone and bend ranges (±48) go first.
//
// Which ribbon each row plays is the board's layout, the page's own (packages/swoop's layout; in C,
// packages/swoop/cpp/swoop_layout.h): as built, guides, penta, tensions. A musicker can focus on one row (the others
// go silent and dark, staying where they are, so the hand stays put) or swap two rows, since the order shapes the
// gestures; the next chord's ribbon can take a row too. main.cpp gives this a gesture (fn held) and keeps it.
//
// One line (the page's, packages/swoop's lineLeader): Swoop is mainly monophonic, so by default the rows make one
// line, one voice on channel 2. The row whose latest key came down last leads; the voice glides to it, and back to
// the row still held when it lets go, with no new attack. Within the leading row a key plays as above. Off, every row
// is its own voice, as 0.1 played. The bottom row can play alongside the line instead (the page's ribbons alongside,
// with their own notes): its own voice, on its own channel, sounding with the line on occasion.
#pragma once

#include <cmath>
#include <cstdint>

#include "charts.h"
#include "swoop_layout.h"

namespace swoop {

using namespace swoopcharts;

constexpr int kKeyRows = 3;          // the q, a and z rows
constexpr int kMaxHeld = 4;          // the key matrix reads four held keys

/** What a row holds and plays. */
struct RowState
{
    int held[kMaxHeld] = {};          // keys held, by column, in the order pressed
    int heldCount = 0;
    bool sounding = false;
    int root = 60;                    // the note the voice struck
    float pitch = 60, target = 60;    // where it is, where it goes (fractional MIDI notes)
    int lastWheel = -1;
    uint32_t at = 0;                  // when its latest key came down (the line's leader is the latest)
};

class Player
{
public:
    /** `send(bytes, size)` takes each MIDI message. */
    template <typename Send> void setup(Send&& send)
    {
        auto rpn = [&](int ch, int p, int v) {
            const uint8_t m[5][3] = {{uint8_t(0xB0 | ch), 101, 0}, {uint8_t(0xB0 | ch), 100, uint8_t(p)}, {uint8_t(0xB0 | ch), 6, uint8_t(v)},
                                     {uint8_t(0xB0 | ch), 101, 127}, {uint8_t(0xB0 | ch), 100, 127}};
            for (auto& x : m) send(x, 3);
        };
        rpn(0, 6, 15);   // MPE's lower zone: master channel 1, members 2–16
        rpn(0, 0, 2);
        for (int ch = 1; ch < 16; ++ch) rpn(ch, 0, 48);
    }

    // ── The chart and the pad ─────────────────────────────────────────────────────────────────────────────────────
    int chart() const { return fChart; }
    int pad() const { return fPad; }
    const Chart& chartInfo() const { return kCharts[fChart]; }
    const Pad& padInfo() const { return kCharts[fChart].pads[fPad]; }
    bool chordFirst() const { return fChordFirst; }
    int octave() const { return fOctave; }
    bool padSounding() const { return fPadOn; }
    bool bending() const { return fBend; }
    float glideMs() const { return fGlideMs; }
    void setGlideMs(float ms) { fGlideMs = ms < 4 ? 4 : ms > 400 ? 400 : ms; }

    // ── One line, and the bottom row alongside it ─────────────────────────────────────────────────────────────────
    bool line() const { return fLine; }
    bool alongside() const { return fAlong; }
    /** One line (every row one voice) or a voice per row. Everything sounding lets go. */
    template <typename Send> void setLine(bool on, Send&& send) { letGo(send); fLine = on; }
    /** The bottom row plays alongside the line, on a voice of its own (or joins the line again). */
    template <typename Send> void setAlongside(bool on, Send&& send) { letGo(send); fAlong = on; }
    /** True when a row's keys play the shared line (not a voice of their own). */
    bool inLine(int row) const { return fLine && ! (fAlong && row == kKeyRows - 1); }
    /** The row that leads the line now, or -1. */
    int leader() const
    {
        int best = -1;
        for (int i = 0; i < kKeyRows; ++i)
            if (inLine(i) && fRows[i].heldCount > 0 && (best < 0 || fRows[i].at > fRows[best].at)) best = i;
        return best;
    }
    /** The pitch the line sounds now (or -1). */
    float linePitch() const { return fLineV.sounding ? fLineV.pitch : -1; }

    // ── The layout: which ribbon each row plays ───────────────────────────────────────────────────────────────────
    /** The page's lane a row shows (0 guides, 1 penta, 2 tensions, 3 next), or -1 when the row is silent. */
    int rowLane(int row) const { return row >= 0 && row < kKeyRows ? fRowLane[row] : -1; }
    bool rowShown(int row) const { return rowLane(row) >= 0; }
    const sw_layout_t& layout() const { return fLayout; }
    bool layoutIsDefault() const
    {
        sw_layout_t d; sw_layout_default(&d);
        for (int i = 0; i < SW_LAYOUT_LANES; ++i) if (d.order[i] != fLayout.order[i]) return false;
        return fLayout.hidden == 0;
    }
    /** Only this row's ribbon (the others silent); again, every row back. */
    template <typename Send> void focusRow(int row, Send&& send) { if (row >= 0 && row < kKeyRows) { sw_layout_focus(&fLayout, laneOfRow(row)); relayout(send); } }
    /** Two rows trade ribbons. */
    template <typename Send> void swapRows(int a, int b, Send&& send)
    {
        if (a < 0 || b < 0 || a >= kKeyRows || b >= kKeyRows || a == b) return;
        sw_layout_swap(&fLayout, laneOfRow(a), laneOfRow(b));
        relayout(send);
    }
    template <typename Send> void showAllRows(Send&& send) { sw_layout_show_all(&fLayout); relayout(send); }
    template <typename Send> void resetLayout(Send&& send) { sw_layout_default(&fLayout); relayout(send); }
    /** From a device's settings (sw_layout_pack_order's order, the hidden lanes' mask). */
    template <typename Send> void setLayout(uint8_t order, uint8_t hidden, Send&& send) { sw_layout_unpack(&fLayout, order, hidden); relayout(send); }

    /** Which chart's ribbon a key row shows: its lane's (guides, or every chord tone: ctrl), or none for a silent row. */
    Row rowKind(int row) const
    {
        switch (rowLane(row))
        {
        case 0: return fChordFirst ? kChord : kGuides;
        case 1: return kPenta;
        case 2: return kTensions;
        case 3: return kNext;
        default: return kGuides;   // a silent row: targetAt says -1 for every key
        }
    }
    const Ribbon& ribbon(int row) const { return padInfo().rows[rowKind(row)]; }
    /** A key's target (by column, 0 = leftmost), with the octave; -1 when the row has no target there or is silent. */
    int targetAt(int row, int col) const
    {
        if (! rowShown(row)) return -1;
        const Ribbon& r = ribbon(row);
        if (col < 0 || col >= r.count) return -1;
        const int n = r.notes[col] + 12 * fOctave;
        return n < 0 || n > 127 ? -1 : n;
    }

    template <typename Send> void choosePad(int index, Send&& send)
    {
        if (index < 0 || index >= chartInfo().count) return;
        if (index == fPad && fPadOn) { padOff(send); return; }   // the same pad again: let it go (the page's latch)
        fPad = index;
        padOn(send);
        retarget();
    }
    template <typename Send> void chooseChart(int index, Send&& send)
    {
        allOff(send);
        fChart = ((index % kChartCount) + kChartCount) % kChartCount;
        fPad = 0;
    }
    template <typename Send> void toggleChordFirst(Send&&) { fChordFirst = ! fChordFirst; retarget(); }
    template <typename Send> void setOctave(int o, Send&&) { fOctave = o < -2 ? -2 : o > 2 ? 2 : o; retarget(); }

    // ── The key rows ──────────────────────────────────────────────────────────────────────────────────────────────
    template <typename Send> void keyDown(int row, int col, Send&& send)
    {
        if (row < 0 || row >= kKeyRows || targetAt(row, col) < 0) return;
        RowState& r = fRows[row];
        if (r.heldCount < kMaxHeld) r.held[r.heldCount++] = col;
        r.at = ++fPress;
        if (inLine(row)) { sing(send); return; }
        const float t = targetOf(row);
        if (! r.sounding) strike(row, t, send);
        else r.target = t;
    }
    template <typename Send> void keyUp(int row, int col, Send&& send)
    {
        if (row < 0 || row >= kKeyRows) return;
        RowState& r = fRows[row];
        int w = 0;
        for (int i = 0; i < r.heldCount; ++i) if (r.held[i] != col) r.held[w++] = r.held[i];
        if (w == r.heldCount) return;
        r.heldCount = w;
        if (inLine(row)) { sing(send); return; }
        if (w == 0) { release(row, send); return; }
        r.target = targetOf(row);
    }
    template <typename Send> void bend(bool on, Send&&)
    {
        fBend = on;
        for (int i = 0; i < kKeyRows; ++i) if (fRows[i].sounding) fRows[i].target = targetOf(i);
        const int l = leader();
        if (fLineV.sounding && l >= 0) fLineV.target = targetOf(l);
    }

    /** Every few milliseconds: each sounding row's glide one step on, as pitch bend on its channel. */
    template <typename Send> void step(float ms, Send&& send)
    {
        const float k = 1.0f - std::exp(-ms / fGlideMs);
        for (int i = 0; i < kKeyRows; ++i)
        {
            RowState& r = fRows[i];
            if (! r.sounding) continue;
            r.pitch += (r.target - r.pitch) * k;
            if (std::fabs(r.target - r.pitch) < 0.003f) r.pitch = r.target;
            wheel(i, send);
        }
        if (fLineV.sounding)
        {
            fLineV.pitch += (fLineV.target - fLineV.pitch) * k;
            if (std::fabs(fLineV.target - fLineV.pitch) < 0.003f) fLineV.pitch = fLineV.target;
            wheelV(fLineV, kLineChannel, send);
        }
    }

    template <typename Send> void allOff(Send&& send)
    {
        letGo(send);
        padOff(send);
        fBend = false;
    }

    const RowState& row(int i) const { return fRows[i]; }
    /** The pitch a row sounds now (or -1): its own voice's, or the line's when it leads the line. */
    float pitchOf(int i) const
    {
        if (inLine(i)) return i == leader() ? linePitch() : -1;
        return fRows[i].sounding ? fRows[i].pitch : -1;
    }

    static constexpr int channelOf(int row) { return 1 + row; }   // MPE members 2, 3, 4 (zero-based 1–3)
    static constexpr int kLineChannel = 1;                        // the line: member 2, the top row's own channel
    static constexpr int kPadChannel = 4;                         // pads on 5–12 (zero-based 4–11)

private:
    RowState fRows[kKeyRows];
    RowState fLineV;                  // the line's voice (its held keys unused: the rows hold them)
    bool fLine = true, fAlong = false;
    uint32_t fPress = 0;
    sw_layout_t fLayout = {{0, 1, 2, 3}, 0};
    int fRowLane[kKeyRows] = {0, 1, 2};
    int fChart = 0, fPad = 0, fOctave = 0;
    bool fChordFirst = false, fPadOn = false, fBend = false;
    float fGlideMs = 60;
    uint8_t fPadSent[8] = {}, fPadChan[8] = {};
    int fPadSentCount = 0;

    /** Where a row's voice goes: its latest key's target, or between two neighbours held together; the bend on top. */
    float targetOf(int row) const
    {
        const RowState& r = fRows[row];
        if (r.heldCount == 0) return r.target;
        const int last = r.held[r.heldCount - 1];
        float t = float(targetAt(row, last));
        for (int i = 0; i < r.heldCount - 1; ++i)
            if (r.held[i] == last - 1 || r.held[i] == last + 1)
            {
                const int other = targetAt(row, r.held[i]);
                if (other >= 0) t = 0.5f * (t + float(other));   // the page's curve, halfway between them
                break;
            }
        return t + (fBend ? 1.0f : 0.0f);
    }

    /** The lane a row stands for, shown or not (a silent row's own lane, where the layout puts one). */
    int laneOfRow(int row) const { return fRowLane[row] >= 0 ? fRowLane[row] : fLayout.order[row]; }

    /** After the layout changes: every row lets go (its keys now mean other notes), then the rows take their lanes. */
    template <typename Send> void relayout(Send&& send)
    {
        letGo(send);
        sw_layout_rows(&fLayout, kKeyRows, fRowLane);
    }
    /** Every row and the line let go. */
    template <typename Send> void letGo(Send&& send)
    {
        for (int i = 0; i < kKeyRows; ++i) { fRows[i].heldCount = 0; release(i, send); }
        releaseV(fLineV, kLineChannel, send);
    }
    /** The line: its leader's target, struck after silence, glided to otherwise; silence when no row leads it. */
    template <typename Send> void sing(Send&& send)
    {
        const int l = leader();
        if (l < 0) { releaseV(fLineV, kLineChannel, send); return; }
        const float t = targetOf(l);
        if (! fLineV.sounding) strikeV(fLineV, kLineChannel, t, send);
        else fLineV.target = t;
    }

    void retarget()
    {
        // A held key keeps its column: on a new pad (or octave, or set) it glides to that column's new target.
        for (int i = 0; i < kKeyRows; ++i)
        {
            RowState& r = fRows[i];
            int w = 0;
            for (int k = 0; k < r.heldCount; ++k) if (targetAt(i, r.held[k]) >= 0) r.held[w++] = r.held[k];
            r.heldCount = w;
            if (r.sounding && w) r.target = targetOf(i);
        }
        const int l = leader();
        if (fLineV.sounding && l >= 0) fLineV.target = targetOf(l);
    }

    template <typename Send> void strike(int row, float t, Send&& send) { strikeV(fRows[row], channelOf(row), t, send); }
    template <typename Send> void release(int row, Send&& send) { releaseV(fRows[row], channelOf(row), send); }
    template <typename Send> void wheel(int row, Send&& send) { wheelV(fRows[row], channelOf(row), send); }
    template <typename Send> void strikeV(RowState& r, int ch, float t, Send&& send)
    {
        r.root = int(std::lround(t));
        r.pitch = r.target = t;
        r.sounding = true;
        r.lastWheel = -1;
        wheelV(r, ch, send);
        const uint8_t slide[3] = {uint8_t(0xB0 | ch), 74, 64};
        const uint8_t on[3] = {uint8_t(0x90 | ch), uint8_t(r.root), 92};
        const uint8_t press[2] = {uint8_t(0xD0 | ch), 70};
        send(slide, 3); send(on, 3); send(press, 2);
    }
    template <typename Send> void releaseV(RowState& r, int ch, Send&& send)
    {
        if (! r.sounding) return;
        const uint8_t off[3] = {uint8_t(0x80 | ch), uint8_t(r.root), 64};
        const uint8_t zero[3] = {uint8_t(0xE0 | ch), 0, 64};
        send(off, 3); send(zero, 3);
        r.sounding = false;
    }
    template <typename Send> void wheelV(RowState& r, int ch, Send&& send)
    {
        int v = int(std::lround(8192 + (r.pitch - r.root) * 8192.0f / 48.0f));
        v = v < 0 ? 0 : v > 16383 ? 16383 : v;
        if (v == r.lastWheel) return;
        r.lastWheel = v;
        const uint8_t m[3] = {uint8_t(0xE0 | ch), uint8_t(v & 127), uint8_t(v >> 7)};
        send(m, 3);
    }
    template <typename Send> void padOn(Send&& send)
    {
        padOff(send);
        const Pad& p = padInfo();
        for (int i = 0; i < p.padCount && i < 8; ++i)
        {
            const int n = p.padNotes[i] + 12 * fOctave;
            if (n < 0 || n > 127) continue;
            const uint8_t on[3] = {uint8_t(0x90 | (kPadChannel + i)), uint8_t(n), 60};
            send(on, 3);
            fPadChan[fPadSentCount] = uint8_t(kPadChannel + i);
            fPadSent[fPadSentCount++] = uint8_t(n);
        }
        fPadOn = true;
    }
    template <typename Send> void padOff(Send&& send)
    {
        for (int i = 0; i < fPadSentCount; ++i)
        {
            const uint8_t off[3] = {uint8_t(0x80 | fPadChan[i]), fPadSent[i], 64};
            send(off, 3);
        }
        fPadSentCount = 0;
        fPadOn = false;
    }
};

}  // namespace swoop
