"""Words learned from answers: what "funky", "spicy" or "surprising" means to one musicker, from comparisons.

A descriptor here is a word and a score: how much of that word a thing has, as one musicker hears it. It is
learned from answers to small questions, each saved as it is given:

  pair     "Which is funkier?"           A or B (or "about the same", which teaches nothing yet)
  best     "Which is the most surprising?"  one of several: it beat each of the others
  yes/no   "Are these chords spicy?"     a yes or a no about one thing, against the word's own threshold

The score is a weighted sum of named features of the thing (for a line: syncopation, sixteenths, leaps, chord
tones, tensions, rests, register...), fitted to the answers by the Bradley-Terry model (the chance that A is
judged more X than B is the logistic of score(A) - score(B)), with a pull toward zero so a few answers can't
make strong claims. Because the features have names, "what makes it funky, so far" has a plain answer: the
features with the largest weights, and which way they point.

Which pair to ask next is chosen where the word is least settled: two things the score can't yet tell apart,
that differ a lot in their features. That way each answer teaches as much as it can.

This is the smallest version: a word over named features. What the features can't see (a timbre, a feel that
no measure captures) needs features learned by the model itself; the answers saved now will train those too.
"""
import json, math, os, time
import numpy as np

import measures as ms

# ---------------------------------------------------------------- features of a line, by name

FEATURES = [
    ("syncopation", "syncopation"), ("sixteenths", "notes on sixteenths"), ("offbeats", "notes on the offbeat"),
    ("triplets", "triplets"), ("variety", "variety of note values"), ("density", "notes per beat"),
    ("rests", "rests between notes"), ("short", "short, detached notes"), ("repeats", "repeated notes"),
    ("leap", "size of moves"), ("octaves", "octave jumps"), ("range", "range"), ("register", "register (high)"),
    ("chord_tones", "chord tones on strong beats"), ("tensions", "tensions"), ("other", "notes outside"),
    ("resolves", "resolutions by step"), ("downbeats", "notes on the first beat"),
]
NAMES = dict(FEATURES)
COUNTED = {"sixteenths", "offbeats", "triplets", "rests", "short", "repeats", "octaves", "chord_tones", "tensions", "other",
           "resolves", "downbeats"}                     # read as "more ... / fewer ...", the rest as "more ... / less ..."

def line_features(notes, chords=(), bpm=100.0):
    """The named features of a line with a pulse (notes: onset s, duration s, pitch)."""
    m = ms.measure(notes, chords, bpm)
    spb = 60.0 / bpm; on = np.array([n[0] for n in notes]) / spb; du = np.array([n[1] for n in notes]) / spb
    p = np.array([n[2] for n in notes], float); f = on % 1.0
    near = lambda v: np.minimum(np.abs(f - v), np.minimum(np.abs(f - v - 1), np.abs(f - v + 1))) < 0.04
    ioi = np.diff(np.append(on, on[-1] + du[-1])); iv = np.abs(np.diff(p))
    x = dict(m)
    x["sixteenths"] = float(np.mean(near(0.25) | near(0.75)))
    x["offbeats"] = float(np.mean(near(0.5)))
    x["rests"] = float(np.mean((ioi - du) > 0.2))
    x["short"] = float(np.mean(du / np.maximum(ioi, 1e-6) < 0.6))
    x["repeats"] = float(np.mean(iv == 0)) if len(iv) else 0.0
    x["octaves"] = float(np.mean(iv >= 11)) if len(iv) else 0.0
    x["range"] = float(np.ptp(p)) / 12.0; x["register"] = float((p.mean() - 48) / 12.0)
    x["downbeats"] = float(np.mean(near(0) & (np.floor(on) % 4 == 0)))
    return np.array([float(x.get(k) or 0.0) for k, _ in FEATURES])


# ---------------------------------------------------------------- the word

class Word:
    """One descriptor: its answers, and the score fitted to them."""
    def __init__(self, word, path=None, l2=1.0, features=None, counted=None, domain=None):
        """features: (key, plain name) pairs, lines' by default; chordwords.py passes its own."""
        self.word = word; self.path = path; self.l2 = l2
        self.F = list(features or FEATURES); self.C = set(COUNTED if counted is None else counted); self.domain = domain
        self.items = {}            # id -> feature vector (what was compared)
        self.answers = []          # ("pair", a, b) a judged more X than b | ("yes", a, bool) | ("same", a, b)
        self.w = np.zeros(len(self.F)); self.b = 0.0; self.mu = None; self.sd = None
        if path and os.path.exists(path): self.load()

    # answers
    def add_item(self, key, x): self.items[key] = np.asarray(x, float)
    def more(self, a, b, when=None): self.answers.append(("pair", a, b, when or time.strftime("%Y-%m-%dT%H:%M:%S"))); self.fit()
    def best(self, winner, others):
        for o in others: self.answers.append(("pair", winner, o, time.strftime("%Y-%m-%dT%H:%M:%S")))
        self.fit()
    def yes(self, a, is_it): self.answers.append(("yes", a, bool(is_it), time.strftime("%Y-%m-%dT%H:%M:%S"))); self.fit()
    def same(self, a, b): self.answers.append(("same", a, b, time.strftime("%Y-%m-%dT%H:%M:%S")))

    # fitting
    def _norm(self):
        X = np.array(list(self.items.values()))
        self.mu = X.mean(0) if len(X) else np.zeros(len(self.F))
        self.sd = X.std(0) + 1e-3 if len(X) > 1 else np.ones(len(self.F))

    def z(self, x): return (np.asarray(x, float) - self.mu) / self.sd

    def fit(self, answers=None, iters=200):
        """Bradley-Terry for pairs and logistic for yes/no, sharing one weight vector; Newton steps."""
        self._norm(); ans = self.answers if answers is None else answers
        rows, ys = [], []
        for a in ans:
            if a[0] == "pair": rows.append(np.append(self.z(self.items[a[1]]) - self.z(self.items[a[2]]), 0.0)); ys.append(1.0)
            elif a[0] == "yes": rows.append(np.append(self.z(self.items[a[1]]), 1.0)); ys.append(1.0 if a[2] else 0.0)
        d = len(self.F) + 1; theta = np.zeros(d)
        if rows:
            A = np.array(rows); y = np.array(ys); R = self.l2 * np.eye(d); R[-1, -1] = 1e-3
            for _ in range(iters):
                p = 1 / (1 + np.exp(-A @ theta)); g = A.T @ (p - y) + R @ theta
                H = A.T @ (A * (p * (1 - p))[:, None]) + R
                step = np.linalg.solve(H, g); theta -= step
                if np.max(np.abs(step)) < 1e-6: break
        self.w, self.b = theta[:-1], theta[-1]
        if self.path: self.save()
        return self

    def score(self, x): return float(self.z(x) @ self.w)

    def agreement(self):
        """Leave-one-out: of the pairs answered, the share the word would have called right without that answer."""
        pairs = [i for i, a in enumerate(self.answers) if a[0] == "pair"]
        if len(pairs) < 4: return None
        right = 0
        for i in pairs:
            rest = self.answers[:i] + self.answers[i + 1:]
            w = Word(self.word, l2=self.l2, features=self.F, counted=self.C); w.items = self.items; w.fit(rest)
            a = self.answers[i]; right += w.score(self.items[a[1]]) > w.score(self.items[a[2]])
        return right / len(pairs)

    def meaning(self, top=5):
        """What the word means so far: the features that weigh most, and which way."""
        order = np.argsort(-np.abs(self.w))[:top]
        return [dict(feature=self.F[i][0], name=self.F[i][1], weight=round(float(self.w[i]), 2),
                     says=("more " if self.w[i] > 0 else "fewer " if self.F[i][0] in self.C else "less ") + self.F[i][1]) for i in order if abs(self.w[i]) > 0.05]

    def next_pair(self, keys, rng):
        """The pair to ask about: scores close together (unsure), features far apart (informative)."""
        if len(keys) < 2: return None
        best, pick = -1e9, None
        for _ in range(400):
            a, b = rng.choice(len(keys), 2, replace=False); ka, kb = keys[a], keys[b]
            za, zb = self.z(self.items[ka]), self.z(self.items[kb])
            gap = abs(float((za - zb) @ self.w)); spread = float(np.linalg.norm(za - zb))
            v = spread - 2.5 * gap
            if v > best: best, pick = v, (ka, kb)
        return pick

    # saved as a plain file: the word, every answer, the weights
    def save(self):
        json.dump(dict(word=self.word, kind="descriptor", **(dict(domain=self.domain) if self.domain else {}), features=[k for k, _ in self.F],
                       weights=[round(float(v), 4) for v in self.w], threshold=round(float(-self.b), 4),
                       answers=self.answers, items={k: [round(float(v), 4) for v in x] for k, x in self.items.items()}),
                  open(self.path, "w"), indent=1)

    def load(self):
        d = json.load(open(self.path))
        if d.get("features") and d["features"] != [k for k, _ in self.F]: raise ValueError("%s was taught with other features" % self.path)
        self.items = {k: np.array(v) for k, v in d.get("items", {}).items()}
        self.answers = [tuple(a) for a in d.get("answers", [])]
        self.fit() if self.answers else self._norm()
