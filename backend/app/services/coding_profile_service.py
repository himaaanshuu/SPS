"""Coding Platform Analysis Service for LeetCode, GitHub, CodeChef, HackerRank."""
from __future__ import annotations

import json
from typing import Optional


def analyze_coding_profiles(
    leetcode_user: Optional[str] = None,
    github_user: Optional[str] = None,
    codechef_user: Optional[str] = None,
    hackerrank_user: Optional[str] = None,
    manual_data: Optional[dict] = None,
) -> dict:
    """Returns demo metrics or supplied manual values; no platform APIs are called."""

    # Defaults / fallback
    dsa_metrics = {
        "platform": "LeetCode / Multi-Platform",
        "username": leetcode_user or "aarav_codes",
        "total_solved": 218,
        "easy_solved": 82,
        "medium_solved": 114,
        "hard_solved": 22,
        "contest_rating": 1640,
        "active_days_last_60": 42,
        "consistency_score": 78,
        "topic_coverage": {
            "Arrays": 88,
            "Strings": 84,
            "Hashing": 80,
            "Two Pointers": 75,
            "Linked Lists": 72,
            "Trees": 64,
            "Graphs": 52,
            "Dynamic Programming": 48,
        },
    }

    github_metrics = {
        "username": github_user or "aarav-sharma",
        "public_repos": 14,
        "stars_received": 18,
        "primary_languages": ["TypeScript", "Python", "C++", "SQL"],
        "recent_commits_30d": 38,
        "pinned_projects": [
            {"name": "placement-iq", "tech": "React, Python, FastAPI", "stars": 12},
            {"name": "distributed-task-queue", "tech": "Go, Redis", "stars": 6},
        ],
        "project_frequency_rating": "Active",
    }

    if manual_data:
        if "total_solved" in manual_data:
            dsa_metrics["total_solved"] = int(manual_data["total_solved"])
        if "medium_solved" in manual_data:
            dsa_metrics["medium_solved"] = int(manual_data["medium_solved"])
        if "hard_solved" in manual_data:
            dsa_metrics["hard_solved"] = int(manual_data["hard_solved"])
        if "public_repos" in manual_data:
            github_metrics["public_repos"] = int(manual_data["public_repos"])

    # Feature engineering for placement prediction
    dsa_composite = min(100.0, (dsa_metrics["medium_solved"] * 0.5 + dsa_metrics["hard_solved"] * 1.5 + dsa_metrics["easy_solved"] * 0.15))
    coding_activity_score = min(100.0, (dsa_metrics["active_days_last_60"] / 60 * 60 + min(github_metrics["recent_commits_30d"], 50) / 50 * 40))

    return {
        "leetcode": dsa_metrics,
        "github": github_metrics,
        "codechef": {"username": codechef_user or "None", "rating": 1520 if codechef_user else 0},
        "hackerrank": {"username": hackerrank_user or "None", "badges": ["5 Star Problem Solving"] if hackerrank_user else []},
        "computed_dsa_score": round(dsa_composite, 1),
        "computed_activity_score": round(coding_activity_score, 1),
        "source": "demo_or_manual",
    }
