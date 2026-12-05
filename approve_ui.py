#!/usr/bin/env python3
"""
approve_ui.py - ONE-CLICK owner dashboard. Double-click approve.bat (or run this) and keep the tab open.
It shows every project waiting for you (script / asset sheet / scene sheet) with the evidence, and two buttons:
  APPROVE           -> writes the hash-bound approval (no command to paste)
  REQUEST CHANGES   -> your note goes to projects/<slug>/feedback.md; the pipeline blocks until the agent re-renders the evidence
Protected by your passphrase (set once, stored hashed outside the repo). The agent does not know it.
"""
import html, http.server, json, os, secrets, sys, threading, urllib.parse, webbrowser
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import owner_gate as G
from pipeline import ROOT as DEFAULT_ROOT

ROOT = os.environ.get("PROJECTS_ROOT", DEFAULT_ROOT); PORT = int(os.environ.get("GATE_PORT", "8765")); SESSIONS = set()

PAGE = """<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><title>Approvals</title>
<style>body{font:16px system-ui;margin:0;background:#0b1020;color:#e8ecf5}main{max-width:760px;margin:auto;padding:16px}
.card{background:#141b34;border-radius:12px;padding:14px;margin:14px 0}img{width:100%;border-radius:8px;margin:6px 0}
pre{white-space:pre-wrap;background:#0b1020;padding:10px;border-radius:8px}button{font:600 16px system-ui;padding:12px 18px;border:0;border-radius:10px;margin:4px 6px 0 0;cursor:pointer}
.ok{background:#2fbf71;color:#04210f}.no{background:#e5484d;color:#fff}textarea,input{width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #33406b;background:#0b1020;color:#e8ecf5}</style>
<main><h2 id=h>Approvals</h2><div id=app></div></main>
<script>
const $=s=>document.querySelector(s);
async function api(p,b){const r=await fetch(p,{method:b?'POST':'GET',headers:{'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined});return r.json()}
async function load(){const d=await api('/api/state');
 if(d.login){$('#app').innerHTML='<div class=card><p>'+(d.first?'First run: choose a passphrase (8+ characters). The agent must never know it.':'Enter your passphrase')+'</p><input id=pw type=password autofocus><button class=ok onclick="login()">'+(d.first?'Set':'Unlock')+'</button></div>';return}
 document.title=(d.items.length?'('+d.items.length+') ':'')+'Approvals';
 $('#app').innerHTML=d.items.length?d.items.map((it,i)=>'<div class=card><b>'+it.slug+'</b> &middot; '+it.kind.toUpperCase()+it.body+'<div><button class=ok onclick="act('+i+',1)">APPROVE</button><button class=no onclick="act('+i+',0)">REQUEST CHANGES</button></div><textarea id=n'+i+' rows=3 placeholder="What must change? (used with REQUEST CHANGES)"></textarea></div>').join(''):'<div class=card>Nothing is waiting for you. This page refreshes by itself.</div>';
 window.ITEMS=d.items}
async function login(){const r=await api('/api/login',{pw:$('#pw').value});if(!r.ok)alert(r.msg||'Wrong passphrase');load()}
async function act(i,ok){const it=window.ITEMS[i];const note=$('#n'+i).value;if(!ok&&!note.trim()){alert('Write what must change.');return}
 const r=await api('/api/act',{slug:it.slug,kind:it.kind,approve:!!ok,note});if(!r.ok)alert(r.msg);load()}
load();setInterval(()=>{if(!document.activeElement||document.activeElement.tagName!='TEXTAREA')load()},5000);
</script>"""

def body_for(slug, kind):
    proj = os.path.join(ROOT, slug); out = ""
    if kind == "script": out += "<pre>" + html.escape(open(os.path.join(proj, "VO_SCRIPT.md"), encoding="utf8").read()) + "</pre>"
    else:
        for f in G.evidence(proj, kind)[:14]:
            src = "/file?p=" + urllib.parse.quote(os.path.relpath(f, ROOT))
            out += (f'<p>Loop seam preview (end then start):</p><video controls loop playsinline style="width:100%;border-radius:8px" src="{src}"></video>' if f.endswith(".mp4") else f'<img loading=lazy src="{src}">')
    prev = G.feedback_path(proj)
    return out

class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def _send(self, code, data, ctype="application/json", extra=None):
        b = data if isinstance(data, bytes) else (json.dumps(data) if ctype == "application/json" else data).encode()
        self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(b)))
        for k, v in (extra or {}).items(): self.send_header(k, v)
        self.end_headers(); self.wfile.write(b)
    def authed(self):
        c = self.headers.get("Cookie", ""); return any(x.strip() == "s=" + t for t in SESSIONS for x in c.split(";"))
    def same_origin(self):
        o = self.headers.get("Origin"); return o is None or o in (f"http://127.0.0.1:{PORT}", f"http://localhost:{PORT}")
    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path == "/": return self._send(200, PAGE, "text/html; charset=utf-8")
        if u.path == "/api/state":
            if not self.authed(): return self._send(200, {"login": True, "first": not G.has_passphrase()})
            items = [{"slug": s, "kind": k, "body": body_for(s, k)} for s, k in G.pending(ROOT)]
            return self._send(200, {"login": False, "items": items})
        if u.path == "/file" and self.authed():
            rel = urllib.parse.parse_qs(u.query).get("p", [""])[0]; p = os.path.realpath(os.path.join(ROOT, rel))
            if p.startswith(os.path.realpath(ROOT) + os.sep) and p.endswith((".png", ".mp4")) and os.path.isfile(p): return self._send(200, open(p, "rb").read(), "image/png" if p.endswith(".png") else "video/mp4")
        self._send(404, {})
    def do_POST(self):
        if not self.same_origin(): return self._send(403, {"ok": False, "msg": "bad origin"})
        d = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}"); p = self.path
        if p == "/api/login":
            if not G.has_passphrase(): ok = G.set_passphrase(d.get("pw", ""))
            else: ok = G.check_passphrase(d.get("pw", ""))
            if not ok: return self._send(200, {"ok": False, "msg": "Wrong passphrase, too short, or locked for 60s"})
            t = secrets.token_hex(24); SESSIONS.add(t)
            return self._send(200, {"ok": True}, extra={"Set-Cookie": f"s={t}; HttpOnly; SameSite=Strict; Path=/"})
        if not self.authed(): return self._send(401, {"ok": False, "msg": "locked"})
        if p == "/api/act":
            slug, kind = os.path.basename(d.get("slug", "")), d.get("kind")
            if kind not in G.EVIDENCE or (slug, kind) not in G.pending(ROOT): return self._send(200, {"ok": False, "msg": "not waiting for you any more"})
            proj = os.path.join(ROOT, slug)
            if d.get("approve"): G.write_approval(proj, kind)
            else: G.request_changes(proj, kind, d.get("note", ""))
            return self._send(200, {"ok": True})
        self._send(404, {})

if __name__ == "__main__":
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), H)
    print(f"Approval dashboard: http://127.0.0.1:{PORT}  (Ctrl+C to stop)")
    if not os.environ.get("NO_BROWSER"): threading.Timer(0.8, lambda: webbrowser.open(f"http://127.0.0.1:{PORT}")).start()
    srv.serve_forever()
