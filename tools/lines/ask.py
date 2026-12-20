"""Teach the model words by answering small questions: "Which is funkier?", "Are these chords spicy?"

   python3 tools/lines/ask.py model=build/lines/demo/lines-tuned.pt corpus=build/lines/corpus.jsonl
          vane=<Vane folder> [patch=controls.json] [chords=build/lines/chords.jsonl]
          [arrangements=build/lines/arrangements.jsonl] [tunings=build/lines/tunings.jsonl]
          [out=build/lines/words] [port=8767]
   then open http://localhost:8767 (this computer only)

One page for every word, whatever it describes (docs/DESCRIPTORS.md). Type a word and pick what it describes:

  bass lines, melodies   written by the line model over ProgGenie progressions (half the bass lines by the riff
                         writer, riffs.py: a bar or two repeated with variations); 30 named features: the lines' own
                         (groove, harmony, register), how much each note surprises the model, and groove (riff,
                         twist, approach notes, roots, drive, room). phrasewords.py, groovewords.py
  chords                 chords.mjs's progressions, plain, as written or with tensions. chordwords.py
  arrangements           Consort's arranger, four ways per melody. arrangements.mjs, arrwords.py
  tuning                 the same chords in twelve tunings, the suite's adaptive just intonation among them.
                         tunings.mjs, tunewords.py
  patches                Vane's WindCore, every patch playing the same short phrase. Vane's WindCore/tools/words.py

The page asks: which of two is more <word>, which of four is the most, is this one <word>, and "Show me the most"
(its picks among new ones, for you to judge). "Make it more <word>" plays something plain beside the version the
word scores highest: a plain line beside the most <word> of twelve over the same chords, chords as written beside
its tensions, equal temperament beside its tuning, the arranger's own beside its pick, a patch beside one it found
by searching. "Your words" lists every word taught, in every domain, with what each means so far. "Mix" plays the
new ones that two or more words of one domain agree on most (funky and inspiring, spicy and smooth).

Every word is a file, out/<domain>/<word>.json (bass lines and melodies share out/lines/): the answers, the
features of what was compared, the weights. Every answer also goes to out/choices.jsonl. Both stay on this
computer. The lines chooser (steer_lines.py words=out) and Vane's steer.py (words=out/patches) can aim at them.
"""
import sys, os, json, time, threading, re
import numpy as np, torch
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import linemodel as lm, describe as ds, chordwords as cw, arrwords as aw, tunewords as tw, groovewords as gw, riffs

# Every domain: its label on the page, the folder its words live in, the prefix of its items' ids, what "make it
# more" is called. Lines also have a register: the centre MIDI note of their shape, and how far it wanders.
DOMAINS = {
    "bass": dict(label="bass lines", folder="lines", prefix="B", more="a bass line", register=(36, 6)),
    "melody": dict(label="melodies", folder="lines", prefix="M", more="a melody", register=(62, 8)),
    "chords": dict(label="chords", folder="chords", prefix="C", more="a progression"),
    "arrangements": dict(label="arrangements", folder="arrangements", prefix="A", more="an arrangement"),
    "tuning": dict(label="tuning", folder="tuning", prefix="T", more="the tuning"),
    "patches": dict(label="patches (Vane)", folder="patches", prefix="V", more="a patch"),
}


class Asker:
    def __init__(self, model, corpus, out, vane, patch_path=None, chords=None, arrangements=None, tunings=None):
        self.out = out; os.makedirs(os.path.join(out, "audio"), exist_ok=True)
        self.net, _ = lm.load(model)
        self.progs = [[(c["t"], c["root"], c["pcs"], c.get("sym", "")) for c in json.loads(r)["chords"]] for r in open(corpus) if r.strip()]
        self.chord_pool = cw.load(chords) if chords and os.path.exists(chords) else []
        self.arr_pool = aw.load(arrangements) if arrangements and os.path.exists(arrangements) else []
        self.readings = tw.load(tunings) if tunings and os.path.exists(tunings) else []
        if self.readings and len(self.readings) != len(self.chord_pool): self.readings = []      # made from another chords.jsonl
        self.render = self.vw = None
        try:
            sys.path.insert(0, os.path.join(vane, "WindCore", "tools")); import match, wc, words as vw
            self.patch = match.default_patch()
            if patch_path: self.patch.update(json.load(open(patch_path)))
            self.render = lambda notes, breath: match.render(lm.events_for_windcore(notes, breath), self.patch)
            self.wc, self.rate, self.vw, self.match = wc, match.RATE, vw, match
        except Exception as e:
            print("no WindCore (lines play without audio, no patches):", vane, "(", e, ")")
        self.rng = np.random.default_rng(int(time.time()))
        self.items = {}; self.n = 0; self.bpm = 100.0; self.seconds = 9.6; self.domain = "bass"
        self.word = None; self.question = None; self.history = []
        self.log = open(os.path.join(out, "choices.jsonl"), "a"); self.lock = threading.Lock()

    # ------------------------------------------------------------ what each domain is made of

    def features_of(self, domain):
        """(features, counted) for a domain's words."""
        if domain in ("bass", "melody"): return gw.FEATURES, gw.COUNTED
        if domain == "patches": return self.vw.FEATURES, set()
        mod = dict(chords=cw, arrangements=aw, tuning=tw)[domain]
        return mod.FEATURES, mod.COUNTED

    def available(self, domain):
        """Why a domain can't be taught here, or None."""
        if domain == "chords" and not self.chord_pool: return "no chord progressions: start ask.py with chords=build/lines/chords.jsonl"
        if domain == "arrangements" and not self.arr_pool: return "no arrangements: start ask.py with arrangements=build/lines/arrangements.jsonl"
        if domain == "tuning" and not self.readings: return "no tunings: start ask.py with chords= and tunings= made from the same chords.jsonl"
        if domain == "patches" and not self.vw: return "no patches: start ask.py with vane= pointing at your Vane folder"
        return None

    def keep(self, domain, notes, labels, seconds, x, audio_x=None, rate=None, **extra):
        """Keep one item: its id, notes and chord labels for the page, audio, features."""
        self.n += 1; key = "%s%04d" % (DOMAINS[domain]["prefix"], self.n); path = os.path.join(self.out, "audio", key + ".wav")
        if audio_x is not None:
            cw.write_wav(path, 0.8 * audio_x / max(1e-6, np.abs(audio_x).max()), rate or cw.RATE)
        item = dict(id=key, notes=notes, chords=labels, seconds=seconds, audio="audio/%s.wav" % key if audio_x is not None else None, x=list(x), **extra)
        self.items[key] = item
        if self.word: self.word.add_item(key, item["x"])
        return item

    def write_line(self, domain=None, temperature=None, prog=None, shape=None, riff=None):
        """A line over a progression and a shape (drawn at random unless given), at a temperature from calm to wild;
        for bass lines, half of them (or riff=True) from the riff writer."""
        domain = domain or self.domain; c, wob = DOMAINS[domain]["register"]
        prog = prog or self.progs[int(self.rng.integers(len(self.progs)))]; spb = 60.0 / self.bpm
        ch = [(b * spb, r, pcs, sym) for b, r, pcs, sym in prog if b * spb < self.seconds]
        base, w, ph = shape or (c + int(self.rng.integers(-3, 4)), float(self.rng.uniform(0, wob)), float(self.rng.uniform(0, 6)))
        t = temperature or float(self.rng.uniform(0.5, 1.9))
        if riff is None: riff = domain == "bass" and temperature is None and self.rng.random() < 0.5
        if riff:
            notes, breath, _ = riffs.write_riff(self.net, ch, self.seconds, self.bpm, self.rng, base=base)
        else:
            notes, breath = lm.write(self.net, lambda s: base + w * np.sin(1.3 * s + ph), self.seconds, start_pitch=base, chords=ch,
                                     take_style=True, temperature=t, seed=int(self.rng.integers(1 << 30)), bpm=self.bpm)
        x = self.render(notes, breath) if self.render else None
        return self.keep(domain, [[round(s, 3), round(d, 3), p] for s, d, p in notes], [[round(c_[0], 3), c_[3]] for c_ in ch],
                         self.seconds, gw.features(self.net, notes, ch, self.bpm), x, self.rate if x is not None else None)

    def write_chords(self, prog=None, level=None, amount=None, it=None):
        prog = prog or self.chord_pool[int(self.rng.integers(len(self.chord_pool)))]
        it = it or cw.item_from(prog, int(self.rng.choice(3, p=[0.25, 0.35, 0.4])) if level is None else level, self.rng, amount)
        return self.keep("chords", it["notes"], it["labels"], cw.SECONDS, cw.features(it), cw.render(it))

    def write_arr(self, row=None):
        row = row or self.arr_pool[int(self.rng.integers(len(self.arr_pool)))]; it = aw.item(row)
        return self.keep("arrangements", it["notes"], it["labels"], it["seconds"], aw.features(row), cw.render(it), lean=row["lean"])

    def write_tuned(self, j=None, tuning=None, chorus=None):
        j = int(self.rng.integers(len(self.chord_pool))) if j is None else j
        tuning = tuning or tw.TUNINGS[int(self.rng.integers(len(tw.TUNINGS)))]
        chorus = (tuning == "chorus" or self.rng.random() < 0.15) if chorus is None else chorus
        it = tw.item(self.chord_pool[j], self.readings[j], tuning, self.rng, chorus=chorus)
        return self.keep("tuning", it["notes"], it["labels"], cw.SECONDS, tw.features(it), cw.render(it), tuning=it["name"])

    def phrase_notes(self):
        on = {}; out = []
        for e in sorted(self.vw.PHRASE, key=lambda e: e[0]):
            if e[1] == "on": on[e[2]] = e[0]
            elif e[1] == "off" and e[2] in on: out.append([round(on[e[2]], 3), round(e[0] - on.pop(e[2]), 3), e[2]])
        return out

    def keep_patch(self, patch, x, f):
        item = self.keep("patches", self.phrase_notes(), [], 4.0, self.vw.vector(f), x, self.match.RATE)
        item["patch"] = {k: round(float(v), 4) for k, v in patch.items()}
        return item

    def write_patches(self, n):
        return [self.keep_patch(p, x, f) for p, x, f in self.vw.pool(self.patch, n, self.rng, jobs=max(1, min(4, os.cpu_count() or 1)))]

    def write_item(self, domain=None):
        domain = domain or self.domain
        if domain in ("bass", "melody"): return self.write_line(domain)
        if domain == "patches": return self.write_patches(1)[0]
        return dict(chords=self.write_chords, arrangements=self.write_arr, tuning=self.write_tuned)[domain]()

    def fresh(self, n):
        if self.domain == "patches": return [i["id"] for i in self.write_patches(n)]
        return [self.write_item()["id"] for _ in range(n)]

    # ------------------------------------------------------------ words

    def word_path(self, word, domain):
        d = os.path.join(self.out, DOMAINS[domain]["folder"]); os.makedirs(d, exist_ok=True)
        return os.path.join(d, word.replace(" ", "-") + ".json")

    def load_word(self, word, domain):
        F, C = self.features_of(domain)
        return ds.Word(word, self.word_path(word, domain), features=F, counted=C, domain=DOMAINS[domain]["folder"])

    def set_word(self, word, domain):
        word = re.sub(r"[^a-z0-9 -]", "", word.lower()).strip()[:40]
        if not word: return
        domain = domain if domain in DOMAINS else self.domain
        why = self.available(domain)
        if why: raise ValueError(why)
        self.domain = domain; self.word = self.load_word(word, domain)
        prefix = DOMAINS[domain]["prefix"]
        self.items = {k: i for k, i in self.items.items() if k.startswith(prefix)}
        for k, i in self.items.items(): self.word.add_item(k, i["x"])
        self.history = [self.word.agreement()]
        need = 24 - len(self.items)
        if need > 0: self.fresh(need)
        self.word._norm(); self.ask("pair")

    def ask(self, kind, mix=None):
        keys = [k for k in self.word.items if k in self.items]; w = self.word
        if kind == "pair":
            pick = w.next_pair(keys, self.rng) if w.answers else tuple(self.rng.choice(keys, 2, replace=False))
            self.question = dict(kind="pair", ids=list(pick))
        elif kind == "best":
            self.question = dict(kind="best", ids=[str(k) for k in self.rng.choice(keys, 4, replace=False)])
        elif kind == "yes":
            self.question = dict(kind="yes", ids=[str(self.rng.choice(keys))])
        elif kind == "show":
            r = sorted(self.fresh(12), key=lambda k: -w.score(self.items[k]["x"]))
            self.question = dict(kind="show", ids=r[:3] + r[-1:])
        elif kind == "more":
            self.question = dict(kind="more", ids=self.make_more(), domain=self.domain)
        elif kind == "mix":
            self.question = self.mix(mix or [])

    def make_more(self):
        """[the version the word scores highest, the plain one] for this domain."""
        w, d = self.word, self.domain
        if d in ("bass", "melody"):
            prog = self.progs[int(self.rng.integers(len(self.progs)))]; c, wob = DOMAINS[d]["register"]
            shape = (c + int(self.rng.integers(-3, 4)), float(self.rng.uniform(0, wob)), float(self.rng.uniform(0, 6)))
            plain = self.write_line(d, 0.7, prog, shape, riff=False)
            cands = [self.write_line(d, float(t), prog, shape, riff=False) for t in np.linspace(0.6, 1.9, 6 if d == "bass" else 12)]
            if d == "bass": cands += [self.write_line(d, 1.0, prog, shape, riff=True) for _ in range(6)]
            best = max(cands, key=lambda i: w.score(i["x"]))
            return [best["id"], plain["id"]]
        if d == "chords":
            prog = self.chord_pool[int(self.rng.integers(len(self.chord_pool)))]
            written = self.write_chords(it=cw.item_from(prog, 1, self.rng))
            return [self.write_chords(it=cw.spice_up(prog, w, self.rng)[0])["id"], written["id"]]
        if d == "tuning":
            j = int(self.rng.integers(len(self.chord_pool)))
            cands = [(t, c) for t in tw.TUNINGS if t not in ("equal", "chorus") for c in (False, True)] + [("chorus", True)]
            best = max(cands, key=lambda tc: w.score(tw.features(tw.item(self.chord_pool[j], self.readings[j], tc[0], np.random.default_rng(j), chorus=tc[1]))))
            return [self.write_tuned(j, *best)["id"], self.write_tuned(j, "equal", False)["id"]]
        if d == "arrangements":
            mel = self.arr_pool[int(self.rng.integers(len(self.arr_pool)))]["melody"]; vs = aw.versions(self.arr_pool, mel)
            own = next((r for r in vs if r["lean"] == 0), vs[0])
            best = max((r for r in vs if r is not own), key=lambda r: w.score(aw.features(r)))
            return [self.write_arr(best)["id"], self.write_arr(own)["id"]]
        if d == "patches":
            keys = [k for k in self.items if k in w.items and "patch" in self.items[k]]
            base = max(keys, key=lambda k: w.score(self.items[k]["x"]))
            best, f = self.vw.search(w, dict(self.items[base]["patch"]), list(self.patch), gens=15, pop=16,
                                     seed=int(self.rng.integers(1 << 30)), jobs=max(1, min(4, os.cpu_count() or 1)), sigma=0.12)
            x, f = self.vw.render_features(best)
            return [self.keep_patch(best, x, f)["id"], base]

    def mix(self, names):
        """New items that two or more words of this domain agree on: each word's score standardized over twelve
        new ones, summed. The three highest and the lowest."""
        names = [n for n in names if n in self.word_names(self.domain)][:4]
        if len(names) < 2: raise ValueError("pick two or more words taught for %s" % DOMAINS[self.domain]["label"])
        ws = [self.load_word(n, self.domain) for n in names]
        new = self.fresh(12); S = np.array([[wd.score(self.items[k]["x"]) for k in new] for wd in ws])
        S = (S - S.mean(1, keepdims=True)) / (S.std(1, keepdims=True) + 1e-6); tot = S.sum(0)
        order = [new[i] for i in np.argsort(-tot)]
        return dict(kind="mix", ids=order[:3] + order[-1:], words=names)

    def answer(self, body):
        q = self.question; w = self.word; a = body.get("answer")
        if q["kind"] in ("pair", "more"):
            if a in (0, 1): w.more(q["ids"][a], q["ids"][1 - a])
            elif a == "same": w.same(*q["ids"])
        elif q["kind"] == "best" and a in range(len(q["ids"])):
            w.best(q["ids"][a], [k for i, k in enumerate(q["ids"]) if i != a])
        elif q["kind"] in ("yes", "show") and isinstance(a, dict):
            for k, v in a.items():
                if k in q["ids"] and v in (True, False): w.yes(k, v)
        # a mix answer is kept in the record (which item came closest to the words together), not fitted
        self.log.write(json.dumps(dict(t=time.strftime("%Y-%m-%dT%H:%M:%S"), kind="describe", domain=self.domain, word=w.word,
                                       words=q.get("words"), question=q["kind"], offered=q["ids"], answer=a,
                                       tunings=[self.items[i].get("tuning") for i in q["ids"]] if self.domain == "tuning" else None)) + "\n")
        self.log.flush()
        if q["kind"] != "mix": self.history.append(w.agreement())
        self.ask(body.get("next") or (q["kind"] if q["kind"] in ("pair", "best", "yes") else "pair"))

    # ------------------------------------------------------------ every word, in every domain

    def word_names(self, domain):
        d = os.path.join(self.out, DOMAINS[domain]["folder"])
        return sorted(f[:-5] for f in os.listdir(d) if f.endswith(".json")) if os.path.isdir(d) else []

    def all_words(self):
        """Every word taught here: its domain, how many answers, what it means so far (from its file)."""
        out, seen = [], set()
        for dom, info in DOMAINS.items():
            if info["folder"] in seen or self.available(dom): continue
            seen.add(info["folder"]); F, C = self.features_of(dom); names = dict(F)
            for name in self.word_names(dom):
                try:
                    d = json.load(open(self.word_path(name, dom)))
                    if d.get("features") != [k for k, _ in F] or not d.get("answers"): continue
                    wts = np.array(d["weights"]); top = np.argsort(-np.abs(wts))[:3]
                    says = [("more " if wts[i] > 0 else "fewer " if F[i][0] in C else "less ") + names[F[i][0]] for i in top if abs(wts[i]) > 0.05]
                    out.append(dict(word=d["word"], domain="bass lines and melodies" if info["folder"] == "lines" else info["label"],
                                    answers=len(d["answers"]), says=says))
                except Exception:
                    continue
        return out

    def state(self):
        w = self.word; ids = self.question["ids"] if self.question else []
        cards = [{k: v for k, v in self.items[i].items() if k not in ("x", "patch")} | (dict(score=round(w.score(self.items[i]["x"]), 2)) if w and w.answers else {})
                 for i in ids if i in self.items]
        ag = self.history[-1] if self.history else None
        return dict(word=w.word if w else None, domain=self.domain, domains={k: v["label"] for k, v in DOMAINS.items() if not self.available(k)},
                    more_label=DOMAINS[self.domain]["more"], question=self.question, lines=cards, words=self.word_names(self.domain),
                    answers=len(w.answers) if w else 0, meaning=w.meaning(6) if w else [], all_words=self.all_words(),
                    agreement=None if ag is None else round(ag, 2), seconds=self.seconds)


PAGE = r"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Teach a word</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{font-family:-apple-system,system-ui,sans-serif;max-width:900px;margin:1.2rem auto;padding:0 1rem;color:#222}
h1{font-size:1.3rem;margin:.2rem 0}.muted{color:#666;font-size:.9rem}.q{font-size:1.25rem;margin:1rem 0 .4rem}
.card{border:1px solid #ccc;border-radius:8px;padding:.6rem;margin:.5rem 0}.card b{font-size:1.1rem}
svg.roll{width:100%;height:110px;background:#fafafa;border-radius:4px} audio{width:100%}
button{font-size:1rem;padding:.4rem .9rem;margin:.2rem .3rem .2rem 0}.row{display:flex;flex-wrap:wrap;gap:.8rem;align-items:center}
.meaning li{margin:.15rem 0}.pos{color:#2a9d5c}.neg{color:#d9534f} table{border-collapse:collapse;font-size:.9rem} td{padding:.2rem .6rem;border-top:1px solid #ddd;vertical-align:top}
@media (prefers-color-scheme: dark){body{background:#181818;color:#e8e8e8}.card{border-color:#444}.muted{color:#aaa}svg.roll{background:#222}td{border-color:#444}}
</style></head><body>
<h1>Teach a word</h1>
<div class="row"><label>Word <input id="word" list="words" placeholder="funky" style="width:10rem"><datalist id="words"></datalist></label>
 <label>Describes <select id="dom"></select></label><button id="go">Start</button>
 <span class="muted" id="info"></span></div>
<div id="ask"></div>
<div class="row" id="more" style="display:none"><span class="muted">Ask me:</span>
 <button data-next="pair">which of two</button><button data-next="best">the most, of four</button><button data-next="yes">is this one</button>
 <button data-next="show">Show me the most</button><button data-next="more" id="morebtn">Make it more</button></div>
<div class="row" id="mixrow" style="display:none"><span class="muted">Mix words:</span><span id="mixwords"></span><button id="mix">Show me these together</button></div>
<div id="meaning"></div>
<details id="yours"><summary>Your words</summary><div id="allwords"></div></details>
<script>
let S=null;
async function call(path, body, msg){document.getElementById("info").textContent=msg||"writing…";
 const r=await fetch(path,{method:body?"POST":"GET",headers:{"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});S=await r.json();draw();}
function roll(l){if(!l.notes.length)return"";const n=l.seconds||S.seconds, ps=l.notes.map(x=>x[2]), lo=Math.min(...ps)-2, hi=Math.max(...ps)+2, X=t=>t/n*1000, Y=p=>14+80*(hi-p)/(hi-lo);
 const ch=(l.chords||[]).map(c=>`<line x1="${X(c[0])}" x2="${X(c[0])}" y1="0" y2="100" stroke="#2a9d5c66"/><text x="${X(c[0])+3}" y="10" font-size="10" fill="#2a9d5c">${c[1]}</text>`).join("");
 return `<svg class="roll" viewBox="0 0 1000 110" preserveAspectRatio="none">${ch}${l.notes.map(x=>`<rect x="${X(x[0])}" y="${Y(x[2])-3}" width="${Math.max(2,X(x[1]))}" height="6" rx="2" fill="#2a6fdb"/>`).join("")}</svg>`;}
function card(l,label,extra){return `<div class="card"><b>${label}</b> ${l.score!==undefined?`<span class="muted">(${S.word} so far: ${l.score})</span>`:""}${roll(l)}${l.audio?`<audio controls src="${l.audio}"></audio>`:""}${extra||""}</div>`;}
const PLAIN={bass:"A plain one",melody:"A plain one",chords:"As written",tuning:"Equal temperament",arrangements:"The arranger's own",patches:"Where it started"};
const LEAD={bass:"Over the same chords and shape, a plain bass line and the one of twelve it finds most",melody:"Over the same chords and shape, a plain melody and the one of twelve it finds most",
 chords:"The same chords, as written and with the tensions it finds most",tuning:"The same chords in equal temperament and in the tuning it finds most",
 arrangements:"The same melody, as the arranger set it and as the version it finds most",patches:"The patch it scored highest so far and one it found by searching for more"};
function draw(){
 const dsel=document.getElementById("dom"); if(!dsel.options.length||dsel.dataset.n!==String(Object.keys(S.domains).length)){dsel.innerHTML=Object.entries(S.domains).map(([k,v])=>`<option value="${k}">${v}</option>`).join("");dsel.dataset.n=Object.keys(S.domains).length;}
 if(S.word)dsel.value=S.domain;
 document.getElementById("words").innerHTML=S.words.map(w=>`<option>${w}</option>`).join("");
 document.getElementById("info").textContent=S.word?`${S.answers} answers`+(S.agreement!==null?`, agrees with ${Math.round(S.agreement*100)}% of them when each is left out`:""):"";
 if(S.error)document.getElementById("info").textContent=S.error;
 document.getElementById("more").style.display=S.word?"flex":"none";
 if(S.word)document.getElementById("morebtn").textContent=`Make ${S.more_label} more ${S.word}`;
 document.getElementById("mixrow").style.display=S.word&&S.words.length>1?"flex":"none";
 document.getElementById("mixwords").innerHTML=S.words.map(w=>`<label><input type="checkbox" value="${w}" ${w===S.word?"checked":""}> ${w}</label>`).join(" ");
 document.getElementById("allwords").innerHTML=S.all_words.length?`<table>${S.all_words.map(a=>`<tr><td><b>${a.word}</b></td><td>${a.domain}</td><td>${a.answers} answers</td><td>${a.says.join(", ")}</td></tr>`).join("")}</table>`:`<p class="muted">No words taught yet.</p>`;
 const q=S.question, w=S.word, A=document.getElementById("ask"); if(!q||!S.word){A.innerHTML="";return;}
 const L=S.lines;
 if(q.kind==="pair"){A.innerHTML=`<div class="q">Which is more ${w}?</div>`+card(L[0],"A")+card(L[1],"B")+
  `<button data-a="0">A</button><button data-a="1">B</button><button data-a="same">About the same</button><button data-a="skip">Can't say</button>`;}
 else if(q.kind==="more"){const other=PLAIN[S.domain];
  A.innerHTML=`<div class="q">${LEAD[S.domain]} ${S.domain==="patches"?"":w}. Which is more ${w}?</div>`+
  card(L[0],S.domain==="tuning"?`Its tuning (${L[0].tuning})`:"Its version")+card(L[1],other)+`<button data-a="0">Its version</button><button data-a="1">${other}</button><button data-a="skip">Can't say</button>`;}
 else if(q.kind==="best"){A.innerHTML=`<div class="q">Which is the most ${w}?</div>`+L.map((l,i)=>card(l,"ABCD"[i],`<button data-a="${i}">This one</button>`)).join("");}
 else if(q.kind==="mix"){const ws=q.words.join(" and ");A.innerHTML=`<div class="q">New ones the words ${ws} agree on most, and the least. Which comes closest to ${ws}?</div>`+
  L.map((l,i)=>card(l,["Their pick","Second","Third","Their least"][i],`<button data-a="${i}">This one</button>`)).join("");}
 else{const lab=q.kind==="show"?["Its pick","Second","Third","Its least"]:["This one"];
  A.innerHTML=`<div class="q">${q.kind==="show"?`New ones it finds most ${w}, and the least. Is each one ${w}?`:`Is this ${w}?`}</div>`+
  L.map((l,i)=>card(l,lab[i],`<label><input type="radio" name="y${i}" value="yes"> yes</label> <label><input type="radio" name="y${i}" value="no"> no</label>`)).join("")+`<button id="send">Send</button>`;
  document.getElementById("send").onclick=()=>{const a={};L.forEach((l,i)=>{const v=document.querySelector(`input[name=y${i}]:checked`);if(v)a[l.id]=v.value==="yes";});call("/answer",{answer:a});};}
 A.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const v=b.dataset.a;call("/answer",{answer:(v==="same"||v==="skip")?v:+v});});
 document.getElementById("meaning").innerHTML=S.meaning.length?`<p class="q">What ${w} means so far</p><ul class="meaning">`+
  S.meaning.map(m=>`<li class="${m.weight>0?"pos":"neg"}">${m.says} (${m.weight})</li>`).join("")+"</ul>":"";
}
document.getElementById("go").onclick=()=>call("/word",{word:document.getElementById("word").value,domain:document.getElementById("dom").value});
document.querySelectorAll("[data-next]").forEach(b=>b.onclick=()=>call("/ask",{kind:b.dataset.next},b.dataset.next==="more"?"working on it (up to half a minute)…":undefined));
document.getElementById("mix").onclick=()=>call("/ask",{kind:"mix",words:[...document.querySelectorAll("#mixwords input:checked")].map(x=>x.value)});
call("/state");
</script></body></html>"""


def serve(a, port):
    class H(BaseHTTPRequestHandler):
        def log_message(self, *x): pass
        def send(self, body, ctype="application/json", code=200):
            b = body if isinstance(body, bytes) else body.encode()
            self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(b)))
            self.send_header("Cache-Control", "no-store"); self.end_headers(); self.wfile.write(b)
        def do_GET(self):
            path = self.path.split("?")[0]
            if path == "/": return self.send(PAGE, "text/html; charset=utf-8")
            if path == "/state":
                with a.lock: return self.send(json.dumps(a.state()))
            if path.startswith("/audio/") and ".." not in path:
                f = os.path.join(a.out, path.lstrip("/"))
                if os.path.isfile(f): return self.send(open(f, "rb").read(), "audio/wav")
            self.send("not found", "text/plain", 404)
        def do_POST(self):
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            with a.lock:
                try:
                    if self.path == "/word": a.set_word(body.get("word", ""), body.get("domain", body.get("register", "bass")))
                    elif self.path == "/ask" and a.word: a.ask(body.get("kind", "pair"), body.get("words"))
                    elif self.path == "/answer" and a.word and a.question: a.answer(body)
                except Exception as e:
                    import traceback; traceback.print_exc(); return self.send(json.dumps(dict(a.state(), error=str(e))))
                return self.send(json.dumps(a.state()))
    srv = ThreadingHTTPServer(("127.0.0.1", port), H)          # this computer only
    print("open http://localhost:%d   (Ctrl-C to stop; words are kept in %s)" % (port, a.out)); srv.serve_forever()


def main(argv):
    kv = dict(x.split("=", 1) for x in argv if "=" in x)
    if "model" not in kv or "corpus" not in kv: sys.exit(__doc__)
    root = os.path.dirname(os.path.dirname(HERE))
    out = kv.get("out", os.path.join(root, "build", "lines", "words"))
    vane = kv.get("vane", os.path.join(os.path.dirname(root), "Vane"))
    b = lambda name: kv.get(name, os.path.join(root, "build", "lines", name + ".jsonl"))
    torch.set_num_threads(max(1, min(4, os.cpu_count() or 1)))
    serve(Asker(kv["model"], kv["corpus"], out, vane, kv.get("patch"), b("chords"), b("arrangements"), b("tunings")), int(kv.get("port", 8767)))


if __name__ == "__main__":
    main(sys.argv[1:])
