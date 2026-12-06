#!/usr/bin/env python3
"""hash_helper.py - Compute first 8 hex chars of pipeline.sha over HASH_SETS[kind]."""
import json
import os
import sys

# Must run with cwd = repo root
sys.path.insert(0, os.getcwd())
import pipeline  # noqa: E402


def main():
    if len(sys.argv) != 3:
        print(json.dumps({"ok": False, "error": "usage: hash_helper.py <slug> <kind>"}))
        sys.exit(1)
    slug, kind = sys.argv[1], sys.argv[2]
    if kind not in pipeline.HASH_SETS:
        print(json.dumps({"ok": False, "error": f"invalid kind: {kind}"}))
        sys.exit(1)
    proj = os.path.join(pipeline.ROOT, slug)
    if not os.path.isdir(proj):
        print(json.dumps({"ok": False, "error": f"project missing: {slug}"}))
        sys.exit(1)
    digest = pipeline.sha(pipeline.files(proj, pipeline.HASH_SETS[kind]), proj)
    print(json.dumps({"ok": True, "hash8": digest[:8], "hash16": digest}))


if __name__ == "__main__":
    main()
