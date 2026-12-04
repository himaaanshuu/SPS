"""Prediction orchestration: ML + Fuzzy + Readiness + Explainability + Recommendations."""
from __future__ import annotations

import json

from ..fuzzy.engine import infer_comprehensive
from ..ml.predict import predict_proba, is_trained
from ..database.db import get_conn
from .result_extractor import analyze_academic_trajectory


def readiness_breakdown(p: dict) -> dict:
    academic = round(
        (p.get("cgpa", 8.0) / 10 * 0.5 + (p.get("tenth_pct", 85.0) + p.get("twelfth_pct", 85.0)) / 200 * 0.4 + max(0, 1 - p.get("backlogs", 0) / 4) * 0.1) * 100,
        1,
    )
    technical = round(
        (p.get("coding_score", 70.0) * 0.35 + p.get("dsa_proficiency", 70.0) * 0.35 + min(p.get("projects", 2), 6) / 6 * 100 * 0.2 + min(p.get("certifications", 1), 4) / 4 * 100 * 0.1),
        1,
    )
    aptitude = round(
        (p.get("quant_aptitude", 70.0) + p.get("logical_reasoning", 70.0) + p.get("verbal_ability", 70.0)) / 3,
        1,
    )
    communication = round(
        (p.get("communication", 70.0) * 0.6 + p.get("interview_readiness", 65.0) * 0.3 + p.get("extracurricular", 60.0) * 0.1),
        1,
    )
    experience = round(
        min(100.0, p.get("internship_months", 1) / 6 * 70 + min(p.get("projects", 2), 5) / 5 * 30),
        1,
    )
    return {
        "academic": academic,
        "technical": technical,
        "aptitude": aptitude,
        "communication": communication,
        "experience": experience,
    }


def build_signals_and_explanations(p: dict, breakdown: dict, fuzzy_res: dict) -> tuple[list[str], list[str], list[str]]:
    positive_signals = []
    risk_signals = []
    recommended_actions = []

    # Positive signals
    if p.get("cgpa", 0) >= 8.0:
        positive_signals.append(f"Strong academic standing with CGPA {p['cgpa']:.2f}")
    if (p.get("coding_score", 0) + p.get("dsa_proficiency", 0)) / 2 >= 75:
        positive_signals.append("Demonstrated high algorithmic problem-solving competency")
    if p.get("projects", 0) >= 3:
        positive_signals.append(f"Substantial hands-on portfolio ({p['projects']} completed engineering projects)")
    if p.get("internship_months", 0) >= 2:
        positive_signals.append(f"Real-world industry exposure ({p['internship_months']} months internship)")
    if p.get("backlogs", 0) == 0:
        positive_signals.append("Zero active backlogs — clears all eligibility filters")
    if not positive_signals:
        positive_signals.append("Balanced baseline profile ready for targeted elevation")

    # Risk signals & Actionable gaps
    if p.get("backlogs", 0) > 0:
        risk_signals.append(f"{p['backlogs']} active backlog(s) may restrict initial on-campus drive eligibility")
        recommended_actions.append("Prioritize backlog clearance examinations ahead of coding sprints")

    if p.get("dsa_proficiency", 0) < 70:
        risk_signals.append(f"DSA proficiency ({p.get('dsa_proficiency', 0):.0f}/100) below competitive threshold")
        recommended_actions.append("Complete 2 medium DSA problems daily focusing on Arrays, Trees, and DP")

    if p.get("communication", 0) < 70:
        risk_signals.append(f"Communication rating ({p.get('communication', 0):.0f}/100) presents interview round friction")
        recommended_actions.append("Conduct 2 weekly mock technical interviews and record project explanations")

    if p.get("projects", 0) < 2:
        risk_signals.append(f"Limited portfolio depth ({p.get('projects', 0)} project) — lacks full-stack proof of work")
        recommended_actions.append("Build and deploy an end-to-end full stack capstone application with live URL")

    if p.get("internship_months", 0) == 0:
        risk_signals.append("Zero formal internship experience on resume")
        recommended_actions.append("Apply to curated student internships and contribute to open-source repositories")

    apt_avg = (p.get("quant_aptitude", 70) + p.get("logical_reasoning", 70)) / 2
    if apt_avg < 65:
        risk_signals.append(f"Aptitude test score ({apt_avg:.0f}/100) risks elimination in Round 1 online assessments")
        recommended_actions.append("Practice 30 timed aptitude questions 3x weekly on IndiaBIX")

    if not risk_signals:
        risk_signals.append("Minor edge in system design and high-volume live contest speed")
        recommended_actions.append("Engage in weekly LeetCode virtual contests and system design case studies")

    if len(recommended_actions) < 3:
        recommended_actions.append("Refine resume using the Harvard Action-Verb format and LaTeX styling")

    return positive_signals[:4], risk_signals[:4], recommended_actions[:5]


def run_prediction(payload: dict, model: str = "neuro_fuzzy", student_id: str = "demo-student") -> dict:
    prob, model_used = predict_proba(payload, model)
    pct = round(prob * 100, 1)

    # Comprehensive Fuzzy Inference
    days_rem = payload.get("days_remaining", 93)
    trend = analyze_academic_trajectory(payload.get("sgpa_history") or [])["delta"]
    fuzzy = infer_comprehensive(
        cgpa=float(payload.get("cgpa", 8.0)),
        dsa=float(payload.get("dsa_proficiency", payload.get("coding_score", 70.0))),
        dev=float(payload.get("coding_score", 70.0)),
        comm=float(payload.get("communication", 70.0)),
        projects=float(payload.get("projects", 2)),
        aptitude=float((payload.get("quant_aptitude", 70) + payload.get("logical_reasoning", 70)) / 2),
        internship=float(payload.get("internship_months", 1)),
        time_days=float(days_rem),
        trend=float(trend),
    )

    breakdown = readiness_breakdown(payload)

    # Hybrid Neuro-Fuzzy Readiness Score
    readiness = round(0.55 * fuzzy["fuzzy_score"] + 0.45 * pct, 1)
    readiness = float(max(0.0, min(100.0, readiness)))

    if pct >= 70:
        status = "LIKELY TO BE PLACED"
    elif pct >= 45:
        status = "BORDERLINE"
    else:
        status = "NEEDS WORK"

    margin = abs(prob - 0.5)
    confidence = "High" if margin > 0.25 else ("Medium" if margin > 0.12 else "Low")

    positive_signals, risk_signals, recs = build_signals_and_explanations(payload, breakdown, fuzzy)

    # Preparation Stage
    prep_stage = fuzzy["recommended_priority"]
    if prep_stage == "INTERVIEW READY":
        stage_desc = "Final Preparation & Interview Polish"
    elif prep_stage == "SPRINT":
        stage_desc = "Placement Sprint & Speed Revision"
    elif prep_stage == "ACCELERATION":
        stage_desc = "Core Skill Elevation & Acceleration"
    else:
        stage_desc = "Foundational Competency Building"

    result = {
        "placement_probability": pct,
        "placement_status": status,
        "confidence": confidence,
        "readiness_score": readiness,
        "readiness_band": fuzzy["readiness_band"],
        "placement_risk": fuzzy["risk_label"],
        "current_stage": stage_desc,
        "days_remaining": days_rem,
        "breakdown": breakdown,
        "positive_signals": positive_signals,
        "risk_signals": risk_signals,
        "recommendations": recs,
        "primary_gap": fuzzy["detected_gap"],
        "fuzzy_explanation": fuzzy,
        "model_used": model_used + (" [demo-heuristic]" if not is_trained() else ""),
        "disclaimer": "This prediction is an intelligent statistical estimate based on trained academic models, not a causal guarantee.",
    }

    with get_conn() as conn:
        conn.execute(
            "INSERT INTO predictions (student_id, department, semester, cgpa, probability, readiness, status, payload) VALUES (?,?,?,?,?,?,?,?)",
            (
                student_id,
                payload.get("department", "CSE"),
                payload.get("semester", 6),
                payload.get("cgpa", 8.0),
                pct,
                readiness,
                status,
                json.dumps(payload),
            ),
        )

    return result
