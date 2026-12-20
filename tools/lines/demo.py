"""Train the line model in three stages and show what each stage gained.

   python3 tools/lines/demo.py corpus=lines.jsonl marked=tools/lines/marked.txt vane=<Vane folder> out=DIR
          [epochs=4] [tune=20] [patch=controls.json] [seed=1]

Stages, each measured on takes it did not train on (one take held out at a time, all seven in turn):
  0. untrained: the network as it starts, guessing;
  1. the suite's generators: Consort lines over ProgGenie progressions (corpus.mjs), no takes;
  2. then your marked takes: stage 1 tuned on the other takes, with some generator lines mixed back in so
     it keeps what it knew;
  and, for comparison, the marked takes alone (no generator stage), to see what the generators add.

The numbers are bits per note (how surprised the model is by the note that was actually played; lower is
better; guessing evenly costs 4.64 bits for the interval and 3.32 for the rhythm) and the breath error
(mean distance from the breath actually played, 0..1).

Then the final model (stage 1 tuned on every marked take) writes new lines over a few drawn shapes, once at
each stage, as MIDI with breath on CC2 and as audio through WindCore (Vane's folder, vane=), with the patch
in patch= (the controls match.py fitted, for instance). Nothing is sent anywhere; the takes are read in place.
"""
import sys, os, json, copy, math, time
import numpy as np, torch
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import linemodel as lm

SHAPES = {
    # drawn contours, as functions of seconds -> MIDI pitch (a qurve file can stand in for any of them)
    "arch": lambda t: 58 + 16 * math.sin(math.pi * min(max(t / 8.0, 0), 1)),
    "falling-waves": lambda t: 74 - 1.6 * t + 4 * math.sin(2 * math.pi * t / 2.7),
    "climb-and-settle": lambda t: 55 + 18 * (1 - math.exp(-t / 2.5)) - 3 * max(0, t - 6),
}

def qurve_shape(path, seconds=8.0, low=55, high=79):
    """A DrawnQurve qurve (library item, payload.values: 256 numbers 0..1) as a contour over `seconds`."""
    v = json.load(open(path)); v = v.get("payload", v).get("values", v)
    v = np.array(v, float)
    return lambda t: low + (high - low) * float(np.interp(t / seconds * (len(v) - 1), np.arange(len(v)), v))

def read_marked(path, vane):
    """One take per line: a path, relative to this repo or (starting 'vane:') to Vane's folder. '#' comments."""
    root = os.path.dirname(os.path.dirname(HERE)); takes = []
    for row in open(path):
        row = row.split("#")[0].strip()
        if not row: continue
        p = os.path.join(vane, row[5:]) if row.startswith("vane:") else os.path.join(root, row)
        name = os.path.basename(os.path.dirname(p)) if os.path.basename(p) == "take.mid" else os.path.basename(p)[:-4]
        takes.append(lm.line_from_midi(p, name))
    return takes

def tune(base, takes_enc, replay, epochs, seed, held=None):
    """Stage 2: from `base`, train on takes with generator lines mixed back in, for `epochs` epochs."""
    net = copy.deepcopy(base)
    curve = []
    def every(ep):
        if held is not None: curve.append(lm.evaluate(net, held))
    lm.train(net, takes_enc * 4 + replay, epochs, lr=1e-3, seed=seed, size=16, every=every)
    return net, curve

def tune_chosen(base, takes_enc, replay, most, seed, held=None):
    """How long to tune is chosen without looking at the held-out take: each training take is held out in turn
    from the others, the epochs where those inner takes did best (interval and rhythm bits together) are
    averaged, and the model is then tuned on all the training takes for that long."""
    scores = np.zeros(most)
    for j in range(len(takes_enc)):
        inner = [takes_enc[i] for i in range(len(takes_enc)) if i != j]
        _, c = tune(base, inner, replay, most, seed + 31 * j, [takes_enc[j]])
        scores += np.array([r["interval_bits"] + r["rhythm_bits"] for r in c]) * len(takes_enc[j]["int"])
    best = int(np.argmin(scores)) + 1
    net, curve = tune(base, takes_enc, replay, most, seed, held)
    chosen, _ = tune(base, takes_enc, replay, best, seed)
    return chosen, curve, best

def svg(series, path, title, ylabel, xlabel):
    W, H, L, B = 640, 300, 60, 42
    ys = [v for _, s, _ in series for v in s]; lo, hi = min(ys) * 0.95, max(ys) * 1.03
    n = max(len(s) for _, s, _ in series) - 1 or 1
    X = lambda i: L + (W - L - 16) * i / n; Y = lambda v: 18 + (H - B - 18) * (hi - v) / (hi - lo)
    o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" font-family="sans-serif" font-size="12">' % (W, H),
         '<text x="%d" y="13">%s</text>' % (L, title)]
    for k in range(5):
        v = lo + (hi - lo) * k / 4
        o.append('<line x1="%d" x2="%d" y1="%.1f" y2="%.1f" stroke="#ccc"/><text x="4" y="%.1f">%.2f</text>' % (L, W - 16, Y(v), Y(v), Y(v) + 4, v))
    for j, (name, s, col) in enumerate(series):
        o.append('<polyline fill="none" stroke="%s" stroke-width="2" points="%s"/>' % (col, " ".join("%.1f,%.1f" % (X(i), Y(v)) for i, v in enumerate(s))))
        o.append('<rect x="%d" y="%d" width="10" height="10" fill="%s"/><text x="%d" y="%d">%s</text>' % (W - 230, 24 + 16 * j, col, W - 215, 33 + 16 * j, name))
    o.append('<text x="%d" y="%d">%s</text><text x="4" y="%d">%s</text></svg>' % (W // 2 - 70, H - 8, xlabel, H - 8, ylabel))
    open(path, "w").write("\n".join(o))

def main(argv):
    kv = dict(a.split("=", 1) for a in argv if "=" in a)
    out = kv.get("out", "build/lines"); os.makedirs(out, exist_ok=True)
    seed = int(kv.get("seed", 1)); torch.manual_seed(seed)
    vane = kv.get("vane", os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(HERE))), "Vane"))
    gen = [e for e in (lm.encode(l) for l in lm.lines_from_corpus(kv["corpus"])) if e]
    takes = read_marked(kv.get("marked", os.path.join(HERE, "marked.txt")), vane)
    T = [lm.encode(t) for t in takes]
    rng = np.random.default_rng(seed); order = rng.permutation(len(gen))
    gen_train = [gen[i] for i in order[: int(0.9 * len(gen))]]; gen_val = [gen[i] for i in order[int(0.9 * len(gen)):]]
    log = open(os.path.join(out, "log.txt"), "w")
    def say(*a):
        msg = " ".join(str(x) for x in a); print(msg); log.write(msg + "\n"); log.flush()
    say("generator lines %d (%d notes), marked takes %d (%d notes): %s" % (len(gen), sum(len(e["int"]) for e in gen),
        len(T), sum(len(e["int"]) for e in T), ", ".join(t.name for t in takes)))

    # stage 0 and stage 1
    t0 = time.time(); s0 = lm.LineNet(); s0_state = copy.deepcopy(s0)
    curve1 = []
    s1 = copy.deepcopy(s0)
    def every(ep):
        g = lm.evaluate(s1, gen_val); k = lm.evaluate(s1, T, as_generator=True)
        curve1.append((g, k)); say("stage 1 epoch %2d  generator lines %.2f / %.2f bits (rhythm in beats %.2f)   your takes %.2f / %.2f bits" % (
            ep, g["interval_bits"], g["rhythm_bits"], g["beat_rhythm_bits"] or 0, k["interval_bits"], k["rhythm_bits"]))
    lm.train(s1, gen_train, int(kv.get("epochs", 4)), seed=seed, every=every)
    say("stage 1 trained in %.0f s" % (time.time() - t0))

    # stage 2, one take held out at a time; and takes alone for comparison
    E = int(kv.get("tune", 20)); replay_n = 300
    rows, curves2, curves_alone = [], [], []
    for k in range(len(T)):
        held = [T[k]]; train_t = [T[j] for j in range(len(T)) if j != k]
        replay = [gen_train[i] for i in rng.choice(len(gen_train), replay_n, replace=False)]
        mean_exp = np.concatenate([e["exp"] for e in train_t]).mean(0)
        base_err = float(np.abs(T[k]["exp"] - mean_exp).mean())
        r0 = lm.evaluate(s0, held); r1 = lm.evaluate(s1, held, as_generator=True)
        s2, c2, e2 = tune_chosen(s1, train_t, replay, E, seed + k, held)
        alone, ca, ea = tune_chosen(s0_state, train_t, [], E, seed + k, held)
        r2, ra = lm.evaluate(s2, held), lm.evaluate(alone, held)
        rows.append(dict(take=takes[k].name, notes=r0["notes"], untrained=r0, generators=r1, tuned=r2, takes_alone=ra,
                         epochs_tuned=e2, epochs_alone=ea, breath_mean_baseline=base_err))
        curves2.append(c2); curves_alone.append(ca)
        say("[tuned %d, alone %d epochs] held out %-22s interval bits: untrained %.2f  generators %.2f  +takes %.2f  takes alone %.2f | rhythm %.2f %.2f %.2f %.2f | breath err %.3f (average breath %.3f)" % (
            e2, ea, takes[k].name, r0["interval_bits"], r1["interval_bits"], r2["interval_bits"], ra["interval_bits"],
            r0["rhythm_bits"], r1["rhythm_bits"], r2["rhythm_bits"], ra["rhythm_bits"], r2["breath_error"], base_err))

    def wmean(key, sub):
        w = np.array([r["notes"] for r in rows], float)
        v = np.array([r[key][sub] if isinstance(r[key], dict) else r[key] for r in rows], float)
        return float(np.sum(w * v) / w.sum())
    summary = {st: {m: round(wmean(st, m), 3) for m in ("interval_bits", "rhythm_bits")} for st in ("untrained", "generators", "tuned", "takes_alone")}
    summary["tuned"]["breath_error"] = round(wmean("tuned", "breath_error"), 3)
    summary["takes_alone"]["breath_error"] = round(wmean("takes_alone", "breath_error"), 3)
    summary["breath_mean_baseline"] = round(wmean("breath_mean_baseline", None) if False else float(np.average([r["breath_mean_baseline"] for r in rows], weights=[r["notes"] for r in rows])), 3)
    say("summary", json.dumps(summary))
    json.dump(dict(summary=summary, folds=rows, stage1=[(g, k) for g, k in curve1]), open(os.path.join(out, "results.json"), "w"), indent=1)

    # curves: stage 1 on generator lines and on takes; stage 2 on held-out takes, by epoch (mean over folds)
    svg([("generator lines (held out)", [g["interval_bits"] for g, _ in curve1], "#2a6fdb"),
         ("your takes (never trained on)", [k["interval_bits"] for _, k in curve1], "#d9822b")],
        os.path.join(out, "curve-stage1.svg"), "Stage 1, the generators: bits per note for the interval", "bits", "epoch")
    w = np.array([r["notes"] for r in rows], float)
    mc = lambda cs, key: [float(np.sum(w * np.array([c[i][key] for c in cs])) / w.sum()) for i in range(E)]
    svg([("generators, then your takes", mc(curves2, "interval_bits"), "#2a6fdb"), ("your takes alone", mc(curves_alone, "interval_bits"), "#d9822b")],
        os.path.join(out, "curve-stage2-interval.svg"), "Stage 2, a held-out take: bits per note for the interval", "bits", "epoch")
    svg([("generators, then your takes", mc(curves2, "breath_error"), "#2a6fdb"), ("your takes alone", mc(curves_alone, "breath_error"), "#d9822b")],
        os.path.join(out, "curve-stage2-breath.svg"), "Stage 2, a held-out take: breath error (0..1)", "error", "epoch")

    # the final model, then new lines at each stage
    replay = [gen_train[i] for i in rng.choice(len(gen_train), replay_n, replace=False)]
    final, _, e_final = tune_chosen(s1, T, replay, E, seed + 99)
    say("final model tuned on all %d takes for %d epochs" % (len(T), e_final))
    lm.save(final, os.path.join(out, "lines-tuned.pt"), dict(takes=[t.name for t in takes], summary=summary))
    lm.save(s1, os.path.join(out, "lines-generators.pt"))
    shapes = dict(SHAPES)
    if "qurve" in kv: shapes["qurve"] = qurve_shape(kv["qurve"])
    render = None
    try:
        sys.path.insert(0, os.path.join(vane, "WindCore", "tools")); import match, wc
        patch = match.default_patch()
        if "patch" in kv: patch.update(json.load(open(kv["patch"])))
        render = lambda notes, breath: match.render(lm.events_for_windcore(notes, breath), patch)
    except Exception as e:
        say("no audio (WindCore not found at %s): %s" % (vane, e))
    os.makedirs(os.path.join(out, "lines"), exist_ok=True)
    made = []
    for sname, shape in shapes.items():
        for stage, net, take_style in (("0-untrained", s0, True), ("1-generators", s1, False), ("2-your-takes", final, True)):
            notes, breath = lm.write(net, shape, 8.0, start_pitch=int(round(shape(0))), take_style=take_style,
                                     seed=seed + 7, breath_from_model=take_style and stage != "0-untrained")
            stem = os.path.join(out, "lines", "%s.%s" % (sname, stage))
            lm.to_midi(notes, breath, stem + ".mid")
            if render:
                x = render(notes, breath); wc.write_wav16(stem + ".wav", 0.5 * x / max(1e-6, np.abs(x).max()), match.RATE)
            err = float(np.mean([abs(p - shape(s + d / 2)) for s, d, p in notes]))
            made.append(dict(shape=sname, stage=stage, notes=len(notes), off_shape=round(err, 2)))
            say("wrote %s: %d notes, %.1f semitones from the shape on average" % (os.path.basename(stem), len(notes), err))
    json.dump(made, open(os.path.join(out, "lines.json"), "w"), indent=1)
    say("wrote", out)

if __name__ == "__main__":
    main(sys.argv[1:])
