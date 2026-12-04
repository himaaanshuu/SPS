"""Pydantic schemas for PlacementIQ Adaptive Placement Intelligence System."""
from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field


class StudentProfile(BaseModel):
    # Academic
    cgpa: float = Field(default=8.4, ge=0.0, le=10.0, description="Current CGPA on a 10-point scale")
    tenth_pct: float = Field(default=88.0, ge=0.0, le=100.0)
    twelfth_pct: float = Field(default=85.0, ge=0.0, le=100.0)
    backlogs: int = Field(default=0, ge=0, le=15)
    department: Optional[str] = Field(default="Computer Science & Engineering")
    semester: Optional[int] = Field(default=6, ge=1, le=8)
    university: Optional[str] = Field(default="State Technical University")
    degree: Optional[str] = Field(default="B.Tech")
    sgpa_history: Optional[list[float]] = Field(default=[7.8, 8.0, 8.2, 8.35, 8.4, 8.65])

    # Technical & Coding
    coding_score: float = Field(default=76.0, ge=0.0, le=100.0)
    dsa_proficiency: float = Field(default=74.0, ge=0.0, le=100.0)
    projects: int = Field(default=3, ge=0, le=20)
    certifications: int = Field(default=2, ge=0, le=20)

    # Aptitude & Professional
    quant_aptitude: float = Field(default=82.0, ge=0.0, le=100.0)
    logical_reasoning: float = Field(default=80.0, ge=0.0, le=100.0)
    verbal_ability: float = Field(default=78.0, ge=0.0, le=100.0)
    communication: float = Field(default=72.0, ge=0.0, le=100.0)
    internship_months: int = Field(default=2, ge=0, le=36)
    interview_readiness: float = Field(default=70.0, ge=0.0, le=100.0)
    extracurricular: float = Field(default=65.0, ge=0.0, le=100.0)

    # Time & Career
    days_remaining: int = Field(default=93, ge=1, le=800, description="Days remaining until placements begin")
    target_role: Optional[str] = Field(default="Software Engineer")
    leetcode_username: Optional[str] = Field(default="aarav_codes")
    github_username: Optional[str] = Field(default="aarav-sharma")


class PredictResponse(BaseModel):
    placement_probability: float
    placement_status: Literal["LIKELY TO BE PLACED", "BORDERLINE", "NEEDS WORK"]
    confidence: Literal["High", "Medium", "Low"]
    readiness_score: float
    readiness_band: str
    placement_risk: str
    current_stage: str
    days_remaining: int
    breakdown: dict
    positive_signals: list[str]
    risk_signals: list[str]
    recommendations: list[str]
    primary_gap: str
    fuzzy_explanation: dict
    model_used: str
    disclaimer: str


class FuzzyEvaluateResponse(BaseModel):
    memberships: dict
    activated_rules: list[dict]
    fuzzy_score: float
    risk_label: Optional[str] = None
    recommended_priority: Optional[str] = None


class ModelMetricsResponse(BaseModel):
    trained: bool
    models: dict
    best_model: Optional[str] = None
    note: Optional[str] = None
    source: Optional[str] = None
    n_rows: Optional[int] = None


class RecalculateRequest(BaseModel):
    current_profile: dict
    completed_dsa_count: int = Field(default=0, ge=0, le=100)
    new_projects_count: int = Field(default=0, ge=0, le=20)
    new_certifications_count: int = Field(default=0, ge=0, le=20)
    mock_interview_completed: bool = False
    aptitude_test_score: Optional[float] = Field(default=None, ge=0.0, le=100.0)


class CodingProfileRequest(BaseModel):
    leetcode_username: Optional[str] = None
    github_username: Optional[str] = None
    codechef_username: Optional[str] = None
    hackerrank_username: Optional[str] = None
    manual_data: Optional[dict] = None
