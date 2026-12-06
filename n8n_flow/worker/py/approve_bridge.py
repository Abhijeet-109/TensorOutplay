#!/usr/bin/env python3
"""approve_bridge.py - Verify hash8 prefix and call owner_gate.write_approval(proj, kind)."""
import json
import os
import sys

# Must run with cwd = repo root
sys.path.insert(0, os.getcwd())
import pipeline  # noqa: E402
import owner_gate  # noqa: E402


def main():
    if len(sys.argv) != 4:
        print(json.dumps({"ok": False, "error": "usage: approve_bridge.py <slug> <kind> <hash8>"}))
        sys.exit(1)
    slug, kind, hash8 = sys.argv[1], sys.argv[2], sys.argv[3].strip().lower()
    if kind not in pipeline.HASH_SETS:
        print(json.dumps({"ok": False, "error": f"invalid kind: {kind}"}))
        sys.exit(1)
    proj = os.path.join(pipeline.ROOT, slug)
    if not os.path.isdir(proj):
        print(json.dumps({"ok": False, "error": f"project missing: {slug}"}))
        sys.exit(1)
    current = pipeline.sha(pipeline.files(proj, pipeline.HASH_SETS[kind]), proj).lower()
    if not hash8 or len(hash8) < 6 or not current.startswith(hash8):
        print(json.dumps({
            "ok": False,
            "code": 409,
            "error": "hash8 mismatch (content changed or stale)",
            "expected8": current[:8],
        }))
        sys.exit(2)
    owner_gate.write_approval(proj, kind)
    print(json.dumps({"ok": True, "slug": slug, "kind": kind, "hash8": current[:8]}))


if __name__ == "__main__":
    main()
