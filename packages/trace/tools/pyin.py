# SPDX-License-Identifier: CC0-1.0
"""librosa's pYIN on a WAV, as a reference for Trace's benchmark (optional).

usage: python3 tools/pyin.py in.wav fmin fmax hop_seconds out.csv
Writes "t,hz" per frame (hz 0 where unvoiced). Needs librosa and soundfile.
"""
import sys
import numpy as np
import soundfile as sf
import librosa

path, fmin, fmax, hop_s, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
y, sr = sf.read(path, always_2d=True)
y = y.mean(axis=1)
hop = int(round(hop_s * sr))
need = 2 * int(np.ceil(sr / fmin)) + 2
frame = 1
while frame < need:
    frame *= 2
f0, voiced, _ = librosa.pyin(y, fmin=fmin, fmax=fmax, sr=sr, frame_length=frame, hop_length=hop, center=True)
with open(out, "w") as fh:
    for k, (f, v) in enumerate(zip(f0, voiced)):
        fh.write(f"{k * hop / sr:.6f},{f if v and np.isfinite(f) else 0:.6f}\n")
