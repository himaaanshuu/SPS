"""FastAPI application: PlacementIQ Adaptive Placement Intelligence System.

Neuro-fuzzy soft computing placement prediction, adaptive roadmaps, and career intelligence.
"""
from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query, Body
from fastapi.middleware.cors import CORSMiddleware

from .schemas.student import (
    StudentProfile,
    PredictResponse,
    FuzzyEvaluateResponse,
    ModelMetricsResponse,
    RecalculateRequest,
    CodingProfileRequest,
)
from .services.prediction_service import run_prediction
from .fuzzy.engine import infer_comprehensive
from .fuzzy.ga_optimizer import run_sample_ga_optimization
from .services.roadmap_service import generate_adaptive_roadmap
from .services.dsa_service import get_curriculum
from .services.resource_service import get_recommended_resources
from .services.opportunity_service import get_opportunities
from .services.result_extractor import extract_result_document
from .services.coding_profile_service import analyze_coding_profiles
from .services.reassessment_service import recalculate_readiness
from .ml.train import train as train_models, load_metrics
from .ml.predict import is_trained
from .database.db import init_db, get_conn

app = FastAPI(
    title="PlacementIQ API",
    description="Adaptive Student Placement Readiness & Career Recommendation System Using Neuro-Fuzzy Soft Computing",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _startup():
    init_db()
    # Seed demo dataset file if missing (labeled synthetic).
    if not Path("data/placement_data.csv").exists():
        from .ml.dataset import generate_demo_dataset
        Path("data").mkdir(exist_ok=True)
        generate_demo_dataset().to_csv("data/placement_data.csv", index=False)


# --- 1. Health & Status ---

@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "PlacementIQ Intelligence Engine",
        "version": "2.0.0",
        "trained": is_trained(),
        "soft_computing": ["Mamdani Fuzzy Logic", "Multi-layer Perceptron (ANN)", "Genetic Algorithm Optimizer"],
    }


# --- 2. Auth Endpoints ---

@app.post("/api/auth/register")
def register(payload: dict = Body(...)):
    email = payload.get("email", "student@placementiq.edu")
    full_name = payload.get("full_name", "Aarav Sharma")
    return {
        "ok": True,
        "token": "demo-jwt-token-placementiq",
        "user": {"id": "stu-1", "email": email, "full_name": full_name},
        "message": "User registered successfully.",
    }


@app.post("/api/auth/login")
def login(payload: dict = Body(...)):
    email = payload.get("email", "student@placementiq.edu")
    return {
        "ok": True,
        "token": "demo-jwt-token-placementiq",
        "user": {"id": "stu-1", "email": email, "full_name": "Aarav Sharma"},
    }


# --- 3. Student Profile Endpoints ---

@app.get("/api/student/profile")
def get_profile():
    with get_conn() as conn:
        row = conn.execute(
            "SELECT profile_json FROM student_profiles WHERE profile_json IS NOT NULL ORDER BY updated_at DESC LIMIT 1"
        ).fetchone()
    if row and row["profile_json"]:
        return {"student": json.loads(row["profile_json"])}

    return {
        "student": {
            "id": "stu-1",
            "name": "Aarav Sharma",
            "university": "State Technical University",
            "degree": "B.Tech",
            "branch": "Computer Science & Engineering",
            "current_year": 3,
            "current_semester": 6,
            "days_remaining": 93,
            "placement_date": "2026-07-22",
            "target_roles": ["Software Engineer", "Full Stack Developer"],
            "academic": {
                "cgpa": 8.42,
                "tenth_pct": 88.5,
                "twelfth_pct": 85.0,
                "backlogs": 0,
                "sgpa_history": [7.8, 8.0, 8.2, 8.35, 8.4, 8.65],
                "trend": "IMPROVING",
            },
            "technical": {
                "coding_score": 76.0,
                "dsa_proficiency": 74.0,
                "projects": 3,
                "certifications": 2,
                "leetcode_username": "aarav_codes",
                "github_username": "aarav-sharma",
            },
            "aptitude": {
                "quant": 82.0,
                "logical": 80.0,
                "verbal": 78.0,
            },
            "professional": {
                "communication": 72.0,
                "internship_months": 2,
                "interview_readiness": 70.0,
                "extracurricular": 65.0,
            },
        }
    }


@app.put("/api/student/profile")
def update_profile(profile: dict = Body(...)):
    student_id = str(profile.get("student_id") or "demo-student")
    target_role = profile.get("target_role")
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO student_profiles (
                id, name, university, degree, branch, current_year,
                current_semester, days_remaining, placement_date,
                target_roles, profile_json, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(id) DO UPDATE SET
                name = excluded.name,
                university = excluded.university,
                degree = excluded.degree,
                branch = excluded.branch,
                current_year = excluded.current_year,
                current_semester = excluded.current_semester,
                days_remaining = excluded.days_remaining,
                placement_date = excluded.placement_date,
                target_roles = excluded.target_roles,
                profile_json = excluded.profile_json,
                updated_at = CURRENT_TIMESTAMP
            """,
            (
                student_id,
                profile.get("name"),
                profile.get("university"),
                profile.get("degree"),
                profile.get("branch"),
                profile.get("current_year"),
                profile.get("current_semester", profile.get("semester")),
                profile.get("days_remaining"),
                profile.get("placement_date"),
                json.dumps([target_role] if target_role else []),
                json.dumps(profile),
            ),
        )
    return {
        "ok": True,
        "message": "Student profile updated successfully.",
        "profile": profile,
    }


# --- 4. Result Upload & Extraction ---

@app.post("/api/student/result")
def upload_result(
    filename: str = Query(default="semester_6_grade_report.pdf"),
    mock_name: Optional[str] = Query(default="Aarav Sharma"),
):
    fname = Path(filename).name
    res = extract_result_document(filename=fname, mock_student_name=mock_name)
    return res


# --- 5. Coding Profile Integration ---

@app.post("/api/student/coding-profile")
def coding_profile(req: CodingProfileRequest):
    return analyze_coding_profiles(
        leetcode_user=req.leetcode_username,
        github_user=req.github_username,
        codechef_user=req.codechef_username,
        hackerrank_user=req.hackerrank_username,
        manual_data=req.manual_data,
    )


# --- 6. AI & Soft Computing Predictions ---

@app.post("/api/predict", response_model=PredictResponse)
def predict(profile: StudentProfile, model: str = Query(default="neuro_fuzzy")):
    try:
        return run_prediction(profile.model_dump(), model=model)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction couldn't be completed: {exc}")


@app.post("/api/fuzzy/analyze")
def fuzzy_analyze(profile: StudentProfile):
    from .services.result_extractor import analyze_academic_trajectory

    trend = analyze_academic_trajectory(profile.sgpa_history or [])["delta"]
    return infer_comprehensive(
        cgpa=float(profile.cgpa),
        dsa=float(profile.dsa_proficiency),
        dev=float(profile.coding_score),
        projects=float(profile.projects),
        comm=float(profile.communication),
        aptitude=float((profile.quant_aptitude + profile.logical_reasoning) / 2),
        internship=float(profile.internship_months),
        time_days=float(profile.days_remaining),
        trend=float(trend),
    )


# Legacy alias
@app.post("/api/fuzzy-evaluate")
def fuzzy_evaluate_legacy(profile: StudentProfile):
    return fuzzy_analyze(profile)


# --- 7. Continuous Reassessment ---

@app.post("/api/readiness/recalculate")
def recalculate(req: RecalculateRequest):
    res = recalculate_readiness(
        current_profile=req.current_profile,
        completed_dsa_count=req.completed_dsa_count,
        new_projects_count=req.new_projects_count,
        new_certifications_count=req.new_certifications_count,
        mock_interview_completed=req.mock_interview_completed,
        aptitude_test_score=req.aptitude_test_score,
    )
    return res


@app.get("/api/readiness/history")
def readiness_history():
    return {
        "history": [
            {"date": "2026-02-15", "readiness": 68.0, "probability": 71.2, "action": "Initial Diagnostic Assessment"},
            {"date": "2026-03-01", "readiness": 72.4, "probability": 75.0, "action": "Completed 18 Array & String Problems"},
            {"date": "2026-03-20", "readiness": 77.0, "probability": 80.5, "action": "Shipped Full-Stack Capstone Project"},
            {"date": "2026-04-10", "readiness": 82.0, "probability": 84.7, "action": "Completed Tree Series + Mock Interview"},
        ]
    }


# --- 8. Adaptive Roadmap & Curriculum ---

@app.get("/api/roadmap")
def get_roadmap(
    days: int = Query(default=93, ge=1, le=800),
    role: str = Query(default="Software Engineer"),
    gap: str = Query(default="DSA"),
):
    return generate_adaptive_roadmap(
        days_remaining=days,
        primary_gap=gap,
        target_role=role,
    )


@app.get("/api/dsa/curriculum")
def dsa_curriculum(topic: Optional[str] = None, weak_topics: Optional[str] = None):
    weaks = [w.strip() for w in weak_topics.split(",")] if weak_topics else None
    questions = get_curriculum(topic=topic, weak_topics=weaks)
    return {"total": len(questions), "questions": questions}


@app.get("/api/resources")
def resources(gaps: Optional[str] = None):
    gap_list = [g.strip() for g in gaps.split(",")] if gaps else None
    return {"resources": get_recommended_resources(gap_list)}


@app.get("/api/opportunities")
def opportunities(role: Optional[str] = None, cgpa: Optional[float] = Query(default=None, ge=0.0, le=10.0)):
    return {"opportunities": get_opportunities(target_role=role, cgpa=cgpa)}


# --- 9. Analytics & Model Intelligence ---

@app.get("/api/model/metrics", response_model=ModelMetricsResponse)
def metrics():
    return load_metrics()


@app.get("/api/model/explanation")
def model_explanation():
    return {
        "ann_architecture": {
            "input_dim": 15,
            "layers": [
                {"name": "Input Layer", "units": 15, "activation": "Identity"},
                {"name": "Dense 1", "units": 32, "activation": "ReLU", "dropout": 0.2},
                {"name": "Dense 2", "units": 16, "activation": "ReLU"},
                {"name": "Dense 3", "units": 8, "activation": "ReLU"},
                {"name": "Output Layer", "units": 1, "activation": "Sigmoid"},
            ],
            "optimizer": "Adam (lr=0.001)",
            "loss_function": "Binary Cross-Entropy",
        },
        "fuzzy_variables": [
            {"variable": "CGPA", "terms": ["LOW", "MEDIUM", "HIGH"], "scale": "0 - 10"},
            {"variable": "DSA", "terms": ["WEAK", "AVERAGE", "STRONG"], "scale": "0 - 100"},
            {"variable": "Development", "terms": ["BEGINNER", "INTERMEDIATE", "ADVANCED"], "scale": "0 - 100"},
            {"variable": "Projects", "terms": ["WEAK", "MODERATE", "STRONG"], "scale": "0 - 20"},
            {"variable": "Communication", "terms": ["POOR", "AVERAGE", "GOOD"], "scale": "0 - 100"},
            {"variable": "Aptitude", "terms": ["WEAK", "AVERAGE", "STRONG"], "scale": "0 - 100"},
            {"variable": "Internship", "terms": ["NONE", "SOME", "STRONG"], "scale": "0 - 36 months"},
            {"variable": "Time Remaining", "terms": ["CRITICAL", "SHORT", "MODERATE", "LONG"], "scale": "0 - 365 days"},
            {"variable": "Academic Trend", "terms": ["DECLINING", "STABLE", "IMPROVING"], "scale": "SGPA delta"},
        ],
        "hybrid_model": {
            "readiness_formula": "Readiness = 0.55 × comprehensive_fuzzy_score + 0.45 × selected_placement_probability",
            "trained_neuro_fuzzy_probability": "0.55 × random_forest_probability + 0.45 × three_input_fuzzy_score",
            "untrained_fallback": "A labeled heuristic is used when local model artifacts are unavailable.",
            "explainability": "Comprehensive Mamdani rule firings are returned separately from the trained classifier or heuristic probability.",
        },
    }


@app.get("/api/model/ga-optimization")
def ga_optimization():
    return run_sample_ga_optimization()


@app.post("/api/train")
def train(csv_path: str | None = None):
    try:
        return train_models(csv_path)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/api/analytics")
def analytics():
    path = Path("data/placement_data.csv")
    if not path.exists():
        raise HTTPException(status_code=404, detail="No dataset yet — run POST /api/train first.")
    import pandas as pd
    df = pd.read_csv(path)
    placed = int((df["placed"] == 1).sum())
    return {
        "total_students": len(df),
        "placement_rate": round(placed / len(df) * 100, 1),
        "avg_cgpa": round(float(df["cgpa"].mean()), 2),
        "avg_coding": round(float(df["coding_score"].mean()), 1),
        "synthetic": True,
        "cgpa_bins": df.groupby(pd.cut(df["cgpa"], bins=[0, 6, 7, 8, 9, 10]).astype(str))["placed"].mean().round(3).to_dict(),
        "internship_effect": df.groupby((df["internship_months"] > 0).astype(str))["placed"].mean().round(3).to_dict(),
        "projects_effect": df.groupby("projects")["placed"].mean().round(3).to_dict(),
        "probability_hint": "Run predictions per student for individual distributions.",
    }


@app.get("/api/predictions")
def predictions(limit: int = Query(default=50, ge=1, le=500)):
    try:
        with get_conn() as conn:
            rows = conn.execute(
                "SELECT id, student_id, department, semester, cgpa, probability, readiness, status, created_at FROM predictions ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return {"predictions": [dict(r) for r in rows]}
    except sqlite3.Error as exc:
        raise HTTPException(status_code=500, detail=str(exc))
