#!/usr/bin/env python3
# SPDX-License-Identifier: Unlicense
"""The Cardenza's WindCore against Vane's: the same notes rendered by both on this computer, compared.

    python3 tests/windcore_vs_vane.py ~/Documents/Coding/Vane/WindCore

Builds tests/windcore_render.cpp twice (with Vane's WindCore headers, then with components/windcore), renders nine
pitches at three breaths each, and compares the steady part of every note: pitch (cents), level (dB) and the first
eight harmonics (dB, relative to the fundamental). Exits 1 if any note is off by more than the limits below: what the
Cardenza's changes (float, control every 128 steps, the embouchure at the control rate) may cost, measured when they
were made (pitch within 4.1 cents, level within 1.4 dB, harmonics 2.7 dB apart on average).
"""
import os
import subprocess
import sys
import tempfile

import numpy as np

RATE = 44100
NOTES = [45, 50, 55, 62, 67, 74, 79, 86, 91]
BREATHS = [0.25, 0.55, 0.9]
HELD, TAIL = int(RATE * 0.8), int(RATE * 0.15)
LIMIT_CENTS, LIMIT_DB, LIMIT_HARMONICS_DB = 8.0, 2.0, 4.0

HERE = os.path.dirname(os.path.abspath(__file__))
CARDENZA = os.path.join(HERE, "..", "components", "windcore")


def render(include, out, work):
    exe = os.path.join(work, os.path.basename(out) + ".bin")
    subprocess.run(["c++", "-std=c++17", "-O2", "-I", include, os.path.join(HERE, "windcore_render.cpp"), "-o", exe], check=True)
    subprocess.run([exe, out], check=True)
    return np.fromfile(out, dtype=np.float32)


def measure(x, note):
    """The steady part (0.4 to 0.8 s): pitch in cents from the note, RMS level in dB, harmonics 2..8 in dB."""
    seg = x[int(RATE * 0.4):HELD].astype(np.float64)
    level = 20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12)
    n = 1 << 16
    spec = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n))
    freqs = np.fft.rfftfreq(n, 1 / RATE)
    f0 = 440.0 * 2 ** ((note - 69) / 12)

    def peak(f):
        band = (freqs > f * 0.94) & (freqs < f * 1.06)
        i = np.argmax(np.where(band, spec, 0))
        if 0 < i < len(spec) - 1:   # parabolic interpolation on the log magnitude
            a, b, c = np.log(spec[i - 1:i + 2] + 1e-12)
            d = 0.5 * (a - c) / (a - 2 * b + c)
            return freqs[i] + d * (freqs[1] - freqs[0]), spec[i]
        return freqs[i], spec[i]

    f, a0 = peak(f0)
    harmonics = [20 * np.log10(peak(k * f)[1] / a0 + 1e-12) if k * f < RATE / 2 * 0.9 else np.nan for k in range(2, 9)]
    return 1200 * np.log2(f / f0), level, np.array(harmonics)


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    vane = os.path.expanduser(sys.argv[1])
    with tempfile.TemporaryDirectory() as work:
        a = render(vane, os.path.join(work, "vane.f32"), work)
        b = render(CARDENZA, os.path.join(work, "cardenza.f32"), work)
    if len(a) != len(b):
        print("the renders differ in length")
        return 1
    worst = [0.0, 0.0]
    gaps = []
    print(f"{'note':>4} {'breath':>6} {'cents V':>8} {'cents C':>8} {'level dB':>9} {'harm dB':>8}")
    for i, (note, breath) in enumerate((n, br) for n in NOTES for br in BREATHS):
        at = i * (HELD + TAIL)
        cv, lv, hv = measure(a[at:at + HELD], note)
        cc, lc, hc = measure(b[at:at + HELD], note)
        gap = np.nanmean(np.abs(hv - hc))
        gaps.append(gap)
        worst = [max(worst[0], abs(cv - cc)), max(worst[1], abs(lv - lc))]
        print(f"{note:>4} {breath:>6.2f} {cv:>8.1f} {cc:>8.1f} {lc - lv:>+9.2f} {gap:>8.2f}")
    mean_gap = float(np.nanmean(gaps))
    print(f"\npitch apart at most {worst[0]:.1f} cents (limit {LIMIT_CENTS}), level {worst[1]:.2f} dB (limit {LIMIT_DB}), "
          f"harmonics {mean_gap:.2f} dB on average (limit {LIMIT_HARMONICS_DB})")
    ok = worst[0] <= LIMIT_CENTS and worst[1] <= LIMIT_DB and mean_gap <= LIMIT_HARMONICS_DB
    print("PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
