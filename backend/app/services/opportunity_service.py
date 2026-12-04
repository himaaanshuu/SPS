"""Internship & Career Opportunity Recommendation Engine with OpportunityProvider abstraction."""
from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Optional


class OpportunityProvider(ABC):
    """Abstract Base Class for job/internship opportunity providers."""

    @abstractmethod
    def fetch_opportunities(
        self,
        target_role: Optional[str] = None,
        skills: Optional[list[str]] = None,
        min_cgpa: Optional[float] = None,
    ) -> list[dict]:
        """Fetches matched opportunities."""
        pass


class DemoOpportunityProvider(OpportunityProvider):
    """Clearly marked demo opportunity provider complying with academic honesty contract."""

    _DEMO_DATA: list[dict] = [
        {
            "id": "opp-1",
            "title": "Software Engineering Intern (Summer 2026)",
            "company": "Amazon",
            "role_type": "Software Engineer",
            "location": "Bengaluru / Hyderabad (Hybrid)",
            "stipend_or_salary": "₹80,000 / month",
            "min_cgpa": 7.5,
            "required_skills": ["DSA", "Java", "C++", "System Design"],
            "apply_url": "https://amazon.jobs",
            "provider": "Company Career Page [Demo Record]",
            "batch_eligibility": "2026 / 2027 Graduating Batch",
            "is_demo": True,
        },
        {
            "id": "opp-2",
            "title": "Full Stack Developer Intern",
            "company": "Razorpay",
            "role_type": "Full Stack Developer",
            "location": "Bengaluru (In-office)",
            "stipend_or_salary": "₹55,000 / month",
            "min_cgpa": 7.0,
            "required_skills": ["Web Development", "Python", "React", "SQL"],
            "apply_url": "https://razorpay.com/jobs",
            "provider": "Company Career Page [Demo Record]",
            "batch_eligibility": "Pre-final & Final Year",
            "is_demo": True,
        },
        {
            "id": "opp-3",
            "title": "Data Science & ML Intern",
            "company": "Fractal Analytics",
            "role_type": "Data Scientist",
            "location": "Mumbai / Gurugram (Remote)",
            "stipend_or_salary": "₹45,000 / month",
            "min_cgpa": 7.2,
            "required_skills": ["Data Science", "Machine Learning", "Python", "SQL"],
            "apply_url": "https://fractal.ai/careers",
            "provider": "Company Career Page [Demo Record]",
            "batch_eligibility": "B.Tech / M.Tech 2026",
            "is_demo": True,
        },
        {
            "id": "opp-4",
            "title": "Backend Engineering Intern",
            "company": "Swiggy",
            "role_type": "Backend Developer",
            "location": "Bengaluru (Hybrid)",
            "stipend_or_salary": "₹60,000 / month",
            "min_cgpa": 7.0,
            "required_skills": ["DSA", "Python", "DBMS", "OS"],
            "apply_url": "https://careers.swiggy.com",
            "provider": "Company Career Page [Demo Record]",
            "batch_eligibility": "2026 Batch",
            "is_demo": True,
        },
        {
            "id": "opp-5",
            "title": "Associate Software Engineer",
            "company": "TCS Digital / Ninja",
            "role_type": "Software Engineer",
            "location": "Pan-India",
            "stipend_or_salary": "₹7.0 - 9.0 LPA",
            "min_cgpa": 6.0,
            "required_skills": ["Aptitude", "DSA", "SQL", "Communication"],
            "apply_url": "https://www.tcs.com/careers",
            "provider": "National Qualifier Test [Demo Record]",
            "batch_eligibility": "All Engineering Streams 2026",
            "is_demo": True,
        },
        {
            "id": "opp-6",
            "title": "Frontend Engineering Intern",
            "company": "Postman",
            "role_type": "Frontend Developer",
            "location": "Bengaluru (Remote Friendly)",
            "stipend_or_salary": "₹65,000 / month",
            "min_cgpa": 7.0,
            "required_skills": ["Web Development", "TypeScript", "React"],
            "apply_url": "https://www.postman.com/company/careers/",
            "provider": "Company Career Page [Demo Record]",
            "batch_eligibility": "2026 Batch",
            "is_demo": True,
        },
    ]

    def fetch_opportunities(
        self,
        target_role: Optional[str] = None,
        skills: Optional[list[str]] = None,
        min_cgpa: Optional[float] = None,
    ) -> list[dict]:
        results = []
        user_skills_set = set(s.lower() for s in (skills or []))

        for opp in self._DEMO_DATA:
            if min_cgpa is not None and min_cgpa < opp["min_cgpa"]:
                continue

            # Calculate match score based on role & skill overlap
            score = 60
            if target_role and (target_role.lower() in opp["role_type"].lower() or opp["role_type"].lower() in target_role.lower()):
                score += 25

            opp_reqs = [r.lower() for r in opp["required_skills"]]
            matching_skills = [s for s in opp_reqs if any(us in s or s in us for us in user_skills_set)]
            if opp_reqs:
                skill_pct = len(matching_skills) / len(opp_reqs)
                score += int(skill_pct * 15)

            score = min(98, score)

            opp_result = dict(opp)
            opp_result["match_score"] = score
            opp_result["matching_skills"] = matching_skills
            results.append(opp_result)

        # Sort by match score descending
        results.sort(key=lambda x: x["match_score"], reverse=True)
        return results


# Provider Registry
DEFAULT_PROVIDER = DemoOpportunityProvider()


def get_opportunities(target_role: Optional[str] = None, skills: Optional[list[str]] = None, cgpa: Optional[float] = None) -> list[dict]:
    return DEFAULT_PROVIDER.fetch_opportunities(target_role=target_role, skills=skills, min_cgpa=cgpa)
