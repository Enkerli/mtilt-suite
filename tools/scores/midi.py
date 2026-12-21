"""
A small standard MIDI file reader, standard library only, so the Mac needs no
new install: notes (with track and channel) and time signatures, in ticks.
"""
from __future__ import annotations

import struct
from dataclasses import dataclass


@dataclass
class Note:
    start: int
    end: int
    pitch: int
    vel: int
    track: int
    channel: int


@dataclass
class Smf:
    tpq: int
    notes: list[Note]
    # (tick, numerator, denominator)
    meters: list[tuple[int, int, int]]


def _vlq(b: bytes, i: int) -> tuple[int, int]:
    v = 0
    while True:
        c = b[i]
        i += 1
        v = (v << 7) | (c & 0x7F)
        if not c & 0x80:
            return v, i


def read(data: bytes) -> Smf:
    if data[:4] != b"MThd":
        raise ValueError("not a MIDI file")
    hlen = struct.unpack(">I", data[4:8])[0]
    _fmt, ntrk, div = struct.unpack(">HHH", data[8:14])
    if div & 0x8000:
        raise ValueError("SMPTE time isn't read")
    i = 8 + hlen
    notes: list[Note] = []
    meters: list[tuple[int, int, int]] = []
    for t in range(ntrk):
        if data[i:i + 4] != b"MTrk":
            break
        ln = struct.unpack(">I", data[i + 4:i + 8])[0]
        j, end = i + 8, i + 8 + ln
        i = end
        tick, status = 0, 0
        on: dict[tuple[int, int], list[tuple[int, int]]] = {}
        while j < end:
            d, j = _vlq(data, j)
            tick += d
            c = data[j]
            if c & 0x80:
                status = c
                j += 1
            if status == 0xFF:
                kind = data[j]
                n, j = _vlq(data, j + 1)
                if kind == 0x58 and n >= 2:
                    meters.append((tick, data[j], 2 ** data[j + 1]))
                j += n
                if kind == 0x2F:
                    break
                continue
            if status in (0xF0, 0xF7):
                n, j = _vlq(data, j)
                j += n
                continue
            hi, ch = status & 0xF0, status & 0x0F
            if hi in (0xC0, 0xD0):
                j += 1
                continue
            a, b = data[j], data[j + 1]
            j += 2
            if hi == 0x90 and b > 0:
                on.setdefault((ch, a), []).append((tick, b))
            elif hi == 0x80 or (hi == 0x90 and b == 0):
                stack = on.get((ch, a))
                if stack:
                    s, v = stack.pop(0)
                    if tick > s:
                        notes.append(Note(s, tick, a, v, t, ch))
    notes.sort(key=lambda n: (n.start, -n.pitch))
    meters.sort()
    return Smf(div, notes, meters)
