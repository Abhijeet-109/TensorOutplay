#!/usr/bin/env python3
"""
approve.py - owner CLI fallback (the normal way is the one-click dashboard: approve.bat).
    python approve.py --set-passphrase
    python approve.py <slug> script | assets | sheet
Needs the owner passphrase (typed, never echoed). Agents do not know it.
"""
import getpass, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import owner_gate as G
from pipeline import ROOT, HASH_SETS

def main():
    a = sys.argv[1:]
    if a == ["--set-passphrase"]:
        pw = getpass.getpass("Choose passphrase (8+ chars): "); print("Saved." if G.set_passphrase(pw) else "Refused (already set, or too short)."); return
    if len(a) != 2 or a[1] not in HASH_SETS: print(__doc__); sys.exit(2)
    if not G.has_passphrase(): print("No passphrase yet. Run: python approve.py --set-passphrase"); sys.exit(3)
    if not G.check_passphrase(getpass.getpass("Owner passphrase: ")): print("REFUSED."); sys.exit(3)
    G.write_approval(os.path.join(os.environ.get("PROJECTS_ROOT", ROOT), a[0]), a[1]); print("Approved", a[0], a[1])

if __name__ == "__main__": main()
