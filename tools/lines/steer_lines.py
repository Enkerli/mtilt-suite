"""Steer the line model by ear: a page on your own computer where you hear lines over a drawn shape and rank them.

   python3 tools/lines/steer_lines.py model=build/lines/demo/lines-tuned.pt vane=<Vane folder>
           [corpus=build/lines/corpus.jsonl] [words=build/lines/words] [patch=controls.json] [qurve=item.json]
           [out=build/lines/steer] [port=8766]
   then open http://localhost:8766 (nothing leaves the machine; the page talks only to this script)

Each round the model writes four lines over the shape you picked. You hear each (WindCore, with the patch
in patch=), see it as a piano roll over the shape with its breath under it, and click them in order.

Your order teaches the model. Every pair in it (first over second, first over third, ...) is a preference,
and the model is nudged so the line you put higher becomes likelier than the one you put lower, measured
against the model as it was when the session started, so it can't wander far from what it knew (direct
preference optimization, DPO). A little of plain imitation of your first pick keeps it from forgetting how
to play. Before each update the page records whether the model, on its own, would have put your first pick
first: as rounds go on, that agreement is the visible sign that it is learning your ear.

Harmony and rhythm: with corpus=, lines are written over a progression from ProgGenie's engine (the chord
symbols show over the roll; "new chords" draws another), and with a pulse (a tempo) the model writes in beats:
sixteenths, triplets, dotted values, and knows where each note falls in the bar. Every line shows measures.py's
numbers (chord tones on strong beats, tensions, notes that resolve by step, syncopation, triplets, variety,
density), and two targets pick which four of twelve written lines you hear: more tensions or more chord
tones, straighter or more syncopated. "Riffs" makes every other line a riff (riffs.py): one or two bars the model writes, played again over the
chords with variations; ranking them teaches the model to riff too. With words= (the folder ask.py keeps words in), a word you've taught
for bass lines or melodies (funky, inspiring...), or two at once, can pick them instead: the four they score highest. Targets and words only choose what you
hear; your order is what it learns.

Ways to steer: the order; the shape (built-in shapes, or a DrawnQurve qurve with qurve=); the chords, the
tempo or free time; the tension and syncopation targets; how adventurous the lines are (temperature); their
length; "none of these" (new lines, a little more adventurous); back (undo the last update); keep (a line as
MIDI with breath on CC2, in out/kept/).

Every round goes to out/choices.jsonl, and the model as you've steered it to out/lines-steered.pt. Both are
private, like the takes the model learned from.
"""
import sys, os, json, copy, time, threading, math
import numpy as np, torch
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import linemodel as lm, groovewords as gw, riffs
import measures as ms
import describe as ds
from demo import SHAPES, qurve_shape


class Session:
    def __init__(self, model, out, vane, patch_path=None, qurve=None, corpus=None, words=None):
        self.out = out
        for d in ("audio", "kept"): os.makedirs(os.path.join(out, d), exist_ok=True)
        self.net, self.meta = lm.load(model); self.ref = copy.deepcopy(self.net).eval()
        for p in self.ref.parameters(): p.requires_grad_(False)
        self.shapes = dict(SHAPES)
        if qurve: self.shapes["qurve"] = qurve_shape(qurve)
        self.settings = dict(shape=next(iter(self.shapes)), temperature=0.85, seconds=8.0, pulse=True, bpm=100.0,
                             chords=True, tensions=None, syncopation=None, word=None, word2=None)
        self.words_dir = words
        # progressions to write over: the generator corpus's own (ProgGenie's engine), in beats
        self.progressions = []
        if corpus and os.path.exists(corpus):
            for row in open(corpus):
                if row.strip():
                    r = json.loads(row); self.progressions.append([(c["t"], c["root"], c["pcs"], c.get("sym", "")) for c in r["chords"]])
        self.prog_rng = np.random.default_rng(7); self.progression = None; self.new_progression()
        self.render = None
        try:
            sys.path.insert(0, os.path.join(vane, "WindCore", "tools")); import match, wc
            patch = match.default_patch()
            if patch_path: patch.update(json.load(open(patch_path)))
            self.render = lambda notes, breath: match.render(lm.events_for_windcore(notes, breath), patch)
            self.wc, self.rate = wc, match.RATE
        except Exception as e:
            print("no audio: WindCore not found under", vane, "(", e, ")")
        self.round = 0; self.undo = []; self.agree = []; self.kept = []; self.seed = 1
        self.log = open(os.path.join(out, "choices.jsonl"), "a"); self.lock = threading.Lock()
        self.new_round()

    def shape(self): return self.shapes[self.settings["shape"]]

    def new_progression(self):
        if self.progressions: self.progression = self.progressions[int(self.prog_rng.integers(len(self.progressions)))]

    def chords(self):
        """The progression in seconds at the current tempo (none in free time or with chords off)."""
        st = self.settings
        if not (st["chords"] and self.progression): return []
        spb = 60.0 / st["bpm"] if st["pulse"] else 0.6     # free time still needs a pace for the changes
        return [(b * spb, r, pcs, sym) for b, r, pcs, sym in self.progression if b * spb < st["seconds"]]

    def new_round(self, wider=1.0, write=12):
        """The model writes `write` lines; four are shown. With a target set (tensions, syncopation), the four
        nearest it; otherwise four spread across what was written. Either way your order is what it learns."""
        self.round += 1; st = self.settings; T = st["temperature"] * wider; sh = self.shape(); ch = self.chords()
        bpm = st["bpm"] if st["pulse"] else None
        pool = []
        for j in range(write):
            self.seed += 1; t = T * (0.85, 1.0, 1.0, 1.2)[j % 4]
            if st.get("riffs") and bpm and ch and j % 2:
                # every other line from the riff writer: a riff the model writes, played again over the chords
                notes, breath, _ = riffs.write_riff(self.net, ch, st["seconds"], bpm, np.random.default_rng(self.seed), base=int(round(sh(0))))
            else:
                notes, breath = lm.write(self.net, sh, st["seconds"], start_pitch=int(round(sh(0))), chords=ch, temperature=t,
                                         seed=self.seed, bpm=bpm)
            m = ms.measure(notes, ch, bpm)
            pool.append((notes, breath, t, m))
        targets = {k: st[k] for k in ("tensions", "syncopation") if st.get(k) is not None}
        aim = [w for w in (self.load_word(st.get("word")), self.load_word(st.get("word2"))) if w is not None and w.answers]
        if aim:
            # aim at words taught in ask.py: the four lines they score highest together (each word's score
            # standardized over this round's lines, summed)
            X = [gw.features(self.net, c[0], ch, bpm or 100.0) for c in pool]
            S = np.array([[w.score(x) for x in X] for w in aim]); S = (S - S.mean(1, keepdims=True)) / (S.std(1, keepdims=True) + 1e-6)
            order = np.argsort(-S.sum(0)); chosen = [pool[i] for i in order[:4]]
        elif targets:
            far = lambda m: sum(abs((m.get(k) or 0) - v) for k, v in targets.items())
            pool.sort(key=lambda c: far(c[3])); chosen = pool[:4]
        else:
            chosen = pool[::max(1, len(pool) // 4)][:4]
        self.cands = []
        for j, (notes, breath, t, m) in enumerate(chosen):
            e = lm.encode(lm.Line(notes, ch, breath, True, spb=60.0 / bpm if bpm else None), sh)
            name = "r%03d-%d" % (self.round, j); audio = None
            if self.render:
                x = self.render(notes, breath); self.wc.write_wav16(os.path.join(self.out, "audio", name + ".wav"), 0.5 * x / max(1e-6, np.abs(x).max()), self.rate)
                audio = "audio/%s.wav" % name
            off = float(np.mean([abs(p - sh(s + d / 2)) for s, d, p in notes]))
            self.cands.append(dict(id=name, notes=[[round(s, 3), round(d, 3), p] for s, d, p in notes],
                                   breath=[[round(t_, 3), round(v, 3)] for t_, v in breath], audio=audio,
                                   temperature=round(t, 2), off_shape=round(off, 1), measures=m, enc=e))
        n = st["seconds"]
        self.shape_curve = [[round(t, 2), round(float(sh(t)), 2)] for t in np.linspace(0, n, 81)]
        self.chord_marks = [[round(c[0], 3), c[3]] for c in ch]
        self.beats = [round(b * 60.0 / bpm, 3) for b in range(int(n * bpm / 60.0) + 1)] if bpm else []

    @torch.no_grad()
    def model_order(self):
        """The four lines in the order the model itself prefers (log-probability per note)."""
        self.net.eval(); lp = []
        for c in self.cands:
            if c["enc"] is None: lp.append(-1e9); continue
            v, _ = lm.line_logprob(self.net, c["enc"]); lp.append(float(v) / len(c["enc"]["int"]))
        return list(np.argsort(lp)[::-1])

    def rank(self, order, steps=30, beta=1.0, lr=3e-4):
        order = [int(i) for i in order]
        mine = [int(i) for i in self.model_order()]; agreed = bool(mine[0] == order[0])
        self.agree.append(int(agreed))
        self.undo.append(copy.deepcopy(self.net.state_dict()))
        pairs = [(order[i], order[j]) for i in range(len(order)) for j in range(i + 1, len(order))
                 if self.cands[order[i]]["enc"] is not None and self.cands[order[j]]["enc"] is not None]
        opt = torch.optim.Adam(self.net.parameters(), lr=lr); self.net.train()
        margins = []
        for step in range(steps):
            loss = 0.0; m_sum = 0.0
            for w, l in pairs:
                ew, el = self.cands[w]["enc"], self.cands[l]["enc"]
                pw, _ = lm.line_logprob(self.net, ew); pl, _ = lm.line_logprob(self.net, el)
                with torch.no_grad():
                    rw, _ = lm.line_logprob(self.ref, ew); rl, _ = lm.line_logprob(self.ref, el)
                m = beta * ((pw - rw) / len(ew["int"]) - (pl - rl) / len(el["int"]))
                loss = loss - torch.nn.functional.logsigmoid(m); m_sum += float(m)
            best = self.cands[order[0]]["enc"]
            pb, _ = lm.line_logprob(self.net, best)
            loss = loss / max(1, len(pairs)) - 0.05 * pb / len(best["int"])
            opt.zero_grad(); loss.backward(); torch.nn.utils.clip_grad_norm_(self.net.parameters(), 1.0); opt.step()
            if step in (0, steps - 1): margins.append(m_sum / max(1, len(pairs)))
        lm.save(self.net, os.path.join(self.out, "lines-steered.pt"), dict(self.meta, steered_rounds=len(self.agree)))
        self.record("rank", order=[self.cands[i]["id"] for i in order], model_order=[self.cands[i]["id"] for i in mine],
                    agreed=agreed, margin_before=round(margins[0], 3), margin_after=round(margins[-1], 3))
        self.last = dict(agreed=bool(agreed), margin_before=round(margins[0], 3), margin_after=round(margins[-1], 3))
        self.new_round()

    def none(self):
        self.record("none-of-these"); self.new_round(wider=1.25)

    def back(self):
        if self.undo:
            self.net.load_state_dict(self.undo.pop()); self.agree = self.agree[:-1]; self.record("back"); self.new_round()

    def words(self):
        """Words taught for bass lines and melodies on the Teach a word page (ask.py keeps them in words/lines/)."""
        d = os.path.join(self.words_dir or "", "lines")
        return sorted(f[:-5] for f in os.listdir(d) if f.endswith(".json")) if self.words_dir and os.path.isdir(d) else []

    def load_word(self, name):
        if not name or name not in self.words(): return None
        return ds.Word(name, os.path.join(self.words_dir, "lines", name + ".json"), features=gw.FEATURES, counted=gw.COUNTED)

    def keep(self, i):
        c = self.cands[int(i)]; name = "line-%02d" % (len(self.kept) + 1)
        notes = [tuple(n) for n in c["notes"]]; breath = [tuple(b) for b in c["breath"]]
        lm.to_midi(notes, breath, os.path.join(self.out, "kept", name + ".mid"))
        json.dump(dict(shape=self.settings["shape"], notes=c["notes"], breath=c["breath"]), open(os.path.join(self.out, "kept", name + ".json"), "w"))
        self.kept.append(dict(name=name, round=self.round)); self.record("keep", id=c["id"], name=name)

    def set(self, body):
        if body.get("new_chords"): self.new_progression()
        for k in ("pulse", "chords", "riffs"):
            if k in body: self.settings[k] = bool(body[k])
        if "bpm" in body: self.settings["bpm"] = float(np.clip(float(body["bpm"]), 40, 220))
        for k in ("tensions", "syncopation"):
            if k in body: self.settings[k] = None if body[k] is None else float(np.clip(float(body[k]), 0, 1))
        if "word" in body: self.settings["word"] = body["word"] if body["word"] in self.words() else None
        if "word2" in body: self.settings["word2"] = body["word2"] if body["word2"] in self.words() else None
        if body.get("shape") in self.shapes: self.settings["shape"] = body["shape"]
        if "temperature" in body: self.settings["temperature"] = float(np.clip(float(body["temperature"]), 0.3, 2.0))
        if "seconds" in body: self.settings["seconds"] = float(np.clip(float(body["seconds"]), 3, 20))
        self.record("settings"); self.new_round()

    def record(self, kind, **kv):
        row = dict(t=time.strftime("%Y-%m-%dT%H:%M:%S"), kind=kind, round=self.round, settings=dict(self.settings),
                   chords=self.chord_marks, offered=[dict(id=c["id"], notes=c["notes"], temperature=c["temperature"],
                   measures=c.get("measures")) for c in self.cands], **kv)
        self.log.write(json.dumps(row) + "\n"); self.log.flush()

    def state(self):
        a = self.agree
        return dict(round=self.round, settings=self.settings, shapes=list(self.shapes), shape=self.shape_curve,
                    chords=self.chord_marks, beats=self.beats, has_progressions=bool(self.progressions), words=self.words(),
                    cands=[{k: v for k, v in c.items() if k != "enc"} for c in self.cands], kept=self.kept,
                    agree=a, agree_recent=(round(sum(a[-5:]) / len(a[-5:]), 2) if a else None),
                    last=getattr(self, "last", None), can_back=bool(self.undo))


PAGE = r"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Steer the line model</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{font-family:-apple-system,system-ui,sans-serif;max-width:980px;margin:1.2rem auto;padding:0 1rem;color:#222}
h1{font-size:1.3rem;margin:.2rem 0}.muted{color:#666;font-size:.9rem}
.card{border:1px solid #ccc;border-radius:8px;padding:.6rem;margin:.5rem 0;display:grid;grid-template-columns:3rem 1fr 12rem;gap:.6rem;align-items:center;font-size:.85rem}
.rank{font-size:1.6rem;text-align:center;font-weight:600;cursor:pointer;border-radius:6px;padding:.3rem;background:#eee}
svg.roll{width:100%;height:120px;background:#fafafa;border-radius:4px} audio{width:100%}
button{font-size:.95rem;padding:.35rem .8rem;margin:.2rem .2rem .2rem 0}.row{display:flex;flex-wrap:wrap;gap:1rem;align-items:center}
.dots span{display:inline-block;width:10px;height:10px;border-radius:50%;margin:1px}
@media (prefers-color-scheme: dark){body{background:#181818;color:#e8e8e8}.card{border-color:#444}.rank{background:#333}.muted{color:#aaa}svg.roll{background:#222}}
</style></head><body>
<h1>Steer the line model</h1>
<p class="muted">Click the four lines in order, best first (click again to clear), then <b>Use my order</b>. Blue bars are notes, the orange line is the shape, the grey area is breath, thin lines are beats, and the chord symbols sit where each chord starts.</p>
<div class="row">
 <label>Shape <select id="shape"></select></label>
 <label>Adventurous <input id="temp" type="range" min="0.4" max="1.6" step="0.05"> <span id="tempv"></span></label>
 <label>Seconds <input id="secs" type="number" min="3" max="20" step="1" style="width:3.5rem"></label>
</div>
<div class="row">
 <label><input id="riffs" type="checkbox"> Riffs (half the lines built from a repeated bar; needs pulse and chords)</label>
 <label><input id="pulse" type="checkbox"> Pulse at <input id="bpm" type="number" min="40" max="220" step="2" style="width:4rem"> bpm</label>
 <label><input id="chords" type="checkbox"> Over chords</label><button id="newchords">New chords</button>
 <label><input id="ten_on" type="checkbox"> Tensions <input id="ten" type="range" min="0" max="0.6" step="0.05"> <span id="tenv"></span></label>
 <label><input id="syn_on" type="checkbox"> Syncopation <input id="syn" type="range" min="0" max="0.6" step="0.05"> <span id="synv"></span></label>
 <label>Aim at a word <select id="word"></select></label><label>and <select id="word2"></select></label>
</div>
<div id="cands"></div>
<div class="row"><button id="use">Use my order</button><button id="none">None of these</button><button id="back">Back</button><span class="muted" id="info"></span></div>
<p class="muted">Would the model have put your first pick first, on its own? One dot a round, green for yes: <span class="dots" id="dots"></span></p>
<div id="kept" class="muted"></div>
<script>
let S=null, order=[];
async function call(path, body){document.getElementById("info").textContent="working…";
 const r=await fetch(path,{method:body?"POST":"GET",headers:{"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});S=await r.json();order=[];draw();
 if(S.error)document.getElementById("info").textContent="Something went wrong: "+S.error;}
const NAMES={chord_tones:"chord tones on strong beats",tensions:"tensions",other:"other notes",resolves:"resolve by step",
 syncopation:"syncopation",triplets:"triplets",variety:"variety",density:"density",leap:"mean move (st)"};
function meas(m){return Object.keys(NAMES).filter(k=>m[k]!==undefined&&m[k]!==null).map(k=>`${NAMES[k]} ${m[k]}`).join("<br>");}
function roll(c){const n=S.settings.seconds, all=c.notes.map(x=>x[2]).concat(S.shape.map(x=>x[1]));
 const lo=Math.min(...all)-2, hi=Math.max(...all)+2, X=t=>t/n*1000, Y=p=>14+76*(hi-p)/(hi-lo);
 const beats=(S.beats||[]).map(b=>`<line x1="${X(b).toFixed(1)}" x2="${X(b).toFixed(1)}" y1="12" y2="92" stroke="#8883" stroke-width="1"/>`).join("");
 const chords=(S.chords||[]).map(ch=>`<line x1="${X(ch[0]).toFixed(1)}" x2="${X(ch[0]).toFixed(1)}" y1="0" y2="92" stroke="#2a9d5c88"/><text x="${(X(ch[0])+3).toFixed(1)}" y="10" font-size="10" fill="#2a9d5c">${ch[1]}</text>`).join("");
 const br=c.breath.map(b=>`${X(b[0]).toFixed(1)},${(120-28*b[1]).toFixed(1)}`).join(" ");
 const notes=c.notes.map(x=>`<rect x="${X(x[0]).toFixed(1)}" y="${(Y(x[2])-3).toFixed(1)}" width="${Math.max(2,X(x[1])).toFixed(1)}" height="6" rx="2" fill="#2a6fdb"/>`).join("");
 const sh=S.shape.map(s=>`${X(s[0]).toFixed(1)},${Y(s[1]).toFixed(1)}`).join(" ");
 return `<svg class="roll" viewBox="0 0 1000 120" preserveAspectRatio="none">${beats}${chords}<polygon points="0,120 ${br} 1000,120" fill="#8884"/><polyline points="${sh}" fill="none" stroke="#d9822b" stroke-width="2"/>${notes}</svg>`;}
function draw(){
 const sel=document.getElementById("shape"); sel.innerHTML=S.shapes.map(s=>`<option ${s===S.settings.shape?"selected":""}>${s}</option>`).join("");
 document.getElementById("temp").value=S.settings.temperature; document.getElementById("tempv").textContent=S.settings.temperature;
 document.getElementById("secs").value=S.settings.seconds;
 const st=S.settings; document.getElementById("word").innerHTML=`<option value="">(none)</option>`+(S.words||[]).map(w=>`<option ${w===st.word?"selected":""}>${w}</option>`).join("");
 document.getElementById("word2").innerHTML=`<option value="">(none)</option>`+(S.words||[]).map(w=>`<option ${w===st.word2?"selected":""}>${w}</option>`).join("");
 document.getElementById("pulse").checked=st.pulse; document.getElementById("riffs").checked=!!st.riffs; document.getElementById("bpm").value=st.bpm;
 document.getElementById("chords").checked=st.chords; document.getElementById("chords").disabled=!S.has_progressions; document.getElementById("newchords").disabled=!S.has_progressions;
 for(const [k,id] of [["tensions","ten"],["syncopation","syn"]]){document.getElementById(id+"_on").checked=st[k]!==null;
  document.getElementById(id).value=st[k]===null?0.2:st[k]; document.getElementById(id+"v").textContent=st[k]===null?"off":st[k];}
 document.getElementById("cands").innerHTML=S.cands.map((c,i)=>`<div class="card"><div class="rank" data-i="${i}">${order.includes(i)?order.indexOf(i)+1:"·"}</div>
  <div>${roll(c)}${c.audio?`<audio controls src="${c.audio}?${S.round}"></audio>`:""}</div>
  <div class="muted">${c.notes.length} notes, ${c.off_shape} st off the shape<br>${meas(c.measures||{})}<br><button data-keep="${i}">Keep</button></div></div>`).join("");
 document.querySelectorAll(".rank").forEach(e=>e.onclick=()=>{const i=+e.dataset.i;order=order.includes(i)?order.filter(x=>x!==i):[...order,i];draw();});
 document.querySelectorAll("[data-keep]").forEach(e=>e.onclick=()=>call("/keep",{i:+e.dataset.keep}));
 document.getElementById("dots").innerHTML=S.agree.map(a=>`<span style="background:${a?"#2a9d5c":"#bbb"}"></span>`).join("");
 document.getElementById("info").textContent=`round ${S.round}`+(S.agree_recent!==null?`, last five rounds: ${Math.round(S.agree_recent*100)}% agreement`:"");
 document.getElementById("back").disabled=!S.can_back;
 document.getElementById("kept").textContent=S.kept.length?"Kept: "+S.kept.map(k=>k.name).join(", ")+" — MIDI with breath, in the kept folder":"";
}
document.getElementById("use").onclick=()=>{if(order.length<2){alert("Click at least two lines, best first.");return;}
 const rest=[0,1,2,3].filter(i=>!order.includes(i)); call("/rank",{order:[...order,...rest]});};
document.getElementById("none").onclick=()=>call("/none",{});
document.getElementById("back").onclick=()=>call("/back",{});
document.getElementById("shape").onchange=e=>call("/set",{shape:e.target.value});
document.getElementById("temp").onchange=e=>call("/set",{temperature:+e.target.value});
document.getElementById("secs").onchange=e=>call("/set",{seconds:+e.target.value});
document.getElementById("pulse").onchange=e=>call("/set",{pulse:e.target.checked});
document.getElementById("riffs").onchange=e=>call("/set",{riffs:e.target.checked});
document.getElementById("bpm").onchange=e=>call("/set",{bpm:+e.target.value});
document.getElementById("chords").onchange=e=>call("/set",{chords:e.target.checked});
document.getElementById("newchords").onclick=()=>call("/set",{new_chords:true});
document.getElementById("word").onchange=e=>call("/set",{word:e.target.value||null});
document.getElementById("word2").onchange=e=>call("/set",{word2:e.target.value||null});
for(const [k,id] of [["tensions","ten"],["syncopation","syn"]]){
 const send=()=>call("/set",{[k]:document.getElementById(id+"_on").checked?+document.getElementById(id).value:null});
 document.getElementById(id+"_on").onchange=send; document.getElementById(id).onchange=send;}
call("/state");
</script></body></html>"""


def serve(session, port):
    class H(BaseHTTPRequestHandler):
        def log_message(self, *a): pass
        def send(self, body, ctype="application/json", code=200):
            b = body if isinstance(body, bytes) else body.encode()
            self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(b)))
            self.send_header("Cache-Control", "no-store"); self.end_headers(); self.wfile.write(b)
        def do_GET(self):
            path = self.path.split("?")[0]
            if path == "/": return self.send(PAGE, "text/html; charset=utf-8")
            if path == "/state":
                with session.lock: return self.send(json.dumps(session.state()))
            if path.startswith("/audio/") and ".." not in path:
                f = os.path.join(session.out, path.lstrip("/"))
                if os.path.isfile(f): return self.send(open(f, "rb").read(), "audio/wav")
            self.send("not found", "text/plain", 404)
        def do_POST(self):
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            with session.lock:
                try:
                    if self.path == "/rank": session.rank(body["order"])
                    elif self.path == "/none": session.none()
                    elif self.path == "/back": session.back()
                    elif self.path == "/keep": session.keep(body["i"])
                    elif self.path == "/set": session.set(body)
                except Exception as e:                      # say so on the page, keep the session going
                    import traceback; traceback.print_exc()
                    return self.send(json.dumps(dict(session.state(), error=str(e))))
                return self.send(json.dumps(session.state()))
    srv = ThreadingHTTPServer(("127.0.0.1", port), H)          # this computer only
    print("open http://localhost:%d   (Ctrl-C to stop; choices go to %s)" % (port, os.path.join(session.out, "choices.jsonl")))
    srv.serve_forever()


def main(argv):
    kv = dict(a.split("=", 1) for a in argv if "=" in a)
    if "model" not in kv: sys.exit(__doc__)
    root = os.path.dirname(os.path.dirname(HERE))
    out = kv.get("out", os.path.join(root, "build", "lines", "steer"))
    vane = kv.get("vane", os.path.join(os.path.dirname(root), "Vane"))
    torch.set_num_threads(max(1, min(4, os.cpu_count() or 1)))
    print("writing the first round…")
    serve(Session(kv["model"], out, vane, kv.get("patch"), kv.get("qurve"), kv.get("corpus"), kv.get("words")), int(kv.get("port", 8766)))


if __name__ == "__main__":
    main(sys.argv[1:])
