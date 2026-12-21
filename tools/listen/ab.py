"""Blind comparisons: a page on your own computer that plays two clips as X and Y and asks which you prefer.

   python3 tools/listen/ab.py session=build/listen/<session> [port=8769]
   then open http://localhost:8769 (this computer only)

A session comes from make_session.py. For each pair the page plays X and Y (which version is which is drawn when
the session is made, and never shown), and asks which you prefer: X, Y, or about the same. A notes box takes what
you hear in your own words; it can stay empty. Some pairs come back later with the sides swapped; you aren't told
which. You can stop and come back: answers are kept as you go.

At the end (or whenever you ask for results), the page says, per pair of versions, how often each was preferred
and on how many pairs, how often your repeated answers agreed with the first time, and your notes sorted by the
version you were hearing. Only then are the versions named.

Answers go to <session>/answers.jsonl, one line per answer (the pair, the sides, your choice, your notes, how many
times each clip was played, the time). Nothing leaves the machine.
"""
import sys, os, json, time, threading
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler


class Session:
    def __init__(self, folder):
        self.folder = folder; self.s = json.load(open(os.path.join(folder, "session.json")))
        self.version = {c["clip"]: c["version"] for c in self.s["clips"]}
        self.path = os.path.join(folder, "answers.jsonl"); self.lock = threading.Lock()

    def answers(self):
        """The latest answer for each pair (an answer can be changed by going back)."""
        out = {}
        if os.path.exists(self.path):
            for row in open(self.path):
                if row.strip():
                    a = json.loads(row); out[a["trial"]] = a
        return out

    def answer(self, body):
        t = next(t for t in self.s["trials"] if t["id"] == body["trial"])
        if body.get("choice") not in ("x", "y", "same"): raise ValueError("choose X, Y or about the same")
        row = dict(trial=t["id"], left=t["left"], right=t["right"], choice=body["choice"], notes=(body.get("notes") or "")[:2000],
                   plays=body.get("plays", {}), repeat_of=t.get("repeat_of"), t=time.strftime("%Y-%m-%dT%H:%M:%S"))
        with open(self.path, "a") as f: f.write(json.dumps(row) + "\n")

    def results(self):
        A = self.answers(); trials = {t["id"]: t for t in self.s["trials"]}
        tally = {}
        for tid, a in A.items():
            vl, vr = self.version[a["left"]], self.version[a["right"]]
            key = tuple(sorted((vl, vr))); d = tally.setdefault(key, {key[0]: 0, key[1]: 0, "same": 0, "pairs": 0})
            d["pairs"] += 1
            if a["choice"] == "same": d["same"] += 1
            else: d[vl if a["choice"] == "x" else vr] += 1
        prefs = [dict(versions=list(k), wins={v: d[v] for v in k}, same=d["same"], pairs=d["pairs"]) for k, d in tally.items()]
        steady = [];
        for tid, a in A.items():
            first = A.get(a.get("repeat_of") or "")
            if not first: continue
            pick = lambda r: "same" if r["choice"] == "same" else self.version[r["left"] if r["choice"] == "x" else r["right"]]
            steady.append(pick(a) == pick(first))
        notes = {}
        for tid, a in A.items():
            if a["notes"].strip():
                notes.setdefault("%s vs %s" % tuple(sorted((self.version[a["left"]], self.version[a["right"]]))), []).append(
                    dict(x=self.version[a["left"]], y=self.version[a["right"]], choice=a["choice"], notes=a["notes"]))
        return dict(versions=self.s["versions"], prefs=prefs, steady=dict(agreed=sum(steady), of=len(steady)), notes=notes,
                    answered=len(A), total=len(trials))

    def state(self):
        A = self.answers()
        return dict(name=self.s["name"], trials=[dict(id=t["id"], x="clips/" + t["left"], y="clips/" + t["right"]) for t in self.s["trials"]],
                    answered={k: dict(choice=v["choice"], notes=v["notes"]) for k, v in A.items()})


PAGE = r"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Blind comparisons</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body{font-family:-apple-system,system-ui,sans-serif;max-width:760px;margin:1.2rem auto;padding:0 1rem;color:#222}
h1{font-size:1.3rem;margin:.2rem 0}.muted{color:#666;font-size:.9rem}.q{font-size:1.2rem;margin:1rem 0 .4rem}
.clip{border:1px solid #ccc;border-radius:8px;padding:.6rem;margin:.5rem 0}.clip b{font-size:1.3rem;margin-right:.6rem}
audio{width:100%} button{font-size:1rem;padding:.45rem 1rem;margin:.2rem .3rem .2rem 0} button.on{outline:3px solid #2a6fdb}
textarea{width:100%;min-height:4.5rem;font:inherit} .bar{height:8px;background:#eee;border-radius:4px;margin:.4rem 0}
.bar i{display:block;height:8px;background:#2a6fdb;border-radius:4px} table{border-collapse:collapse} td{padding:.25rem .6rem;border-top:1px solid #ddd}
@media (prefers-color-scheme: dark){body{background:#181818;color:#e8e8e8}.clip{border-color:#444}.muted{color:#aaa}.bar{background:#333}td{border-color:#444}textarea{background:#222;color:#eee}}
</style></head><body>
<h1>Blind comparisons</h1>
<p class="muted">Listen to both as often as you like, then say which you prefer. Which version is which stays hidden until the results. A note in your own words helps most.</p>
<div class="bar"><i id="prog"></i></div><div class="muted" id="where"></div>
<div id="trial"></div>
<p><button id="prev">Back</button><button id="results">Results</button></p>
<div id="out"></div>
<script>
let S=null, k=0, choice=null, plays={x:0,y:0};
async function get(path){S=await (await fetch(path)).json();}
async function post(path,body){const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});return r.json();}
function draw(){
 const T=S.trials, n=T.length, done=Object.keys(S.answered).length;
 document.getElementById("prog").style.width=(100*done/n)+"%";
 document.getElementById("where").textContent=`Pair ${Math.min(k+1,n)} of ${n}, ${done} answered`;
 if(k>=n){document.getElementById("trial").innerHTML=`<p class="q">That's every pair. Results are below.</p>`;showResults();return;}
 const t=T[k], prev=S.answered[t.id]||{}; choice=prev.choice||null; plays={x:0,y:0};
 document.getElementById("trial").innerHTML=`<div class="clip"><b>X</b><audio id="ax" controls preload="auto" src="${t.x}"></audio></div>
  <div class="clip"><b>Y</b><audio id="ay" controls preload="auto" src="${t.y}"></audio></div>
  <p class="q">Which do you prefer?</p>
  <button data-c="x">X</button><button data-c="y">Y</button><button data-c="same">About the same</button>
  <p><textarea id="notes" placeholder="What do you hear? (optional)">${prev.notes||""}</textarea></p>
  <button id="next">Next</button>`;
 document.getElementById("ax").onplay=()=>plays.x++; document.getElementById("ay").onplay=()=>plays.y++;
 document.querySelectorAll("[data-c]").forEach(b=>{if(b.dataset.c===choice)b.classList.add("on");
  b.onclick=()=>{choice=b.dataset.c;document.querySelectorAll("[data-c]").forEach(x=>x.classList.toggle("on",x===b));};});
 document.getElementById("next").onclick=async()=>{if(!choice){alert("Choose X, Y or about the same first.");return;}
  await post("/answer",{trial:t.id,choice,notes:document.getElementById("notes").value,plays});await get("/state");k++;draw();};
}
async function showResults(){const R=await (await fetch("/results")).json();
 let h=`<h2>Results</h2><p class="muted">${R.answered} of ${R.total} pairs answered.</p><table>`;
 for(const p of R.prefs){const [a,b]=p.versions;h+=`<tr><td><b>${a}</b> against <b>${b}</b></td><td>${a}: ${p.wins[a]}</td><td>${b}: ${p.wins[b]}</td><td>about the same: ${p.same}</td><td>${p.pairs} pairs</td></tr>`;}
 h+=`</table><p>Repeated pairs: ${R.steady.of?`${R.steady.agreed} of ${R.steady.of} answered the same way as the first time`:"none answered yet"}.</p><h3>The versions</h3><ul>`+
  Object.entries(R.versions).map(([k,v])=>`<li><b>${k}</b>: ${v}</li>`).join("")+`</ul>`;
 for(const [k,ns] of Object.entries(R.notes)){h+=`<h3>Your notes, ${k}</h3><ul>`+ns.map(n=>`<li>X was ${n.x}, Y was ${n.y}; you chose ${n.choice==="same"?"about the same":n.choice.toUpperCase()}: ${n.notes.replace(/</g,"&lt;")}</li>`).join("")+`</ul>`;}
 document.getElementById("out").innerHTML=h;}
document.getElementById("prev").onclick=()=>{if(k>0){k--;draw();}};
document.getElementById("results").onclick=()=>{if(confirm("Results name the versions. See them now?"))showResults();};
(async()=>{await get("/state");const T=S.trials;k=T.findIndex(t=>!S.answered[t.id]);if(k<0)k=T.length;draw();})();
</script></body></html>"""


def serve(sess, port):
    class H(BaseHTTPRequestHandler):
        def log_message(self, *x): pass
        def send(self, body, ctype="application/json", code=200):
            b = body if isinstance(body, bytes) else body.encode()
            self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(b)))
            self.send_header("Cache-Control", "no-store"); self.end_headers(); self.wfile.write(b)
        def do_GET(self):
            path = self.path.split("?")[0]
            if path == "/": return self.send(PAGE, "text/html; charset=utf-8")
            if path == "/state": return self.send(json.dumps(sess.state()))
            if path == "/results": return self.send(json.dumps(sess.results()))
            if path.startswith("/clips/") and ".." not in path:
                f = os.path.join(sess.folder, path.lstrip("/"))
                if os.path.isfile(f): return self.send(open(f, "rb").read(), "audio/wav")
            self.send("not found", "text/plain", 404)
        def do_POST(self):
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
            with sess.lock:
                try:
                    if self.path == "/answer": sess.answer(body)
                except Exception as e:
                    return self.send(json.dumps(dict(error=str(e))))
            return self.send(json.dumps(dict(ok=True)))
    srv = ThreadingHTTPServer(("127.0.0.1", port), H)          # this computer only
    print("open http://localhost:%d   (Ctrl-C to stop; answers go to %s)" % (port, sess.path)); srv.serve_forever()


def main(argv):
    kv = dict(a.split("=", 1) for a in argv if "=" in a)
    if "session" not in kv: sys.exit(__doc__)
    serve(Session(kv["session"]), int(kv.get("port", 8769)))


if __name__ == "__main__":
    main(sys.argv[1:])
