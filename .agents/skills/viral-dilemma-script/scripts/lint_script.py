#!/usr/bin/env python3
"""
lint_script.py - lint a Countdown-Dilemma script (JSON) against the viral-dilemma-script blueprint.

Usage:
  python lint_script.py script.json              human-readable report
  python lint_script.py script.json --json       machine-readable report (for agents)
  python lint_script.py script.json --hook-only  check only the hook block + first beat

Exit codes: 0 = PASS, 1 = REVISE (any FAIL, or score < 80), 2 = unreadable input.
Standard library only.
"""
import argparse
import json
import re
import sys

ROLES = ["hook", "rules", "wish", "shadow", "turn", "temptation", "clock", "locked_question"]
CORE_ROLES = ["hook", "rules", "turn", "temptation", "clock", "locked_question"]
ARCHETYPES = {"impossible_object", "ticking_offer", "last_seat", "forbidden_knowledge", "silent_price", "role_reversal"}

BAD_OPENERS = [r"\bhey\b", r"\bhi guys\b", r"\bhello\b", r"\bwelcome\b", r"\bin this video\b", r"\btoday (we|i)\b",
               r"\bguys\b", r"\bbefore we (start|begin)\b", r"\blet'?s (talk|dive)\b", r"\bsubscribe\b", r"\blike and\b"]
PAYOFF_IN_HOOK = [r"\bhere'?s how\b", r"\bthe secret\b", r"\bthis app\b", r"\blearn how\b", r"\bin \d+ (steps|ways)\b"]
BAIT_FAIL = [r"\b(?i:comment|type|reply)\s+(?i:with\s+)?(?i:yes|no|1|2|one|two)\b",
             r"\b(?i:comment|type|reply)\s+(?i:with\s+)?(?-i:A|B)\b",
             r"\bdrop a (comment|emoji|heart|like)\b",
             r"\breal (fans|ones|friends|men|women)\b",
             r"\bonly\s+\d+\s*%\s+(of\s+\w+\s+)?(will|can|people)\b",
             r"\bbet you (can'?t|won'?t)\b",
             r"\b(giveaway|win a|free (gift|iphone|prize))\b",
             r"\bif you (agree|disagree)\b.{0,40}\b(like|comment|share)\b",
             r"\bsmash\b"]
BAIT_WARN = [r"\b(like|subscribe|share)\b (this|if|and|to|for)", r"\bcomment below\b", r"\bhit the (like|bell)\b"]
RESOLUTION = [r"\bchose\b", r"\bchooses\b", r"\bdecided\b", r"\bdecides\b", r"\baccepted\b", r"\brefused\b",
              r"\bin the end\b", r"\bturns out\b", r"\bthe answer is\b", r"\byou (pick|picked)\b"]
MORAL = [r"\bshould(n'?t)?\b", r"\bwrong\b", r"\bevil\b", r"\bimmoral\b", r"\bselfish\b", r"\bguilty\b",
         r"\bdeserve[s]?\b", r"\bsin\b", r"\bright thing\b", r"\bcoward\b", r"\bmonster\b", r"\bshame\b"]
SECOND_PERSON = re.compile(r"\b(you|your|yours|you're|you've|you'll|you'd)\b", re.I)
WORD = re.compile(r"[A-Za-z0-9\u2019'\-]+")


class Report:
    def __init__(self):
        self.items = []

    def add(self, level, code, msg, fix=""):
        self.items.append({"level": level, "code": code, "message": msg, "fix": fix})

    def fail(self, code, msg, fix=""):
        self.add("FAIL", code, msg, fix)

    def warn(self, code, msg, fix=""):
        self.add("WARN", code, msg, fix)

    def ok(self, code, msg):
        self.add("OK", code, msg)

    @property
    def n_fail(self):
        return sum(1 for i in self.items if i["level"] == "FAIL")

    @property
    def n_warn(self):
        return sum(1 for i in self.items if i["level"] == "WARN")

    @property
    def score(self):
        return max(0, 100 - 15 * self.n_fail - 5 * self.n_warn)


def words(text):
    return WORD.findall(text or "")


def sentences(text):
    return [s for s in re.split(r"(?<=[.!?])\s+", (text or "").strip()) if s.strip()]


def matches(patterns, text):
    return [p for p in patterns if re.search(p, text or "", re.I)]


def num(x, default=None):
    try:
        return float(x)
    except (TypeError, ValueError):
        return default


def check_hook(data, beats, rep):
    hook = data.get("hook")
    if not isinstance(hook, dict):
        rep.fail("HOOK_MISSING", "No `hook` block.", "Add the hook block (see hook-playbook.md section 9).")
        return
    line = (hook.get("line") or "").strip()
    if not line:
        rep.fail("HOOK_LINE", "hook.line is empty.", "Write the chosen hook line.")
        return
    n = len(words(line))
    if n > 22:
        rep.fail("HOOK_LONG", f"Hook line is {n} words (max 14 recommended, hard limit 22).", "Cut to one scenario and one object.")
    elif n > 14:
        rep.warn("HOOK_LONG", f"Hook line is {n} words (target 14 or fewer).", "Trim to scenario + object.")
    else:
        rep.ok("HOOK_LEN", f"Hook line is {n} words.")
    if matches(BAD_OPENERS, line):
        rep.fail("HOOK_OPENER", "Hook uses a greeting/intro/subscribe opener.", "Start with the scenario. Narration begins at 0.0 s.")
    if matches(PAYOFF_IN_HOOK, line):
        rep.warn("HOOK_PAYOFF", "Hook looks like it states its own payoff.", "Imply the stakes, hold the payoff for the end.")
    if not SECOND_PERSON.search(line):
        rep.warn("HOOK_SELF", "Hook has no 'you/your'.", "Make the viewer the protagonist from the first words.")
    if not hook.get("first_frame"):
        rep.warn("HOOK_FRAME", "No `first_frame` spec.", "Specify subject, object, contrast, text, motion.")
    if hook.get("archetype") and hook["archetype"] not in ARCHETYPES:
        rep.warn("HOOK_ARCHETYPE", f"Unknown archetype '{hook['archetype']}'.", f"Use one of: {', '.join(sorted(ARCHETYPES))}.")
    variants = hook.get("variants") or []
    if len(variants) < 3:
        rep.warn("HOOK_VARIANTS", f"{len(variants)} hook variants (3 expected).", "Provide 3 scored variants; keep 2 for A/B tests.")
    sc = num(hook.get("score"))
    if sc is not None and sc < 8:
        rep.warn("HOOK_SCORE", f"Self-score {sc:g} is below the pass mark of 8.", "Rewrite using the rubric rows that scored 0-1.")
    if beats:
        first = beats[0]
        if num(first.get("t_start"), 0) > 0.5:
            rep.fail("HOOK_START", "First beat does not start at 0 s.", "Narration begins at 0.0 s.")
        if not (first.get("narration") or "").strip().lower().startswith(line.lower()[:25]):
            rep.warn("HOOK_SYNC", "Beat 1 narration does not start with hook.line.", "Reuse the chosen hook line verbatim as the first sentence.")


def check_structure(data, beats, rep):
    if not beats:
        rep.fail("BEATS_MISSING", "No beats.", "Fill the beats array.")
        return None
    for i, b in enumerate(beats):
        for k in ("role", "t_start", "t_end", "narration", "visual", "valence", "intensity"):
            if b.get(k) in (None, ""):
                rep.fail("BEAT_FIELD", f"Beat {i + 1} is missing `{k}`.", "Fill every required field.")
    D = num(beats[-1].get("t_end"), 0)
    target = num((data.get("meta") or {}).get("target_duration_s"), D)
    if D < 40 or D > 180:
        rep.fail("DURATION", f"Runtime {D:g}s is outside 40-180s.", "Target 45-150 s.")
    elif target and abs(D - target) > 0.1 * target:
        rep.warn("DURATION", f"Runtime {D:g}s differs from target {target:g}s by over 10%.", "Re-time beats or update the target.")
    else:
        rep.ok("DURATION", f"Runtime {D:g}s.")

    roles = [b.get("role") for b in beats]
    required = ROLES if D > 75 else CORE_ROLES
    missing = [r for r in required if r not in roles]
    if missing:
        rep.fail("ROLES_MISSING", f"Missing beat roles: {', '.join(missing)}.", "Add the missing beats (script-blueprint.md section 1).")
    idx = [ROLES.index(r) for r in roles if r in ROLES]
    if idx != sorted(idx):
        rep.warn("ROLES_ORDER", "Beat roles are out of canonical order.", "Order: " + " > ".join(ROLES))

    prev_end = None
    for i, b in enumerate(beats):
        s, e = num(b.get("t_start")), num(b.get("t_end"))
        if s is None or e is None or e <= s:
            rep.fail("BEAT_TIME", f"Beat {i + 1} has invalid times.", "Set t_start < t_end.")
            continue
        if prev_end is not None and (s - prev_end > 1.0 or prev_end - s > 0.5):
            rep.warn("BEAT_GAP", f"Gap/overlap between beat {i} and {i + 1}.", "Make beats contiguous.")
        prev_end = e
        length = e - s
        if length > 22 and not b.get("micro_interrupts"):
            rep.fail("BEAT_LONG", f"Beat {i + 1} ({b.get('role')}) runs {length:g}s with no visual interrupts.", "Split it or add micro_interrupts.")
        elif length > 14 and not b.get("micro_interrupts"):
            rep.warn("BEAT_LONG", f"Beat {i + 1} ({b.get('role')}) runs {length:g}s with no `micro_interrupts`.", "List the visual changes inside it, or split.")
    return D


def check_narration(beats, D, rep):
    texts = [b.get("narration") or "" for b in beats]
    full = " ".join(texts)
    n = len(words(full))
    wps = n / D if D else 0
    if wps < 1.6 or wps > 3.4:
        rep.fail("PACE", f"{n} words over {D:g}s = {wps:.2f} words/sec (reference 2.2; target 2.0-2.7).", "Cut or add words to the beats.")
    elif wps < 1.9 or wps > 2.8:
        rep.warn("PACE", f"{wps:.2f} words/sec (reference 2.2; target 2.0-2.7).", "Adjust narration length.")
    else:
        rep.ok("PACE", f"{n} words, {wps:.2f} words/sec.")
    sents = sentences(full)
    if sents:
        avg = n / len(sents)
        longest = max(len(words(s)) for s in sents)
        if avg > 12:
            rep.warn("SENT_AVG", f"Average sentence {avg:.1f} words (reference 6.8; target 12 or fewer).", "Break into short declaratives.")
        if longest > 25:
            rep.warn("SENT_MAX", f"Longest sentence is {longest} words.", "Split it.")
    narrated = [t for t in texts if t.strip()]
    if narrated:
        share = sum(1 for t in narrated if SECOND_PERSON.search(t)) / len(narrated)
        if share < 0.6:
            rep.warn("SELF", f"Only {share:.0%} of narrated beats address 'you'.", "Second person, present tense throughout.")
    moral = sum(len(re.findall(p, full, re.I)) for p in MORAL)
    if n and moral / n * 100 > 2.5:
        rep.warn("MORAL", f"{moral / n * 100:.1f} moral-judgment words per 100 (limit 2.5).", "Remove should/wrong/selfish language; let viewers judge.")
    return full


def check_arc(beats, D, rep):
    vals = [int(b.get("valence")) for b in beats if num(b.get("valence")) is not None]
    ints = [num(b.get("intensity")) for b in beats if num(b.get("intensity")) is not None]
    if not vals or not ints:
        return
    nz = [v for v in vals if v != 0]
    flips = sum(1 for a, b in zip(nz, nz[1:]) if (a > 0) != (b > 0))
    if flips < 2:
        rep.fail("ARC_FLIPS", f"Valence flips {flips} time(s). The arc is one-note.", "Alternate joy and dread; at least 4 flips.")
    elif flips < 4:
        rep.warn("ARC_FLIPS", f"Valence flips {flips} times (target 4 or more).", "Add a joyful beat before the grief beat.")
    else:
        rep.ok("ARC_FLIPS", f"Valence flips {flips} times.")
    mx, mn = max(ints), min(ints)
    if mx < 9 or mn > 5:
        rep.warn("ARC_RANGE", f"Intensity range {mn:g}-{mx:g} (want min 5 or less, max 9 or more).", "Lower the quiet beats and raise the peak.")
    peak_roles = {b.get("role") for b in beats if num(b.get("intensity")) == mx}
    if not peak_roles & {"temptation", "clock", "locked_question"}:
        rep.fail("ARC_PEAK", f"Peak intensity sits in {sorted(r for r in peak_roles if r)}, not in the final act.", "Escalate temptation, clock and question above earlier beats.")
    if ints[-1] < 7:
        rep.warn("ARC_END", f"Final beat intensity {ints[-1]:g} (min 7). The ending deflates.", "End on the held question, not on relief.")
    wish = [b for b in beats if b.get("role") == "wish"]
    if wish and not any(int(b.get("valence", 0)) > 0 for b in wish):
        rep.warn("ARC_WISH", "The wish beat has no positive valence.", "Make it joyful; it is the fantasy payoff.")
    shadow = [b for b in beats if b.get("role") == "shadow"]
    if shadow and not any(int(b.get("valence", 0)) <= -1 and (num(b.get("intensity"), 0) >= 8) for b in shadow):
        rep.warn("ARC_GRIEF", "No shadow beat with valence <= -1 and intensity >= 8.", "Add the tears beat at about 45% of runtime.")
    clock = next((b for b in beats if b.get("role") == "clock"), None)
    if clock and num(clock.get("t_start"), 0) < 0.6 * D:
        rep.warn("INVEST", "Clock starts before 60% of runtime.", "Build more story first (investment before the ask).")


def check_dilemma(data, beats, rep):
    d = data.get("dilemma")
    if not isinstance(d, dict):
        rep.fail("DILEMMA_MISSING", "No `dilemma` block.", "Fill the Dilemma Card.")
        return
    for key in ("option_a", "option_b"):
        o = d.get(key) or {}
        for f in ("label", "gain", "cost"):
            if not (o.get(f) or "").strip():
                rep.fail("DILEMMA_COST", f"{key}.{f} is empty. Both options need a gain and a cost.", "Fill gain and cost for both options.")
        if not re.search(r"\d", (o.get("gain") or "") + (o.get("cost") or "")):
            rep.warn("DILEMMA_NUM", f"{key} has no number in gain/cost.", "Quantify the stakes (18 years, 1 day, 30 years).")
    if not d.get("rules"):
        rep.warn("DILEMMA_RULES", "No rules listed.", "State the 1-3 rules of the impossible thing.")
    hatches = d.get("escape_hatches_closed") or []
    if len(hatches) == 0:
        rep.fail("HATCH", "No escape hatches closed.", "List and close at least 3 'just do X' objections.")
    elif len(hatches) < 3:
        rep.warn("HATCH", f"Only {len(hatches)} escape hatches closed (3 recommended).", "Add the remaining likely objections.")
    else:
        rep.ok("HATCH", f"{len(hatches)} escape hatches closed.")
    if not (d.get("defense_a") and d.get("defense_b")):
        rep.warn("DEFENSE", "Missing defense_a / defense_b.", "Write one noble line defending each side.")
    est = re.findall(r"\d+", str(d.get("split_estimate", "")))
    if len(est) >= 2:
        a, b = int(est[0]), int(est[1])
        if max(a, b) > 70:
            rep.fail("SPLIT", f"Predicted split {a}/{b} is lopsided. Lopsided dilemmas get agreement, not debate.", "Raise the cost of the obvious option or the gain of the other.")
        elif max(a, b) > 65:
            rep.warn("SPLIT", f"Predicted split {a}/{b} (target 35-65 either way).", "Rebalance the stakes.")
    else:
        rep.warn("SPLIT", "No split_estimate (e.g. '55/45').", "Estimate how 100 viewers would split.")
    timer = num(d.get("timer_s"))
    if timer is None or timer < 5 or timer > 15:
        rep.warn("TIMER", f"timer_s = {d.get('timer_s')} (want 5-15).", "Use an 8-12 s on-screen countdown.")
    clock = next((b for b in beats if b.get("role") == "clock"), None)
    if clock and timer:
        length = num(clock.get("t_end"), 0) - num(clock.get("t_start"), 0)
        if abs(length - timer) > 3.5:
            rep.warn("CLOCK_SYNC", f"Clock beat is {length:g}s but timer_s = {timer:g}. It should play in real time.", "Make the beat about the same length as the timer.")
        if not re.search(r"\d", clock.get("on_screen_text") or ""):
            rep.warn("CLOCK_TEXT", "Clock beat has no number in on_screen_text.", "Show the countdown numerals.")


def check_cta(data, beats, rep):
    last = beats[-1]
    if last.get("role") != "locked_question":
        rep.fail("CTA_ROLE", "Final beat is not `locked_question`.", "End on the question.")
    narr = (last.get("narration") or "").strip()
    if not narr.endswith("?"):
        rep.fail("CTA_QUESTION", "Final narration does not end with a question.", "End with an open question, e.g. 'What would you choose?'")
    tail = " ".join((b.get("narration") or "") + " " + (b.get("on_screen_text") or "") for b in beats[-2:])
    res = matches(RESOLUTION, " ".join((b.get("narration") or "") for b in beats[-2:]))
    if res:
        rep.fail("CTA_RESOLVED", "Last two beats reveal or imply the outcome.", "Never resolve. End on the choice.")
    cta = data.get("cta") or {}
    q = cta.get("question", "")
    if not q.strip().endswith("?"):
        rep.warn("CTA_Q", "cta.question missing or not a question.", "Write the closing question.")
    elif len(words(q)) > 25:
        rep.warn("CTA_Q", f"cta.question is {len(words(q))} words (max 25).", "Shorten it.")
    labels = cta.get("binary_labels") or []
    if len(labels) != 2:
        rep.warn("CTA_LABELS", "cta.binary_labels should hold exactly 2 labels.", "Add two short on-screen labels, e.g. ['ACCEPT?', 'OR ZERO'].")
    else:
        if not all(re.search(re.escape(l.split()[0].strip("?").lower()), tail.lower()) for l in labels if l.strip()):
            rep.warn("CTA_LABEL_USE", "Binary labels do not appear in the last two beats.", "Show both labels on screen with the question.")
    if cta.get("ending") not in ("cut_to_black", "freeze", "fade"):
        rep.warn("CTA_END", "cta.ending should be cut_to_black, freeze or fade.", "Hold the question; do not resolve.")
    allt = " ".join((b.get("narration") or "") + " " + (b.get("on_screen_text") or "") for b in beats) + " " + q
    for p in matches(BAIT_FAIL, allt):
        rep.fail("BAIT", f"Engagement-bait / coercion pattern found ({p}).", "Remove it. The dilemma is the prompt; do not ask for tokens, rewards or loyalty.")
    for p in matches(BAIT_WARN, " ".join((b.get("narration") or "") for b in beats)):
        rep.warn("ASK", f"Narration asks for like/subscribe/share ({p}).", "Move subscribe after the question or drop it; keep the narration for the story.")


def lint(data, hook_only=False):
    rep = Report()
    beats = data.get("beats") or []
    check_hook(data, beats, rep)
    if hook_only:
        return rep
    D = check_structure(data, beats, rep)
    if D is None:
        return rep
    check_narration(beats, D, rep)
    check_arc(beats, D, rep)
    check_dilemma(data, beats, rep)
    check_cta(data, beats, rep)
    return rep


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("path")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--hook-only", action="store_true")
    a = ap.parse_args()
    try:
        with open(a.path, encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, json.JSONDecodeError) as e:
        print(f"Cannot read {a.path}: {e}", file=sys.stderr)
        return 2
    rep = lint(data, a.hook_only)
    verdict = "PASS" if rep.n_fail == 0 and rep.score >= 80 else "REVISE"
    if a.json:
        print(json.dumps({"verdict": verdict, "score": rep.score, "fails": rep.n_fail, "warns": rep.n_warn, "findings": rep.items}, indent=2))
    else:
        print(f"{verdict}  score {rep.score}/100  ({rep.n_fail} FAIL, {rep.n_warn} WARN)\n")
        for it in rep.items:
            if it["level"] == "OK":
                continue
            print(f"[{it['level']}] {it['code']}: {it['message']}")
            if it["fix"]:
                print(f"        fix: {it['fix']}")
        oks = [i for i in rep.items if i["level"] == "OK"]
        if oks:
            print("\nPassing: " + "; ".join(i["message"] for i in oks))
    return 0 if verdict == "PASS" else 1


if __name__ == "__main__":
    try:
        sys.exit(main())
    except BrokenPipeError:
        sys.exit(0)
