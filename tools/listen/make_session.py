"""Make a blind listening session: the clips to compare, and the pairs to hear (docs/LOCAL_MODEL_METHOD.md, "A
listening protocol first").

   python3 tools/listen/make_session.py name=<session> [kind=lines|folders] [out=build/listen]
       lines:   model=build/lines/demo/lines-tuned.pt corpus=build/lines/corpus.jsonl vane=<Vane folder>
                [before=legacy] [after=now] [model_before=<an older model>] [items=12] [marked=tools/lines/marked.txt] [patch=controls.json]
       folders: folders=name1:dir1,name2:dir2[,...]   (any .wav files; same file names are paired)
       either:  [repeats=0.25] [seed=1]

kind=lines (the default) writes the same lines twice (with model_before=, the "before" lines come from that model), over the same chords, shapes and random draws: once as the
line model wrote before a change ("before"), once as it writes now ("after"). Half are bass lines, half melodies.
Every clip is played by WindCore with one patch, so only the writing differs. Your marked takes (marked.txt),
played by the same patch, are a third version, "reference": real playing, cut to the same length.

The pairs: every before line against its after line (the change itself), and some melodies of each version against a
reference take (how far each is from playing; bass lines are not heard against wind takes). A share of pairs (repeats=0.25) comes back later with the sides
swapped, to show how steady the ear is that day. Which side each version is on is drawn at random, and the page
never says which is which until the end.

Writes out/<session>/: clips/*.wav, session.json (the versions, the clips, the pairs in the order they will be
heard). Nothing leaves the machine.
"""
import sys, os, json, glob, shutil
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "tools", "lines"))

SETUPS = {
    "legacy": dict(legacy=True, label="before the repeated-notes fix"),
    "now": dict(legacy=False, label="as the line model writes now"),
}


def write_wav(path, x, rate=24000):
    import chordwords as cw
    cw.write_wav(path, 0.8 * x / max(1e-6, float(np.abs(x).max())), rate)


def lines_session(kv, clips, rng):
    import torch, linemodel as lm
    torch.set_num_threads(max(1, min(4, os.cpu_count() or 1)))
    vane = kv["vane"]; sys.path.insert(0, os.path.join(vane, "WindCore", "tools")); import match, wc
    patch = match.default_patch()
    if "patch" in kv: patch.update(json.load(open(kv["patch"])))
    net, _ = lm.load(kv["model"]); net_before = lm.load(kv["model_before"])[0] if "model_before" in kv else net
    progs = [[(c["t"], c["root"], c["pcs"], c.get("sym", "")) for c in json.loads(r)["chords"]] for r in open(kv["corpus"]) if r.strip()]
    before, after = kv.get("before", "legacy"), kv.get("after", "now")
    n, bpm, secs = int(kv.get("items", 12)), 100.0, 9.6; spb = 60.0 / bpm
    versions = {"before": SETUPS[before]["label"] + (", the model as it was" if "model_before" in kv else ""), "after": SETUPS[after]["label"], "reference": "your marked takes, played by the same patch"}
    items = []
    for i in range(n):
        reg = (36, 5) if i % 2 == 0 else (62, 7)
        prog = progs[int(rng.integers(len(progs)))]; ch = [(b * spb, r, p, s) for b, r, p, s in prog if b * spb < secs]
        base = reg[0] + int(rng.integers(-2, 3)); w = float(rng.uniform(0, reg[1])); ph = float(rng.uniform(0, 6))
        temp = float(rng.uniform(0.7, 1.3)); seed = int(rng.integers(1 << 30)); name = "%s%02d" % ("bass" if i % 2 == 0 else "melody", i)
        for v, setup in (("before", before), ("after", after)):
            notes, breath = lm.write(net_before if v == "before" else net, lambda t: base + w * np.sin(1.3 * t + ph), secs, start_pitch=base, chords=ch,
                                     temperature=temp, seed=seed, bpm=bpm, legacy=SETUPS[setup]["legacy"])
            x = match.render(lm.events_for_windcore(notes, breath), patch)
            f = "%s-%s.wav" % (name, v); write_wav(os.path.join(clips, f), x)
            items.append(dict(clip=f, version=v, item=name, notes=len(notes), register="bass" if i % 2 == 0 else "melody",
                              repeats=round(float(np.mean(np.diff([q[2] for q in notes]) == 0)) if len(notes) > 2 else 0.0, 3)))
    sys.path.insert(0, os.path.join(ROOT, "tools", "lines")); import demo
    for take in demo.read_marked(kv.get("marked", os.path.join(ROOT, "tools", "lines", "marked.txt")), vane):
        ev = lm.events_for_windcore(take.notes, take.breath) if take.breath else lm.events_for_windcore(take.notes, lm.breath_curve(take.notes, [(0.6, 0.7, 0.5)] * len(take.notes)))
        x = match.render(ev, patch)[: int((secs + 0.6) * match.RATE)]
        f = "take-%s.wav" % take.name; write_wav(os.path.join(clips, f), x)
        items.append(dict(clip=f, version="reference", item=take.name))
    return versions, items


def folders_session(kv, clips, rng):
    versions, items = {}, []
    for spec in kv["folders"].split(","):
        name, d = spec.split(":", 1); versions[name] = d
        for p in sorted(glob.glob(os.path.join(d, "*.wav"))):
            f = "%s-%s" % (name, os.path.basename(p)); shutil.copy(p, os.path.join(clips, f))
            items.append(dict(clip=f, version=name, item=os.path.splitext(os.path.basename(p))[0]))
    return versions, items


def pairs_for(versions, items, rng, repeats):
    """Matched pairs (same item, two versions), then each non-reference version against reference takes."""
    by = {}
    for it in items: by.setdefault(it["version"], []).append(it)
    names = [v for v in versions if v != "reference"]; pairs = []
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            match_b = {it["item"]: it for it in by.get(b, [])}
            for it in by.get(a, []):
                if it["item"] in match_b: pairs.append((it["clip"], match_b[it["item"]]["clip"]))
    refs = by.get("reference", [])
    if refs:
        for v in names:
            # real playing is wind lines, so only melodies are heard against it, not bass lines
            pool = [it for it in by.get(v, []) if it.get("register", "melody") != "bass"]
            for it in rng.permutation(pool)[: max(2, len(pool) // 2)]:
                pairs.append((it["clip"], refs[int(rng.integers(len(refs)))]["clip"]))
    trials = []
    for a, b in pairs:
        trials.append([a, b] if rng.random() < 0.5 else [b, a])
    order = list(rng.permutation(len(trials)))
    out = [dict(id="t%02d" % k, left=trials[i][0], right=trials[i][1]) for k, i in enumerate(order)]
    # repeats: some pairs again, sides swapped, in the second half
    again = rng.choice(len(out), max(1, int(round(repeats * len(out)))), replace=False)
    half = len(out) // 2
    for j, i in enumerate(sorted(again)):
        t = out[i]; pos = half + int(rng.integers(len(out) - half + 1))
        out.insert(pos, dict(id="r%02d" % j, left=t["right"], right=t["left"], repeat_of=t["id"]))
    return out


def main(argv):
    kv = dict(a.split("=", 1) for a in argv if "=" in a)
    if "name" not in kv: sys.exit(__doc__)
    rng = np.random.default_rng(int(kv.get("seed", 1)))
    out = os.path.join(kv.get("out", os.path.join(ROOT, "build", "listen")), kv["name"]); clips = os.path.join(out, "clips")
    os.makedirs(clips, exist_ok=True)
    kind = kv.get("kind", "folders" if "folders" in kv else "lines")
    versions, items = (folders_session if kind == "folders" else lines_session)(kv, clips, rng)
    trials = pairs_for(versions, items, rng, float(kv.get("repeats", 0.25)))
    json.dump(dict(name=kv["name"], kind=kind, versions=versions, clips=items, trials=trials, made=__import__("time").strftime("%Y-%m-%d %H:%M")),
              open(os.path.join(out, "session.json"), "w"), indent=1)
    print("session %s: %d clips, %d pairs (%d repeated), in %s" % (kv["name"], len(items), len(trials), sum("repeat_of" in t for t in trials), out))


if __name__ == "__main__":
    main(sys.argv[1:])
