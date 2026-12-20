"""Teach the model a word by answering small questions about lines: "Which is funkier?"

   python3 tools/lines/ask.py model=build/lines/demo/lines-tuned.pt corpus=build/lines/corpus.jsonl
          vane=<Vane folder> [patch=controls.json] [chords=build/lines/chords.jsonl]
          [arrangements=build/lines/arrangements.jsonl] [tunings=build/lines/tunings.jsonl] [out=build/lines/words] [port=8767]
   then open http://localhost:8767 (this computer only)

Type any word (funky, spicy, surprising, inspiring...) and pick what it describes: bass lines, melodies, or
chords. For lines, the line model writes a pool over ProgGenie progressions at a tempo; for chords, it takes
four-chord progressions from chords.mjs (ProgGenie's chords, some with Consort's colours) and plays each plain,
as written, or with tensions added, voiced and sounded by chordwords.py. The page asks about them:

  Which is more <word>?            two lines; A, B, about the same, or can't say
  Which is the most <word>?        four lines; pick one
  Is this <word>?                  one line; yes or no

Each answer refits what the word means (describe.py): the page shows the features that weigh most and which
way ("more syncopation, more octave jumps, fewer triplets"), how often the word, fitted without an answer,
would have agreed with it, and how many answers it rests on. "Show me" writes new lines and plays the ones
the word scores highest, so you can tell it whether it got it right; those answers count too.

For phrases, the line model writes melodies at a wide range of temperatures, and each is also measured by how
much it surprises the model itself, note by note (phrasewords.py).

For tuning, it plays chords.mjs's progressions as written in one of twelve tunings (equal temperament, the
suite's adaptive just intonation in three settings via tunings.mjs, fixed just, Pythagorean, meantone, 19, 22 and
31 equal steps, stretched octaves, a chorus) and measures how the tuning sits (tunewords.py).

For arrangements, it takes four-bar arrangements by Consort's arranger (arrangements.mjs: a choir or a sax section,
each melody arranged four ways) and measures how the parts move together (arrwords.py).

"Make a progression more <word>" (chords) plays a progression as written beside the variation the word scores
highest; "Make a phrase more <word>" writes twelve phrases over the same chords and shape and plays the one the
word scores highest beside a plain one; "Make the tuning more <word>" plays the same chords in equal temperament beside the tuning the word scores
highest; "Make an arrangement more <word>" plays the arranger's own version of a melody beside the one of its four
versions that the word scores highest.

Every word is a file, out/<word>.json (chord, arrangement, tuning and phrase words in out/chords/, out/arrangements/, out/tuning/, out/phrases/): the answers, the lines' features, the weights. Every answer also goes
to out/choices.jsonl. Both stay on this computer. The lines chooser (steer_lines.py words=out) can then aim
at a word you've taught.
"""
import sys, os, json, time, threading, re
import numpy as np, torch
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import linemodel as lm, describe as ds, chordwords as cw, arrwords as aw, tunewords as tw, phrasewords as pw

REGISTERS = dict(bass=(36, 6), melody=(62, 8), phrases=(62, 8), chords=None, arrangements=None, tuning=None)      # centre MIDI note, how far the shape wanders


class Asker:
    def __init__(self, model, corpus, out, vane, patch_path=None, chords=None, arrangements=None, tunings=None):
        self.chord_pool = cw.load(chords) if chords and os.path.exists(chords) else []
        self.arr_pool = aw.load(arrangements) if arrangements and os.path.exists(arrangements) else []
        self.readings = tw.load(tunings) if tunings and os.path.exists(tunings) else []
        if self.readings and len(self.readings) != len(self.chord_pool): self.readings = []      # made from another chords.jsonl
        self.out = out; os.makedirs(os.path.join(out, "audio"), exist_ok=True)
        self.net, _ = lm.load(model)
        self.progs = [[(c["t"], c["root"], c["pcs"], c.get("sym", "")) for c in json.loads(r)["chords"]] for r in open(corpus) if r.strip()]
        self.render = None
        try:
            sys.path.insert(0, os.path.join(vane, "WindCore", "tools")); import match, wc
            patch = match.default_patch()
            if patch_path: patch.update(json.load(open(patch_path)))
            self.render = lambda notes, breath: match.render(lm.events_for_windcore(notes, breath), patch)
            self.wc, self.rate = wc, match.RATE
        except Exception as e:
            print("no audio: WindCore not found under", vane, "(", e, ")")
        self.rng = np.random.default_rng(int(time.time()))
        self.lines = {}; self.n = 0; self.bpm = 100.0; self.seconds = 9.6; self.register = "bass"
        self.word = None; self.question = None; self.history = []
        self.log = open(os.path.join(out, "choices.jsonl"), "a"); self.lock = threading.Lock()

    # lines
    def write_chords(self, prog=None, level=None, amount=None):
        prog = prog or self.chord_pool[int(self.rng.integers(len(self.chord_pool)))]
        level = int(self.rng.choice(3, p=[0.25, 0.35, 0.4])) if level is None else level
        return self.keep_item(cw.item_from(prog, level, self.rng, amount), prog)

    def write_arr(self, row=None):
        row = row or self.arr_pool[int(self.rng.integers(len(self.arr_pool)))]
        return self.keep_item(aw.item(row), row, x=aw.features(row), prefix="A")

    def write_tuned(self, j=None, tuning=None, chorus=None):
        j = int(self.rng.integers(len(self.chord_pool))) if j is None else j
        tuning = tuning or tw.TUNINGS[int(self.rng.integers(len(tw.TUNINGS)))]
        chorus = (tuning == "chorus" or self.rng.random() < 0.15) if chorus is None else chorus
        it = tw.item(self.chord_pool[j], self.readings[j], tuning, self.rng, chorus=chorus)
        line = self.keep_item(it, dict(index=j, tuning=it["name"]), x=tw.features(it), prefix="T"); line["tuning"] = it["name"]
        return line

    def keep_item(self, it, prog=None, x=None, prefix="C"):
        self.n += 1; key = "%s%04d" % (prefix, self.n)
        cw.write_wav(os.path.join(self.out, "audio", key + ".wav"), cw.render(it))
        line = dict(id=key, notes=it["notes"], breath=[], chords=it["labels"], audio="audio/%s.wav" % key, seconds=it.get("seconds", cw.SECONDS),
                    x=cw.features(it) if x is None else x, prog=prog)
        self.lines[key] = line
        if self.word: self.word.add_item(key, line["x"])
        return line

    def write_item(self):
        if self.register == "tuning": return self.write_tuned()
        return self.write_chords() if self.register == "chords" else self.write_arr() if self.register == "arrangements" else self.write_line()

    def write_line(self, temperature=None, prog=None, shape=None):
        """A line over a progression and a shape (both drawn at random unless given). For phrases, temperatures
        range wider, and the line is measured by how much it surprises the model too."""
        phr = self.register == "phrases"
        prog = prog or self.progs[int(self.rng.integers(len(self.progs)))]; spb = 60.0 / self.bpm
        ch = [(b * spb, r, pcs, sym) for b, r, pcs, sym in prog if b * spb < self.seconds]
        c, wob = REGISTERS[self.register]
        base, w, ph = shape or (c + int(self.rng.integers(-3, 4)), float(self.rng.uniform(0, wob)), float(self.rng.uniform(0, 6)))
        shape = lambda t: base + w * np.sin(1.3 * t + ph)
        t = temperature or (float(self.rng.uniform(0.5, 1.9)) if phr else float(self.rng.uniform(0.7, 1.4))); self.n += 1
        notes, breath = lm.write(self.net, shape, self.seconds, start_pitch=base, chords=ch, take_style=True, temperature=t,
                                 seed=int(self.rng.integers(1 << 30)), bpm=self.bpm)
        key = ("P%04d" if phr else "L%04d") % self.n; audio = None
        if self.render:
            x = self.render(notes, breath); self.wc.write_wav16(os.path.join(self.out, "audio", key + ".wav"), 0.5 * x / max(1e-6, np.abs(x).max()), self.rate)
            audio = "audio/%s.wav" % key
        line = dict(id=key, notes=[[round(s, 3), round(d, 3), p] for s, d, p in notes], breath=[[round(a, 3), round(b, 3)] for a, b in breath],
                    chords=[[round(c_[0], 3), c_[3]] for c_ in ch], audio=audio,
                    x=pw.features(self.net, notes, ch, self.bpm) if phr else ds.line_features(notes, ch, self.bpm))
        self.lines[key] = line
        if self.word: self.word.add_item(key, line["x"])
        return line

    def fill(self, n=24):
        while sum(1 for k in self.lines if k in (self.word.items if self.word else {})) < n: self.write_item()

    # words
    def set_word(self, word, register):
        word = re.sub(r"[^a-z0-9 -]", "", word.lower()).strip()[:40]
        if not word: return
        self.register = register if register in REGISTERS else self.register
        if self.register == "chords" and not self.chord_pool: raise ValueError("no chord progressions: start ask.py with chords=build/lines/chords.jsonl")
        if self.register == "arrangements" and not self.arr_pool: raise ValueError("no arrangements: start ask.py with arrangements=build/lines/arrangements.jsonl")
        if self.register == "tuning" and not self.readings: raise ValueError("no tunings: start ask.py with chords= and tunings= made from the same chords.jsonl")
        dom = {"chords": (cw, "C"), "arrangements": (aw, "A"), "tuning": (tw, "T"), "phrases": (pw, "P")}.get(self.register)
        if dom:
            os.makedirs(os.path.join(self.out, self.register), exist_ok=True)
            self.word = ds.Word(word, os.path.join(self.out, self.register, word.replace(" ", "-") + ".json"), features=dom[0].FEATURES, counted=dom[0].COUNTED)
        else:
            self.word = ds.Word(word, os.path.join(self.out, word.replace(" ", "-") + ".json"))
        prefix = dom[1] if dom else "L"
        self.lines = {k: l for k, l in self.lines.items() if k.startswith(prefix)}
        for k, l in self.lines.items(): self.word.add_item(k, l["x"])
        self.history = []
        self.fill(); self.ask("pair")

    def ask(self, kind):
        keys = [k for k in self.word.items if k in self.lines]
        if kind == "pair":
            pick = self.word.next_pair(keys, self.rng) if self.word.answers else tuple(self.rng.choice(keys, 2, replace=False))
            self.question = dict(kind="pair", ids=list(pick))
        elif kind == "best":
            self.question = dict(kind="best", ids=[str(k) for k in self.rng.choice(keys, 4, replace=False)])
        elif kind == "yes":
            self.question = dict(kind="yes", ids=[str(self.rng.choice(keys))])
        elif kind == "show":
            fresh = [self.write_item()["id"] for _ in range(12)]
            ranked = sorted(fresh, key=lambda k: -self.word.score(self.lines[k]["x"]))
            self.question = dict(kind="show", ids=ranked[:3] + ranked[-1:])
        elif kind == "spice" and self.register == "chords":
            prog = self.chord_pool[int(self.rng.integers(len(self.chord_pool)))]
            written = self.keep_item(cw.item_from(prog, 1, self.rng), prog)
            best = cw.spice_up(prog, self.word, self.rng)[0]; pick = self.keep_item(best, prog)
            self.question = dict(kind="spice", ids=[pick["id"], written["id"]])
        elif kind == "spice" and self.register == "phrases":
            prog = self.progs[int(self.rng.integers(len(self.progs)))]
            shape = (62 + int(self.rng.integers(-3, 4)), float(self.rng.uniform(0, 8)), float(self.rng.uniform(0, 6)))
            plain = self.write_line(0.7, prog, shape)
            cands = [self.write_line(float(t), prog, shape) for t in np.linspace(0.6, 1.9, 12)]
            best = max(cands, key=lambda l: self.word.score(l["x"]))
            self.question = dict(kind="spice", ids=[best["id"], plain["id"]])
        elif kind == "spice" and self.register == "tuning":
            j = int(self.rng.integers(len(self.chord_pool)))
            cands = [(t, c) for t in tw.TUNINGS if t not in ("equal", "chorus") for c in (False, True)] + [("chorus", True)]
            best = max(cands, key=lambda tc: self.word.score(tw.features(tw.item(self.chord_pool[j], self.readings[j], tc[0], np.random.default_rng(j), chorus=tc[1]))))
            self.question = dict(kind="spice", ids=[self.write_tuned(j, best[0], best[1])["id"], self.write_tuned(j, "equal", False)["id"]])
        elif kind == "spice" and self.register == "arrangements":
            mel = self.arr_pool[int(self.rng.integers(len(self.arr_pool)))]["melody"]; vs = aw.versions(self.arr_pool, mel)
            own = next((r for r in vs if r["lean"] == 0), vs[0])
            best = max((r for r in vs if r is not own), key=lambda r: self.word.score(aw.features(r)))
            self.question = dict(kind="spice", ids=[self.write_arr(best)["id"], self.write_arr(own)["id"]])

    def answer(self, body):
        q = self.question; w = self.word; a = body.get("answer")
        if q["kind"] in ("pair", "spice"):
            if a in (0, 1): w.more(q["ids"][a], q["ids"][1 - a])
            elif a == "same": w.same(*q["ids"])
        elif q["kind"] == "best" and a in range(len(q["ids"])):
            w.best(q["ids"][a], [k for i, k in enumerate(q["ids"]) if i != a])
        elif q["kind"] in ("yes", "show") and isinstance(a, dict):
            for k, v in a.items():
                if k in q["ids"] and v in (True, False): w.yes(k, v)
        self.log.write(json.dumps(dict(t=time.strftime("%Y-%m-%dT%H:%M:%S"), kind="describe", word=w.word, question=q["kind"],
                                       offered=q["ids"], answer=a, register=self.register,
                                       tunings=[self.lines[i].get("tuning") for i in q["ids"]] if self.register == "tuning" else None)) + "\n"); self.log.flush()
        self.history.append(w.agreement())
        self.ask(body.get("next", q["kind"] if q["kind"] not in ("show", "spice") else "pair"))

    def state(self):
        w = self.word
        lines = [{k: v for k, v in self.lines[i].items() if k not in ("x", "prog")} | (dict(score=round(w.score(self.lines[i]["x"]), 2)) if w and w.answers else {})
                 for i in (self.question["ids"] if self.question else [])]
        wdir = os.path.join(self.out, self.register) if self.register in ("chords", "arrangements", "tuning", "phrases") else self.out
        words = sorted(f[:-5] for f in os.listdir(wdir) if f.endswith(".json")) if os.path.isdir(wdir) else []
        return dict(word=w.word if w else None, register=self.register, question=self.question, lines=lines, words=words,
                    answers=len(w.answers) if w else 0, meaning=w.meaning(6) if w else [],
                    agreement=(None if not self.history or self.history[-1] is None else round(self.history[-1], 2)),
                    history=[h for h in self.history if h is not None][-60:], seconds=self.seconds, chords_ok=bool(self.chord_pool))


PAGE = r"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Teach a word</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{font-family:-apple-system,system-ui,sans-serif;max-width:900px;margin:1.2rem auto;padding:0 1rem;color:#222}
h1{font-size:1.3rem;margin:.2rem 0}.muted{color:#666;font-size:.9rem}.q{font-size:1.25rem;margin:1rem 0 .4rem}
.card{border:1px solid #ccc;border-radius:8px;padding:.6rem;margin:.5rem 0}.card b{font-size:1.1rem}
svg.roll{width:100%;height:110px;background:#fafafa;border-radius:4px} audio{width:100%}
button{font-size:1rem;padding:.4rem .9rem;margin:.2rem .3rem .2rem 0}.row{display:flex;flex-wrap:wrap;gap:.8rem;align-items:center}
.meaning li{margin:.15rem 0}.pos{color:#2a9d5c}.neg{color:#d9534f}
@media (prefers-color-scheme: dark){body{background:#181818;color:#e8e8e8}.card{border-color:#444}.muted{color:#aaa}svg.roll{background:#222}}
</style></head><body>
<h1>Teach a word</h1>
<div class="row"><label>Word <input id="word" list="words" placeholder="funky" style="width:10rem"><datalist id="words"></datalist></label>
 <label>Describes <select id="reg"><option value="bass">bass lines</option><option value="melody">melodies</option><option value="phrases">phrases (with the model's surprise)</option><option value="chords">chords</option><option value="arrangements">arrangements</option><option value="tuning">tuning</option></select></label><button id="go">Start</button>
 <span class="muted" id="info"></span></div>
<div id="ask"></div>
<div class="row" id="more" style="display:none"><span class="muted">Ask me:</span>
 <button data-next="pair">which of two</button><button data-next="best">the most, of four</button><button data-next="yes">is this one</button><button data-next="show">Show me the most</button><button data-next="spice" id="spicebtn">Spice up a progression</button></div>
<div id="meaning"></div>
<script>
let S=null;
async function call(path, body){document.getElementById("info").textContent="writing lines…";
 const r=await fetch(path,{method:body?"POST":"GET",headers:{"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});S=await r.json();draw();}
function roll(l){const n=l.seconds||S.seconds, ps=l.notes.map(x=>x[2]), lo=Math.min(...ps)-2, hi=Math.max(...ps)+2, X=t=>t/n*1000, Y=p=>14+80*(hi-p)/(hi-lo);
 const ch=(l.chords||[]).map(c=>`<line x1="${X(c[0])}" x2="${X(c[0])}" y1="0" y2="100" stroke="#2a9d5c66"/><text x="${X(c[0])+3}" y="10" font-size="10" fill="#2a9d5c">${c[1]}</text>`).join("");
 return `<svg class="roll" viewBox="0 0 1000 110" preserveAspectRatio="none">${ch}${l.notes.map(x=>`<rect x="${X(x[0])}" y="${Y(x[2])-3}" width="${Math.max(2,X(x[1]))}" height="6" rx="2" fill="#2a6fdb"/>`).join("")}</svg>`;}
function card(l,label,extra){return `<div class="card"><b>${label}</b> ${l.score!==undefined?`<span class="muted">(${S.word} so far: ${l.score})</span>`:""}${roll(l)}${l.audio?`<audio controls src="${l.audio}"></audio>`:""}${extra||""}</div>`;}
function draw(){
 document.getElementById("words").innerHTML=S.words.map(w=>`<option>${w}</option>`).join("");
 document.getElementById("info").textContent=S.word?`${S.answers} answers`+(S.agreement!==null?`, agrees with ${Math.round(S.agreement*100)}% of them when each is left out`:""):"";
 document.getElementById("more").style.display=S.word?"flex":"none";
 document.getElementById("spicebtn").style.display=["chords","arrangements","tuning","phrases"].includes(S.register)?"inline-block":"none";
 if(S.word)document.getElementById("spicebtn").textContent=`Make ${S.register==="chords"?"a progression":S.register==="tuning"?"the tuning":S.register==="phrases"?"a phrase":"an arrangement"} more ${S.word}`;
 if(S.error)document.getElementById("info").textContent=S.error;
 const q=S.question, w=S.word, A=document.getElementById("ask"); if(!q){A.innerHTML="";return;}
 if(q.kind==="pair"){A.innerHTML=`<div class="q">Which is more ${w}?</div>`+card(S.lines[0],"A")+card(S.lines[1],"B")+
  `<button data-a="0">A</button><button data-a="1">B</button><button data-a="same">About the same</button><button data-a="skip">Can't say</button>`;}
 else if(q.kind==="spice"){const ch=S.register==="chords", tu=S.register==="tuning", ph=S.register==="phrases", other=ch?"As written":tu?"Equal temperament":ph?"A plain one":"The arranger's own";
  A.innerHTML=`<div class="q">${ch?"The same chords, as written":tu?"The same chords in equal temperament":ph?"Over the same chords and shape, a plain phrase":"The same melody, as the arranger set it"} ${ph?`and the one of twelve it finds most ${w}`:`and as it would make ${ch?"them":"it"} more ${w}`}. Which is more ${w}?</div>`+
  card(S.lines[0],tu?`Its tuning (${S.lines[0].tuning})`:"Its version")+card(S.lines[1],other)+`<button data-a="0">Its version</button><button data-a="1">${other}</button><button data-a="skip">Can't say</button>`;}
 else if(q.kind==="best"){A.innerHTML=`<div class="q">Which is the most ${w}?</div>`+S.lines.map((l,i)=>card(l,"ABCD"[i],`<button data-a="${i}">This one</button>`)).join("");}
 else{const lab=q.kind==="show"?["Its pick","Second","Third","Its least"]:["This one"];
  A.innerHTML=`<div class="q">${q.kind==="show"?`The lines it finds most ${w}, and the least. Is each one ${w}?`:`Is this ${w}?`}</div>`+
  S.lines.map((l,i)=>card(l,lab[i],`<label><input type="radio" name="y${i}" value="yes"> yes</label> <label><input type="radio" name="y${i}" value="no"> no</label>`)).join("")+`<button id="send">Send</button>`;
  document.getElementById("send").onclick=()=>{const a={};S.lines.forEach((l,i)=>{const v=document.querySelector(`input[name=y${i}]:checked`);if(v)a[l.id]=v.value==="yes";});call("/answer",{answer:a});};}
 A.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const v=b.dataset.a;call("/answer",{answer:(v==="same"||v==="skip")?v:+v});});
 document.getElementById("meaning").innerHTML=S.meaning.length?`<p class="q">What ${w} means so far</p><ul class="meaning">`+
  S.meaning.map(m=>`<li class="${m.weight>0?"pos":"neg"}">${m.says} (${m.weight})</li>`).join("")+"</ul>":"";
}
document.getElementById("go").onclick=()=>call("/word",{word:document.getElementById("word").value,register:document.getElementById("reg").value});
document.querySelectorAll("[data-next]").forEach(b=>b.onclick=()=>call("/ask",{kind:b.dataset.next}));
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
                    if self.path == "/word": a.set_word(body.get("word", ""), body.get("register", "bass"))
                    elif self.path == "/ask" and a.word: a.ask(body.get("kind", "pair"))
                    elif self.path == "/answer" and a.word and a.question: a.answer(body)
                except Exception as e:
                    import traceback; traceback.print_exc(); return self.send(json.dumps(dict(a.state(), error=str(e))))
                return self.send(json.dumps(a.state()))
    srv = ThreadingHTTPServer(("127.0.0.1", port), H)
    print("open http://localhost:%d   (Ctrl-C to stop; words are kept in %s)" % (port, a.out)); srv.serve_forever()


def main(argv):
    kv = dict(x.split("=", 1) for x in argv if "=" in x)
    if "model" not in kv or "corpus" not in kv: sys.exit(__doc__)
    root = os.path.dirname(os.path.dirname(HERE))
    out = kv.get("out", os.path.join(root, "build", "lines", "words"))
    vane = kv.get("vane", os.path.join(os.path.dirname(root), "Vane"))
    torch.set_num_threads(max(1, min(4, os.cpu_count() or 1)))
    chords = kv.get("chords", os.path.join(root, "build", "lines", "chords.jsonl"))
    arrs = kv.get("arrangements", os.path.join(root, "build", "lines", "arrangements.jsonl"))
    tunings = kv.get("tunings", os.path.join(root, "build", "lines", "tunings.jsonl"))
    serve(Asker(kv["model"], kv["corpus"], out, vane, kv.get("patch"), chords, arrs, tunings), int(kv.get("port", 8767)))


if __name__ == "__main__":
    main(sys.argv[1:])
