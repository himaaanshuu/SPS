"""Academic result-review sample fixture for PlacementIQ."""
from __future__ import annotations

import re
from typing import Optional


def analyze_academic_trajectory(sgpas: list[float]) -> dict:
    """Analyzes semester-by-semester SGPA progression to detect academic trajectory."""
    if not sgpas or len(sgpas) < 2:
        return {
            "trend": "STABLE",
            "delta": 0.0,
            "description": "Baseline established across initial terms.",
            "trajectory_points": [{"semester": f"Sem {i+1}", "sgpa": v} for i, v in enumerate(sgpas)],
        }

    first_half = sgpas[: len(sgpas) // 2]
    second_half = sgpas[len(sgpas) // 2 :]
    avg_first = sum(first_half) / len(first_half)
    avg_second = sum(second_half) / len(second_half)
    delta = round(avg_second - avg_first, 2)

    if delta >= 0.25:
        trend = "IMPROVING"
        desc = f"Strong upward academic momentum (+{delta:.2f} SGPA improvement over recent semesters)."
    elif delta <= -0.25:
        trend = "DECLINING"
        desc = f"Downward academic trend ({delta:.2f} drop over recent semesters). Attention needed on core theory."
    else:
        trend = "STABLE"
        desc = f"Consistent, steady academic performance (variance ±{abs(delta):.2f})."

    return {
        "trend": trend,
        "delta": delta,
        "description": desc,
        "trajectory_points": [{"semester": f"Sem {i+1}", "sgpa": round(v, 2)} for i, v in enumerate(sgpas)],
    }


def extract_result_document(
    filename: str,
    file_bytes: Optional[bytes] = None,
    mock_student_name: str = "Aarav Sharma",
) -> dict:
    """Returns editable sample result data for the review flow.

    This is a UI/demo fixture, not an OCR implementation. Uploaded document contents
    are not parsed; all returned academic values are sample data and require review.
    """
    # Sample realistic extracted subjects and grades
    demo_subjects = [
        {"code": "CS601", "name": "Design & Analysis of Algorithms", "credits": 4, "grade": "A+", "marks": 88},
        {"code": "CS602", "name": "Computer Networks & Protocols", "credits": 4, "grade": "A", "marks": 82},
        {"code": "CS603", "name": "Database Management Systems", "credits": 4, "grade": "O", "marks": 94},
        {"code": "CS604", "name": "Machine Learning & Soft Computing", "credits": 3, "grade": "A+", "marks": 89},
        {"code": "CS605", "name": "Software Engineering Lab", "credits": 2, "grade": "O", "marks": 95},
    ]

    extracted_sgpa = 8.65
    extracted_cgpa = 8.42
    extracted_backlogs = 0
    semester = 6

    # Calculate historical trajectory
    sample_sgpa_history = [7.8, 8.0, 8.2, 8.35, 8.4, extracted_sgpa]
    trajectory = analyze_academic_trajectory(sample_sgpa_history)

    return {
        "filename": filename,
        "extraction_status": "DEMO_SAMPLE_REQUIRES_REVIEW",
        "source": "demo_sample",
        "confidence_score": 0.0,
        "notice": "This build does not read or OCR the uploaded file. The values and courses shown are sample data; edit and verify every value before saving.",
        "extracted_data": {
            "student_name": mock_student_name,
            "semester": semester,
            "university": "State Technical University",
            "sgpa": extracted_sgpa,
            "cgpa": extracted_cgpa,
            "backlogs": extracted_backlogs,
            "subjects": demo_subjects,
            "sgpa_history": sample_sgpa_history,
            "trajectory": trajectory,
        },
    }
