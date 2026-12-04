"""Mamdani-style Fuzzy Inference System with Centroid Defuzzification for PlacementIQ.

Soft Computing Engine evaluating 9 linguistic dimensions:
- CGPA (LOW, MEDIUM, HIGH)
- DSA (WEAK, AVERAGE, STRONG)
- Development (BEGINNER, INTERMEDIATE, ADVANCED)
- Projects (WEAK, MODERATE, STRONG)
- Communication (POOR, AVERAGE, GOOD)
- Aptitude (WEAK, AVERAGE, STRONG)
- Internship (NONE, SOME, STRONG)
- Time Remaining (CRITICAL, SHORT, MODERATE, LONG)
- Academic Trend (DECLINING, STABLE, IMPROVING)

Defuzzified Consequent Outputs:
- Placement Readiness (0 - 100)
- Placement Risk (LOW, MEDIUM, HIGH, CRITICAL)
- Preparation Stage / Priority (FOUNDATION, ACCELERATION, SPRINT, INTERVIEW READY)
"""
from __future__ import annotations

import numpy as np

from .membership import (
    CGPA_SETS,
    DSA_SETS,
    DEV_SETS,
    PROJECTS_SETS,
    COMM_SETS,
    APTITUDE_SETS,
    INTERNSHIP_SETS,
    TIME_SETS,
    TREND_SETS,
    READINESS_SETS,
    RISK_SETS,
)
from .rules import RULES

UNIVERSE = np.linspace(0, 100, 201)


def fuzzify_all(
    cgpa: float,
    dsa: float,
    dev: float = 65.0,
    projects: float = 2.0,
    comm: float = 70.0,
    aptitude: float = 70.0,
    internship: float = 1.0,
    time_days: float = 90.0,
    trend: float = 0.2,
) -> dict:
    """Computes degree of membership for each linguistic variable."""
    return {
        "cgpa": {k: round(float(fn(cgpa)), 4) for k, fn in CGPA_SETS.items()},
        "dsa": {k: round(float(fn(dsa)), 4) for k, fn in DSA_SETS.items()},
        "dev": {k: round(float(fn(dev)), 4) for k, fn in DEV_SETS.items()},
        "projects": {k: round(float(fn(projects)), 4) for k, fn in PROJECTS_SETS.items()},
        "comm": {k: round(float(fn(comm)), 4) for k, fn in COMM_SETS.items()},
        "aptitude": {k: round(float(fn(aptitude)), 4) for k, fn in APTITUDE_SETS.items()},
        "internship": {k: round(float(fn(internship)), 4) for k, fn in INTERNSHIP_SETS.items()},
        "time": {k: round(float(fn(time_days)), 4) for k, fn in TIME_SETS.items()},
        "trend": {k: round(float(fn(trend)), 4) for k, fn in TREND_SETS.items()},
    }


def _readiness_consequent(label: str):
    return READINESS_SETS[label]


def _risk_consequent(label: str):
    return RISK_SETS[label]


def infer_comprehensive(
    cgpa: float,
    dsa: float,
    dev: float = 65.0,
    projects: float = 2.0,
    comm: float = 70.0,
    aptitude: float = 70.0,
    internship: float = 1.0,
    time_days: float = 90.0,
    trend: float = 0.2,
) -> dict:
    """Executes Mamdani inference, evaluates firing strengths, and defuzzifies."""
    memberships = fuzzify_all(
        cgpa=cgpa,
        dsa=dsa,
        dev=dev,
        projects=projects,
        comm=comm,
        aptitude=aptitude,
        internship=internship,
        time_days=time_days,
        trend=trend,
    )

    aggregated_readiness = np.zeros_like(UNIVERSE, dtype=float)
    aggregated_risk = np.zeros_like(UNIVERSE, dtype=float)
    activated: list[dict] = []

    priority_votes: dict[str, float] = {
        "FOUNDATION": 0.0,
        "ACCELERATION": 0.0,
        "SPRINT": 0.0,
        "INTERVIEW READY": 0.0,
    }
    primary_gaps: list[tuple[str, float]] = []

    for rule in RULES:
        antecedent = rule["if"]
        # Calculate t-norm (minimum) across all specified antecedents in rule
        strengths = []
        for var_name, term in antecedent.items():
            if var_name in memberships and term in memberships[var_name]:
                strengths.append(memberships[var_name][term])
            else:
                strengths.append(0.5)

        rule_firing = min(strengths) if strengths else 0.0
        weighted_strength = rule_firing * rule["weight"]

        if weighted_strength > 0.01:
            # Aggregate readiness
            read_fn = _readiness_consequent(rule["then_readiness"])
            read_curve = np.array([read_fn(x) for x in UNIVERSE])
            aggregated_readiness = np.maximum(aggregated_readiness, np.minimum(read_curve, weighted_strength))

            # Aggregate risk
            risk_fn = _risk_consequent(rule["then_risk"])
            risk_curve = np.array([risk_fn(x) for x in UNIVERSE])
            aggregated_risk = np.maximum(aggregated_risk, np.minimum(risk_curve, weighted_strength))

            priority = rule.get("priority", "ACCELERATION")
            priority_votes[priority] = priority_votes.get(priority, 0.0) + weighted_strength

            gap = rule.get("primary_gap", "General")
            if gap != "NONE":
                primary_gaps.append((gap, weighted_strength))

            activated.append({
                "rule_id": rule["id"],
                "rule_name": rule["name"],
                "antecedent": antecedent,
                "readiness_consequent": rule["then_readiness"],
                "risk_consequent": rule["then_risk"],
                "priority": rule["priority"],
                "firing_strength": round(float(weighted_strength), 4),
            })

    # Centroid Defuzzification for Placement Readiness
    if aggregated_readiness.sum() == 0:
        # Fallback weighted heuristic
        readiness_score = float(np.clip(
            0.30 * (cgpa * 10) +
            0.25 * dsa +
            0.15 * dev +
            0.15 * comm +
            0.15 * aptitude,
            0,
            100,
        ))
    else:
        readiness_score = float(np.sum(UNIVERSE * aggregated_readiness) / np.sum(aggregated_readiness))

    # Centroid Defuzzification for Placement Risk
    if aggregated_risk.sum() == 0:
        risk_score = 35.0
    else:
        risk_score = float(np.sum(UNIVERSE * aggregated_risk) / np.sum(aggregated_risk))

    # Map Risk Score to Linguistic Class
    if risk_score >= 70:
        risk_label = "CRITICAL"
    elif risk_score >= 50:
        risk_label = "HIGH"
    elif risk_score >= 30:
        risk_label = "MEDIUM"
    else:
        risk_label = "LOW"

    # Map Readiness to Linguistic Band
    if readiness_score >= 80:
        readiness_band = "VERY HIGH"
    elif readiness_score >= 65:
        readiness_band = "HIGH"
    elif readiness_score >= 45:
        readiness_band = "MODERATE"
    elif readiness_score >= 25:
        readiness_band = "LOW"
    else:
        readiness_band = "VERY LOW"

    # Determine recommended stage / priority from max votes
    recommended_priority = max(priority_votes.items(), key=lambda kv: kv[1])[0]
    if priority_votes[recommended_priority] == 0:
        if time_days <= 21:
            recommended_priority = "SPRINT"
        elif time_days <= 60:
            recommended_priority = "ACCELERATION"
        else:
            recommended_priority = "FOUNDATION"

    # Sort activated rules
    activated.sort(key=lambda r: r["firing_strength"], reverse=True)

    # Primary gap detection
    primary_gaps.sort(key=lambda g: g[1], reverse=True)
    detected_gap = primary_gaps[0][0] if primary_gaps else ("DSA" if dsa < 70 else "Communication")

    return {
        "memberships": memberships,
        "activated_rules": activated[:8],
        "fuzzy_score": round(readiness_score, 2),
        "readiness_band": readiness_band,
        "risk_label": risk_label,
        "risk_score": round(risk_score, 2),
        "recommended_priority": recommended_priority,
        "detected_gap": detected_gap,
    }


def infer(cgpa: float, coding: float, communication: float) -> dict:
    """Backwards-compatible interface."""
    res = infer_comprehensive(cgpa=cgpa, dsa=coding, comm=communication)
    return {
        "memberships": res["memberships"],
        "activated_rules": res["activated_rules"],
        "fuzzy_score": res["fuzzy_score"],
        "risk_label": res["risk_label"],
        "recommended_priority": res["recommended_priority"],
    }
