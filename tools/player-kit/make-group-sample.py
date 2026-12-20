# Make the sample group take (docs/excerpts/samples/Takes/Groups/, LIBRARY_SPEC §8.5): two Frankensax in group Horns,
# the Alto pressing Keep (the caller) and the Tenor answering as a member, and the Tenor's Cushion answering as an effect
# that follows the Tenor. Everything is made up: each part is a few notes as plain sines, with a breath controller; the
# Cushion's wet sound is the Tenor's through a simple reverb. Run from the repo's root:
#   python3 tools/player-kit/make-group-sample.py
import json, os, struct, wave
import numpy as np

ROOT = "docs/excerpts/samples"
FOLDER = "2026-12-20 15-30-00 Horns"
TAKE = f"{ROOT}/Takes/Groups/{FOLDER}"
RATE, SECONDS, BPM = 8000, 4.0, 96
os.makedirs(f"{TAKE}/lanes", exist_ok=True)
os.makedirs(f"{TAKE}/state/frankensax", exist_ok=True)
os.makedirs(f"{TAKE}/state/frankensax-2", exist_ok=True)
os.makedirs(f"{ROOT}/Library/items", exist_ok=True)

def vlq(n):
    out = [n & 0x7F]
    n >>= 7
    while n: out.insert(0, (n & 0x7F) | 0x80); n >>= 7
    return bytes(out)

def track(events):   # events: (tick, bytes), sorted
    data, last = b"", 0
    for t, e in sorted(events, key=lambda x: x[0]):
        data += vlq(t - last) + e; last = t
    data += vlq(0) + b"\xff\x2f\x00"
    return b"MTrk" + struct.pack(">I", len(data)) + data

def midi_file(path, notes, marker):   # notes: (start s, end s, note, vel); type 1: track 0 tempo, track 1 the MIDI
    tpq = 960; tps = tpq * BPM / 60.0
    tempo = int(round(60e6 / BPM))
    t0 = [(0, b"\xff\x51\x03" + tempo.to_bytes(3, "big")), (0, b"\xff\x58\x04\x04\x02\x18\x08"),
          (0, b"\xff\x06" + vlq(len(marker.encode())) + marker.encode())]
    t1 = []
    for a, b, n, v in notes:
        t1 += [(int(a * tps), bytes([0x90, n, v])), (int(b * tps), bytes([0x80, n, 0]))]
        for k in range(8):   # a breath swell over the note
            t1.append((int((a + (b - a) * k / 8) * tps), bytes([0xB0, 2, int(40 + 80 * np.sin(np.pi * k / 8))])))
    with open(path, "wb") as f:
        f.write(b"MThd" + struct.pack(">IHHH", 6, 1, 2, tpq) + track(t0) + track(t1))

def render(notes, bright=0.3):
    x = np.zeros(int(RATE * SECONDS))
    for a, b, n, v in notes:
        i, j = int(a * RATE), min(len(x), int(b * RATE))
        t = np.arange(j - i) / RATE
        f = 440 * 2 ** ((n - 69) / 12)
        env = np.minimum(1, t / 0.03) * np.minimum(1, (t[-1] - t + 1e-9) / 0.08)
        x[i:j] += (v / 127) * 0.3 * env * (np.sin(2 * np.pi * f * t) + bright * np.sin(4 * np.pi * f * t))
    return x

def write_wav(name, x):
    with wave.open(f"{TAKE}/{name}", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes((np.clip(x, -1, 1) * 32767 * 0.8).astype("<i2").tobytes())

alto = [(0.2, 0.9, 72, 96), (1.0, 1.6, 74, 90), (1.7, 2.6, 76, 100), (2.8, 3.6, 74, 88)]
tenor = [(0.3, 1.4, 64, 90), (1.5, 2.2, 65, 84), (2.4, 3.7, 67, 94)]
a_snd, t_snd = render(alto, 0.4), render(tenor, 0.2)
rng = np.random.default_rng(11)
tail = 1.5
ir = rng.standard_normal(int(RATE * tail)) * np.exp(-np.arange(int(RATE * tail)) / RATE * 6.9 / tail) * 0.04
wet = 0.5 * np.pad(t_snd, (0, len(ir) - 1)) + np.convolve(t_snd, ir)

midi_file(f"{TAKE}/{FOLDER}.mid", alto, "Frankensax: Alto")
write_wav(f"{FOLDER}.wav", a_snd)
midi_file(f"{TAKE}/{FOLDER} frankensax-2.mid", tenor, "Tenor: Breathy tenor")
write_wav(f"{FOLDER} frankensax-2.wav", t_snd)
write_wav(f"{FOLDER} cushion-wet.wav", wet)
write_wav(f"{FOLDER} cushion-dry.wav", t_snd)
for d, name in (("frankensax", "Alto"), ("frankensax-2", "Breathy tenor")):
    open(f"{TAKE}/state/{d}/take.vanepreset", "w").write(f'<VanePreset name="{name}"/>\n')

def lanes(stem, label, wav, role):
    return [
        {"id": f"{stem}-notes", "kind": "notes", "name": label, "track": 1},
        {"id": f"{stem}-breath", "kind": "breath", "name": f"{label} breath", "track": 1, "cc": 2},
        {"id": f"{stem}-out", "kind": "audio", "role": role, "name": f"{label} (sound)", "file": wav, "start": 0, "seconds": SECONDS},
    ]

def dump(path, obj):
    with open(path, "w") as f: json.dump(obj, f, indent=2, ensure_ascii=False); f.write("\n")

manifest = {
    "format": "mtilt-take", "formatVersion": 1, "piece": "frankensax", "title": "Horns",
    "when": "2026-12-20T20:30:00Z", "seconds": SECONDS,
    "clock": {"bpm": BPM, "meter": "4/4", "followed": True},
    "keep": {"reach": "since-change"},
    "files": {"midi": f"{FOLDER}.mid"},
    "lanes": lanes("frankensax", "Alto", f"{FOLDER}.wav", "main"),
    "group": {"id": "horns", "name": "Horns", "call": "sample-group-call", "answerBy": "2026-12-20T20:30:28Z"},
    "state": {"preset": "Alto", "edited": False, "file": "state/frankensax/take.vanepreset"},
}
dump(f"{TAKE}/{FOLDER}.json", manifest)
dump(f"{TAKE}/lanes/frankensax.json", {
    "format": "mtilt-take-lanes", "formatVersion": 1, "piece": "frankensax", "call": "sample-group-call",
    "when": "2026-12-20T20:30:02Z",
    "member": {"label": "Tenor", "track": {"name": "Tenor", "color": "#c86b2a"}, "group": "Horns", "follows": None},
    "files": {"midi": f"{FOLDER} frankensax-2.mid"},
    "lanes": lanes("frankensax-2", "Tenor", f"{FOLDER} frankensax-2.wav", "stem"),
    "state": {"preset": "Breathy tenor", "edited": False, "file": "state/frankensax-2/take.vanepreset"},
    "titleHint": None, "align": {"clock": "steady"},
})
dump(f"{TAKE}/lanes/cushion.json", {
    "format": "mtilt-take-lanes", "formatVersion": 1, "piece": "cushion", "call": "sample-group-call",
    "when": "2026-12-20T20:30:06Z",
    "member": {"label": "Tenor room", "track": {"name": "Tenor"}, "group": "Horns", "follows": "Tenor"},
    "lanes": [
        {"id": "cushion-wet", "kind": "audio", "role": "wet", "name": "Cushion (wet)", "file": f"{FOLDER} cushion-wet.wav", "start": 0, "seconds": round(len(wet) / RATE, 3)},
        {"id": "cushion-dry", "kind": "audio", "role": "input", "name": "Cushion input (dry)", "file": f"{FOLDER} cushion-dry.wav", "start": 0, "seconds": SECONDS},
    ],
    "align": {"clock": "steady", "refine": "input"}, "tailSeconds": tail, "lateSeconds": 0,
    "state": {"preset": "Studio", "edited": False},
})
dump(f"{ROOT}/Library/items/group-take-sample.json", {
    "envelope": "enkerli-library-item", "envelopeVersion": 1, "id": "6f1d2c3b-8e4a-4f21-b7d9-0c5e3a91f2d6",
    "kind": "clip", "format": "mtilt-take", "formatVersion": 1,
    "title": "Horns, 2026-12-20 15:30", "creator": "user", "app": "vane", "savedAt": "2026-12-20T20:30:29Z",
    "provenance": {"license": "NOASSERTION", "generator": {"app": "vane", "version": "sample"}},
    "facets": {"piece": "frankensax", "seconds": SECONDS, "group": "Horns", "members": "frankensax,frankensax,cushion",
               "lanes": "notes,breath,audio", "localOnly": True},
    "tags": ["take", "group"],
    "payload": {"folder": f"~/Music/MTILT/Takes/Groups/{FOLDER}", "take": manifest},
})
print("wrote", TAKE)
