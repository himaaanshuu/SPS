"""Triangular and trapezoidal membership functions for Soft Computing Neuro-Fuzzy engine."""
from __future__ import annotations


def trimf(x: float, a: float, b: float, c: float) -> float:
    """Triangular membership function."""
    if x < a or x > c:
        return 0.0
    if x == b or (x == a and a == b) or (x == c and b == c):
        return 1.0
    if x < b:
        return (x - a) / (b - a) if b != a else 0.0
    return (c - x) / (c - b) if c != b else 0.0


def trapmf(x: float, a: float, b: float, c: float, d: float) -> float:
    """Trapezoidal membership function."""
    if x < a or x > d:
        return 0.0
    if b <= x <= c:
        return 1.0
    if x < b:
        return (x - a) / (b - a) if b != a else 0.0
    return (d - x) / (d - c) if d != c else 0.0


# --- Linguistic Variables & Term Sets ---

CGPA_SETS = {
    "LOW": lambda x: trapmf(x, 0.0, 0.0, 5.5, 6.5),
    "MEDIUM": lambda x: trimf(x, 5.8, 7.2, 8.4),
    "HIGH": lambda x: trapmf(x, 7.8, 8.6, 10.0, 10.0),
}

DSA_SETS = {
    "WEAK": lambda x: trapmf(x, 0, 0, 35, 50),
    "AVERAGE": lambda x: trimf(x, 40, 62, 78),
    "STRONG": lambda x: trapmf(x, 72, 84, 100, 100),
}

DEV_SETS = {
    "BEGINNER": lambda x: trapmf(x, 0, 0, 35, 50),
    "INTERMEDIATE": lambda x: trimf(x, 42, 65, 80),
    "ADVANCED": lambda x: trapmf(x, 75, 85, 100, 100),
}

PROJECTS_SETS = {
    "WEAK": lambda x: trapmf(x, 0, 0, 1.0, 1.5),
    "MODERATE": lambda x: trimf(x, 1.2, 2.5, 4.0),
    "STRONG": lambda x: trapmf(x, 3.0, 4.0, 20.0, 20.0),
}

COMM_SETS = {
    "POOR": lambda x: trapmf(x, 0, 0, 35, 50),
    "AVERAGE": lambda x: trimf(x, 42, 65, 80),
    "GOOD": lambda x: trapmf(x, 72, 85, 100, 100),
}

APTITUDE_SETS = {
    "WEAK": lambda x: trapmf(x, 0, 0, 40, 52),
    "AVERAGE": lambda x: trimf(x, 45, 65, 80),
    "STRONG": lambda x: trapmf(x, 72, 84, 100, 100),
}

INTERNSHIP_SETS = {
    "NONE": lambda x: trapmf(x, 0, 0, 0.2, 0.8),
    "SOME": lambda x: trimf(x, 0.5, 2.0, 4.0),
    "STRONG": lambda x: trapmf(x, 3.0, 5.0, 36.0, 36.0),
}

TIME_SETS = {
    "CRITICAL": lambda x: trapmf(x, 0, 0, 10, 18),
    "SHORT": lambda x: trimf(x, 14, 30, 50),
    "MODERATE": lambda x: trimf(x, 45, 90, 135),
    "LONG": lambda x: trapmf(x, 110, 160, 400, 400),
}

TREND_SETS = {
    "DECLINING": lambda x: trapmf(x, -5.0, -5.0, -0.6, -0.1),
    "STABLE": lambda x: trimf(x, -0.25, 0.0, 0.35),
    "IMPROVING": lambda x: trapmf(x, 0.2, 0.6, 5.0, 5.0),
}

READINESS_SETS = {
    "VERY LOW": lambda x: trapmf(x, 0, 0, 15, 28),
    "LOW": lambda x: trimf(x, 20, 35, 50),
    "MODERATE": lambda x: trimf(x, 42, 60, 75),
    "HIGH": lambda x: trimf(x, 68, 80, 90),
    "VERY HIGH": lambda x: trapmf(x, 82, 92, 100, 100),
}

RISK_SETS = {
    "LOW": lambda x: trapmf(x, 0, 0, 18, 32),
    "MEDIUM": lambda x: trimf(x, 25, 48, 65),
    "HIGH": lambda x: trimf(x, 55, 75, 88),
    "CRITICAL": lambda x: trapmf(x, 80, 90, 100, 100),
}
