import sys
from pathlib import Path
sys.path.insert(0, str(Path("e:/Youtube/Stick Man Story Generation")))

from production_os.db.database import ProductionDatabase

def seed_verified_learnings():
    db = ProductionDatabase()
    
    learnings = [
        ("engine", "NO_EASE_EXPO_IN", "ease.expoIn does NOT exist in core.js", "Use ease.power4Out, ease.power2In, or cubic (x*x*x)", "critical"),
        ("engine", "NO_THERMOMETER_COMPARE", "thermometerCompare does not exist in longform.js", "Draw custom thermometer bars inline using rr() primitives", "critical"),
        ("engine", "NO_EXPR_SERIOUS", "expr 'serious' does not exist in EXPR dictionary", "Use 'determined' or 'deadpan'", "critical"),
        ("engine", "NO_DRAW_FIGURE_FRONT_IMPORT", "drawFigureFront is unexported or unstable", "Always use drawFigure with facing: 1", "critical"),
        ("audio", "NO_MUSIC_MOOD_NONE", "music mood 'none' triggers engine exception in mix.py", "Use 'tension' with intensity: 0.0 for quiet passages", "critical"),
        ("audio", "AUDIO_TAIL_FADE_MANDATORY", "Raw audio mix leaves hard cuts at video end triggering QA fail", "Always apply 1.5s afade (afade=t=out:st=end-1.5:d=1.5) on final muxed video", "critical"),
        ("render", "BYPASS_SANDBOX_MANDATORY", "Playwright canvas renderer fails ERR_NETWORK_ACCESS_DENIED in standard sandbox", "Always run render.mjs with BypassSandbox: true", "critical"),
        ("thumbnail", "MASTER_THUMBNAIL_STANDARD", "No arrows, no red banners, no fake pill tags", "Left 50% giant 3-tier Anton text (golden/coral/white), Right 50% bigFace MC cutout", "critical"),
        ("workflow", "HUMAN_APPROVAL_GATES", "Autonomous progression without user consent causes wasted resources", "Must halt for script approval, VO provision, and contact sheet review", "critical"),
        ("seo", "NO_HASHTAGS_IN_TITLE", "Hashtags in Shorts titles degrade discovery", "Front-load scariest word, 0 hashtags in title, max 50 chars visible", "major")
    ]

    for cat, rule, desc, fix, sev in learnings:
        db.record_learning(cat, rule, desc, fix, sev)
    
    print(f"Successfully seeded {len(learnings)} verified production learnings into SQLite ledger!")

if __name__ == "__main__":
    seed_verified_learnings()
