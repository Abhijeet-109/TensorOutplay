"""owner_gate.py - shared owner-only logic: passphrase, evidence lookup, change requests, approvals. Used by approve.py and approve_ui.py."""
import glob, hashlib, json, os, secrets, shutil, time
from pipeline import sha, files, HASH_SETS, ROOT

KEY = os.environ.get("TENSOR_GATE_KEY") or os.path.join(os.environ.get("USERPROFILE", os.path.expanduser("~")), ".tensor_gate.json")  # outside the repo
EVIDENCE = {"script": ["VO_SCRIPT.md"], "assets": ["build/assets_sheet/*.png"], "sheet": ["build/sheets/*.png", "build/loop_preview.mp4"]}

def _h(pw, salt): return hashlib.pbkdf2_hmac("sha256", pw.encode(), bytes.fromhex(salt), 200_000).hex()
def has_passphrase(): return os.path.isfile(KEY)
def set_passphrase(pw):
    if os.path.isfile(KEY) or len(pw) < 8: return False
    salt = secrets.token_hex(16); json.dump({"salt": salt, "hash": _h(pw, salt)}, open(KEY, "w")); return True
_fails = {"n": 0, "until": 0.0}
def check_passphrase(pw):
    if time.time() < _fails["until"]: return False
    d = json.load(open(KEY))
    ok = secrets.compare_digest(_h(pw, d["salt"]), d["hash"])
    _fails["n"] = 0 if ok else _fails["n"] + 1
    if _fails["n"] >= 5: _fails["until"] = time.time() + 60; _fails["n"] = 0
    return ok

def evidence(proj, kind): return files(proj, EVIDENCE[kind])
def feedback_path(proj): return os.path.join(proj, "feedback.md")
def feedback_block(proj, kind):
    """If the owner asked for changes on this kind and the agent has NOT produced newer evidence yet, return the text (blocks the gate)."""
    fb = feedback_path(proj)
    if not (os.path.isfile(fb) and open(fb, encoding="utf8").read().strip()): return None
    txt = open(fb, encoding="utf8").read().strip()
    if f"## [{kind}]" not in txt: return None
    ev = evidence(proj, kind)
    if ev and min(os.path.getmtime(f) for f in ev) > os.path.getmtime(fb): return None      # agent re-rendered after feedback
    return "OWNER REQUESTED CHANGES. Fix every point, re-render the evidence, then wait:\n" + txt
def request_changes(proj, kind, text):
    with open(feedback_path(proj), "a", encoding="utf8") as f: f.write(f"## [{kind}] {time.strftime('%Y-%m-%d %H:%M')}\n{text.strip()}\n\n")
def write_approval(proj, kind):
    fb = feedback_path(proj)
    if os.path.isfile(fb):
        open(os.path.join(proj, "feedback_history.md"), "a", encoding="utf8").write(open(fb, encoding="utf8").read()); os.remove(fb)
    f = os.path.join(proj, "approvals.json"); d = json.load(open(f)) if os.path.exists(f) else {}
    d[kind] = {"hash": sha(files(proj, HASH_SETS[kind]), proj), "at": time.strftime("%Y-%m-%d %H:%M")}
    json.dump(d, open(f, "w"), indent=2)
def pending(projects_root):
    """[(slug, kind)] where the pipeline is waiting for the owner right now (evidence ready, not yet approved or re-approval needed)."""
    import pipeline
    out = []
    for p in sorted(glob.glob(os.path.join(projects_root, "*"))):
        if not os.path.isdir(p) or os.path.basename(p).startswith("_"): continue
        for stage, reason, _ in pipeline.run(p):
            if reason and stage in ("script", "asset_sheet", "sheet") and ("approv" in reason.lower()):
                kind = {"script": "script", "asset_sheet": "assets", "sheet": "sheet"}[stage]
                if evidence(p, kind) and not feedback_block(p, kind):
                    out.append((os.path.basename(p), kind))
    return out
