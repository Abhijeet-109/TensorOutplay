import re
import json
from pathlib import Path
from typing import Dict, Any, List, Optional
from production_os.config.env import settings
from production_os.router.model_router import ModelRouter
from production_os.db.database import ProductionDatabase

class GrowthAgent:
    """Growth Agent: Platform-divergent packaging (YouTube ≠ Instagram), real telemetry analysis,
    and guaranteed persistence of packaging files to the project directory.
    Never fabricates sample numbers as live performance."""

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
        """
        Generates SEPARATE YouTube and Instagram packaging in one LLM call,
        then persists each as its own file. YouTube ≠ Instagram copy-paste.
        """
        prompt = (
            f"Generate SEPARATE platform-native packaging for topic: '{topic}'.\n"
            f"Hook: '{hook}'\nCTA: '{cta}'\nTwist: '{core_twist}'\n\n"
            f"YOUTUBE SHORTS packaging rules:\n"
            f"- 3 title variations: NO hashtags, ≤50 chars visible on mobile, front-load the scariest consequence.\n"
            f"- Description: 2-3 punchy sentences + bulleted choices + 3-5 niche tags at bottom only.\n"
            f"- Pinned comment: strong side in the debate (not neutral).\n"
            f"- Tags: list of 10-15 searchable terms.\n\n"
            f"INSTAGRAM REELS packaging rules (DIFFERENT from YouTube — rewrite, don't copy):\n"
            f"- 3 caption variations: first line ≤125 chars before '...more', written for IG voice.\n"
            f"- Hashtag block: 20-25 niche+broad mix, separate from caption text.\n"
            f"- Story sticker suggestion: poll or question sticker text.\n\n"
            f"Return strict JSON with keys:\n"
            f"'yt_titles' (list of 3), 'yt_description', 'yt_tags' (list), 'yt_pinned_comment',\n"
            f"'ig_captions' (list of 3, each starting with a hook ≤125 chars), 'ig_hashtags' (list), 'ig_story_sticker'."
        )
        res = self.router.execute_text_completion("growth_packaging_and_seo", prompt)
        
        raw_match = {}
        content = res.get("content", "")
        json_match = re.search(r"\{.*\}", content, re.DOTALL) if content else None
        if json_match:
            try:
                raw_match = json.loads(json_match.group(0))
            except Exception:
                pass

        clean_topic = topic.strip()

        # YouTube packaging (3 title variations)
        yt_titles = raw_match.get("yt_titles", [])
        if not yt_titles:
            yt_titles = [
                f"{clean_topic} — What happens next",
                f"What if {clean_topic}?",
                f"{clean_topic} 😱",
            ]
        # Strip hashtags from titles and enforce length
        yt_titles = [t.split("#")[0].strip()[:55] for t in yt_titles]
        yt_title = yt_titles[0]  # Primary title

        # Instagram packaging (3 caption variations — different from YouTube)
        ig_captions_raw = raw_match.get("ig_captions", [])
        if not ig_captions_raw:
            ig_captions_raw = [
                f"This changes everything about {clean_topic}. Here's what actually happens 👇",
                f"I had no idea {clean_topic} worked like this 😳",
                f"The science behind {clean_topic} will blow your mind 🧠",
            ]
        ig_captions = []
        for cap in ig_captions_raw:
            first_line = cap[:125] if len(cap) > 125 else cap
            ig_captions.append(first_line)

        ig_hashtags = raw_match.get("ig_hashtags", ["#ScienceFacts", "#WhatIf", "#Reels", "#LearnOnInstagram"])
        ig_story_sticker = raw_match.get("ig_story_sticker", f"Would you survive {clean_topic}?")

        packaging = {
            "youtube": {
                "title": yt_title,
                "title_variations": yt_titles,
                "description": raw_match.get("yt_description", f"{hook}\n\nWhat would YOU do?\n→ Fight it\n→ Run\n→ Freeze\n\nPick one 👇"),
                "tags": raw_match.get("yt_tags", ["what if", "science", "shorts", "educational"]),
                "pinned_comment": raw_match.get("yt_pinned_comment", "I know what I'd do. Change my mind 👇"),
            },
            "instagram": {
                "caption_primary": ig_captions[0] if ig_captions else f"The science of {clean_topic} 👇",
                "caption_variations": ig_captions,
                "hashtags": ig_hashtags,
                "story_sticker": ig_story_sticker,
                "note": "Instagram captions are independently written — not copied from YouTube.",
            },
            "llm_usage": {
                "provider": res.get("provider"),
                "model": res.get("model"),
                "tokens": res.get("total_tokens"),
                "cost_usd": res.get("cost_usd"),
            }
        }
        return packaging

    def persist_packaging(self, packaging: Dict[str, Any], project_dir: Path, run_id: str = "") -> Dict[str, str]:
        """
        Persists YouTube and Instagram packaging as separate files in the project output directory.
        Returns dict of {platform: verified_abs_path}.
        Verifies files exist after writing.
        """
        out_dir = project_dir / "out"
        out_dir.mkdir(parents=True, exist_ok=True)

        paths: Dict[str, str] = {}

        # YouTube packaging
        yt_path = out_dir / "seo_youtube.md"
        yt_pkg = packaging.get("youtube", {})
        yt_content = f"""# YouTube Shorts Packaging
**Run ID:** {run_id}

## Primary Title
{yt_pkg.get('title', '')}

## Title Variations
{chr(10).join(f'- {t}' for t in yt_pkg.get('title_variations', []))}

## Description
{yt_pkg.get('description', '')}

## Tags
{', '.join(yt_pkg.get('tags', []))}

## Pinned Comment
{yt_pkg.get('pinned_comment', '')}
"""
        yt_path.write_text(yt_content, encoding="utf-8")
        if yt_path.exists() and yt_path.stat().st_size > 0:
            paths["youtube"] = str(yt_path)

        # Instagram packaging
        ig_path = out_dir / "seo_instagram.md"
        ig_pkg = packaging.get("instagram", {})
        ig_content = f"""# Instagram Reels Packaging
**Run ID:** {run_id}

## Primary Caption (≤125 chars hook)
{ig_pkg.get('caption_primary', '')}

## Caption Variations
{chr(10).join(f'### Variation {i+1}{chr(10)}{c}' for i, c in enumerate(ig_pkg.get('caption_variations', [])))}

## Hashtags
{' '.join(ig_pkg.get('hashtags', []))}

## Story Sticker Text
{ig_pkg.get('story_sticker', '')}

> Note: {ig_pkg.get('note', '')}
"""
        ig_path.write_text(ig_content, encoding="utf-8")
        if ig_path.exists() and ig_path.stat().st_size > 0:
            paths["instagram"] = str(ig_path)

        # Combined legacy seo_packaging.md (for backwards compat)
        legacy_path = out_dir / "seo_packaging.md"
        combined = f"""# SEO Packaging — {run_id}

## YouTube
{yt_content}

---

## Instagram
{ig_content}
"""
        legacy_path.write_text(combined, encoding="utf-8")
        if legacy_path.exists() and legacy_path.stat().st_size > 0:
            paths["combined"] = str(legacy_path)

        return paths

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
