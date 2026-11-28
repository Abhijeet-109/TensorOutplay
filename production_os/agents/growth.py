import re
import json
from pathlib import Path
from typing import Dict, Any, List, Optional
from production_os.config.env import settings
from production_os.router.model_router import ModelRouter
from production_os.db.database import ProductionDatabase

class GrowthAgent:
    """Growth Agent: Dynamic platform-divergent packaging, real telemetry analysis from yt_analytics_28d.json,
    and baseline comparison. Never fabricates sample numbers as live performance."""

    def __init__(self, router: ModelRouter, db: ProductionDatabase, workspace_root: Optional[Path] = None):
        self.router = router
        self.db = db
        self.workspace_root = workspace_root or settings.workspace_root

    def load_live_telemetry(self) -> Dict[str, Any]:
        """Reads real YouTube and Instagram telemetry from disk without inventing placeholder values."""
        yt_file = self.workspace_root / "yt_analytics_28d.json"
        ig_file = self.workspace_root / "ig_analytics_28d.json"
        
        yt_data = None
        ig_data = None
        if yt_file.exists():
            try:
                with open(yt_file, "r", encoding="utf-8") as f:
                    yt_data = json.load(f)
            except Exception:
                yt_data = None

        if ig_file.exists():
            try:
                with open(ig_file, "r", encoding="utf-8") as f:
                    ig_data = json.load(f)
            except Exception:
                ig_data = None

        return {
            "youtube": yt_data,
            "youtube_status": "loaded" if yt_data is not None else "missing_file",
            "instagram": ig_data,
            "instagram_status": "loaded" if ig_data is not None else "missing_file"
        }

    def generate_packaging(self, topic: str, hook: str, cta: str, core_twist: str = "") -> Dict[str, Any]:
        """Produces algorithm-divergent YouTube Shorts vs Instagram Reels metadata without title hashtags."""
        prompt = (
            f"Generate high-retention YouTube Shorts and Instagram Reels packaging for topic: '{topic}'.\n"
            f"Hook: '{hook}'\nCTA: '{cta}'\nTwist: '{core_twist}'\n"
            f"Rules:\n"
            f"- YouTube Title: NO hashtags in title, <=50 chars visible on mobile, front-load the scariest consequence or time window.\n"
            f"- YouTube Description: 3 punchy sentences, bulleted choice options, 3-5 niche tags only at the bottom.\n"
            f"- YouTube Pinned Comment: Provocative seed comment taking a strong side in the debate.\n"
            f"- Instagram First Line: <=125 chars before '...more' truncation.\n"
            f"- Return JSON with keys: 'yt_title', 'yt_description', 'yt_tags' (list), 'yt_pinned_comment', 'ig_first_line', 'ig_caption'."
        )
        res = self.router.execute_text_completion("growth_packaging_and_seo", prompt)
        
        match = {}
        content = res.get("content", "")
        json_match = re.search(r"\{.*\}", content, re.DOTALL) if content else None
        if json_match:
            try:
                match = json.loads(json_match.group(0))
            except Exception:
                pass

        clean_topic = topic.strip()
        yt_title = match.get("yt_title", f"{clean_topic} — What happens next")
        if "#" in yt_title:
            yt_title = yt_title.split("#")[0].strip()
        if len(yt_title) > 55:
            yt_title = yt_title[:52] + "..."

        ig_first_line = match.get("ig_first_line", f"The {clean_topic} changes right now. Here is what happens next 👇")
        if len(ig_first_line) > 125:
            ig_first_line = ig_first_line[:122] + "..."

        return {
            "youtube": {
                "title": yt_title,
                "description": match.get("yt_description", f"{hook}\n\nWhat would YOU do?\n→ Option 1\n→ Option 2\n→ Freeze\n\nPick one in the comments 👇\n\n#Shorts #Science #WhatIf"),
                "tags": match.get("yt_tags", ["what if", "science", "shorts", "educational"]),
                "pinned_comment": match.get("yt_pinned_comment", "I know what I'd do. Change my mind in the comments 👇")
            },
            "instagram": {
                "first_line": ig_first_line,
                "caption": match.get("ig_caption", f"{ig_first_line}\n\nWhat would you do in this exact situation?\n\n👇 Tell us in the comments\n\n#ScienceFacts #WhatIf #Reels"),
                "audio_recommendation": "Original Voiceover + Atmospheric Tension Bed"
            },
            "metrics": res
        }

    def analyze_performance(self) -> Dict[str, Any]:
        """Derives performance telemetry from valid loaded data only.
        Distinguishes missing, malformed, insufficient, and valid telemetry without hardcoded defaults.
        """
        telemetry = self.load_live_telemetry()
        yt_data = telemetry.get("youtube")
        
        if yt_data is None:
            return {
                "status": "missing_telemetry",
                "message": "yt_analytics_28d.json not present on disk. Real telemetry must be fetched via yt_analytics.py first.",
                "channel_total_views": None,
                "top_videos_count": 0,
                "insights": []
            }
            
        if not isinstance(yt_data, dict):
            return {
                "status": "malformed_telemetry",
                "message": "yt_analytics_28d.json is malformed or not a valid JSON dictionary.",
                "channel_total_views": None,
                "top_videos_count": 0,
                "insights": []
            }

        summary = yt_data.get("analytics_28d_summary") or {}
        top_videos = yt_data.get("analytics_28d_top_10") or yt_data.get("top_videos") or []
        channel_info = yt_data.get("channel") or {}
        
        # Check if actual views or video telemetry are present
        window_views = summary.get("views")
        lifetime_views = channel_info.get("lifetime_views")
        
        if window_views is None and lifetime_views is None and not top_videos:
            return {
                "status": "insufficient_data",
                "message": "Telemetry file contains no views, summary, or video records to derive performance insights.",
                "channel_total_views": None,
                "top_videos_count": 0,
                "insights": []
            }

        insights = []
        if window_views is not None:
            insights.append(f"Recorded 28-day window views: {window_views:,}.")
        if summary.get("average_view_duration_sec") is not None:
            insights.append(f"Average view duration across tracked videos: {summary['average_view_duration_sec']} seconds.")
        if top_videos:
            top_vid = top_videos[0]
            insights.append(f"Top recorded video: '{top_vid.get('title')}' with {top_vid.get('views', 0):,} views.")

        total_views = window_views if window_views is not None else lifetime_views

        return {
            "status": "analyzed",
            "channel_total_views": total_views,
            "top_videos_count": len(top_videos),
            "insights": insights
        }
