"""Continuous Reassessment & Feedback Loop Service for PlacementIQ.

Computes changes in readiness, tracks progress deltas, and explains what changed.
"""
from __future__ import annotations

from ..fuzzy.engine import infer_comprehensive
from ..ml.predict import predict_proba
from .result_extractor import analyze_academic_trajectory


def recalculate_readiness(
    current_profile: dict,
    completed_dsa_count: int = 0,
    new_projects_count: int = 0,
    new_certifications_count: int = 0,
    mock_interview_completed: bool = False,
    aptitude_test_score: float | None = None,
) -> dict:
    """Calculates updated profile readiness and returns delta breakdown."""
    old_profile = dict(current_profile)
    updated_profile = dict(current_profile)

    # 1. Calculate factor increments
    delta_dsa = min(15.0, completed_dsa_count * 1.5)
    delta_projects = min(15.0, new_projects_count * 5.0)
    delta_certs = min(10.0, new_certifications_count * 3.0)
    delta_interview = 6.0 if mock_interview_completed else 0.0

    delta_apt = 0.0
    if aptitude_test_score is not None:
        delta_apt = max(-5.0, min(10.0, (aptitude_test_score - updated_profile.get("quant_aptitude", 70)) * 0.2))

    # Apply deltas to profile
    updated_profile["dsa_proficiency"] = min(100.0, updated_profile.get("dsa_proficiency", 70.0) + delta_dsa)
    updated_profile["coding_score"] = min(100.0, updated_profile.get("coding_score", 70.0) + delta_dsa * 0.7)
    updated_profile["projects"] = min(20, updated_profile.get("projects", 2) + new_projects_count)
    updated_profile["certifications"] = min(20, updated_profile.get("certifications", 1) + new_certifications_count)
    updated_profile["interview_readiness"] = min(100.0, updated_profile.get("interview_readiness", 65.0) + delta_interview)
    if delta_apt != 0:
        updated_profile["quant_aptitude"] = max(
            0.0, min(100.0, updated_profile.get("quant_aptitude", 70.0) + delta_apt)
        )

    # Evaluate old vs new
    old_prob, _ = predict_proba(old_profile, model="neuro_fuzzy")
    new_prob, _ = predict_proba(updated_profile, model="neuro_fuzzy")

    def fuzzy_score(profile: dict) -> float:
        trend = analyze_academic_trajectory(profile.get("sgpa_history") or [])["delta"]
        return infer_comprehensive(
            cgpa=float(profile.get("cgpa", 8.0)),
            dsa=float(profile.get("dsa_proficiency", 70.0)),
            dev=float(profile.get("coding_score", 70.0)),
            projects=float(profile.get("projects", 2)),
            comm=float(profile.get("communication", 70.0)),
            aptitude=float((profile.get("quant_aptitude", 70.0) + profile.get("logical_reasoning", 70.0)) / 2),
            internship=float(profile.get("internship_months", 1)),
            time_days=float(profile.get("days_remaining", 90)),
            trend=float(trend),
        )["fuzzy_score"]

    old_readiness = round(0.55 * fuzzy_score(old_profile) + 0.45 * (old_prob * 100), 1)
    new_readiness = round(0.55 * fuzzy_score(updated_profile) + 0.45 * (new_prob * 100), 1)
    readiness_delta = round(new_readiness - old_readiness, 1)

    what_changed = [
        {"metric": "DSA Proficiency", "delta": f"+{delta_dsa:.1f}", "impact": "Positive"},
        {"metric": "Project Portfolio", "delta": f"+{delta_projects:.1f}", "impact": "Positive"},
    ]
    if delta_interview > 0:
        what_changed.append({"metric": "Interview Readiness", "delta": f"+{delta_interview:.1f}", "impact": "Positive"})
    if delta_apt != 0:
        what_changed.append({"metric": "Aptitude Score", "delta": f"{delta_apt:+.1f}", "impact": "Positive" if delta_apt > 0 else "Neutral"})

    return {
        "old_readiness": old_readiness,
        "new_readiness": new_readiness,
        "readiness_delta": readiness_delta,
        "old_probability": round(old_prob * 100, 1),
        "new_probability": round(new_prob * 100, 1),
        "probability_delta": round((new_prob - old_prob) * 100, 1),
        "what_changed": what_changed,
        "updated_profile": updated_profile,
        "summary": (
            f"Your placement readiness {('increased' if readiness_delta > 0 else 'decreased' if readiness_delta < 0 else 'did not change')} "
            f"by {abs(readiness_delta)} points, from {old_readiness}% to {new_readiness}%."
        ),
    }
