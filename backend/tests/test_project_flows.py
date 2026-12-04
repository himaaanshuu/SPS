import tempfile
import unittest
from pathlib import Path

from backend.app import database as database_module
from backend.app.main import (
    dsa_curriculum,
    get_profile,
    opportunities,
    predict,
    update_profile,
)
from backend.app.fuzzy.engine import infer_comprehensive
from backend.app.fuzzy.membership import trapmf, trimf
from backend.app.schemas.student import StudentProfile


class ProjectFlowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp_dir = tempfile.TemporaryDirectory()
        database_module.db.DB_PATH = str(Path(cls.temp_dir.name) / "placement.sqlite3")
        database_module.db.init_db()

    @classmethod
    def tearDownClass(cls):
        cls.temp_dir.cleanup()

    def test_profile_update_is_persisted_and_returned(self):
        profile = {
            "student_id": "test-student",
            "name": "Test Student",
            "cgpa": 8.1,
            "target_role": "Software Engineer",
        }

        result = update_profile(profile)

        self.assertTrue(result["ok"])
        self.assertEqual(get_profile()["student"], profile)

    def test_prediction_returns_explanation_and_persists_history(self):
        result = predict(StudentProfile(), model="neuro_fuzzy")

        self.assertGreaterEqual(result["readiness_score"], 0)
        self.assertLessEqual(result["readiness_score"], 100)
        self.assertIn("activated_rules", result["fuzzy_explanation"])
        with database_module.db.get_conn() as conn:
            count = conn.execute("SELECT COUNT(*) FROM predictions").fetchone()[0]
        self.assertEqual(count, 1)

    def test_weak_dsa_topics_are_flagged_for_recommendation(self):
        result = dsa_curriculum(weak_topics="Trees,Dynamic Programming")

        self.assertGreater(result["total"], 0)
        self.assertTrue(any(question["is_recommended"] for question in result["questions"]))
        self.assertTrue(all("is_completed" in question for question in result["questions"]))

    def test_opportunities_respect_minimum_cgpa(self):
        ineligible = opportunities(role="Software Engineer", cgpa=5.0)
        eligible = opportunities(role="Software Engineer", cgpa=8.0)

        self.assertEqual(ineligible["opportunities"], [])
        self.assertTrue(eligible["opportunities"])
        self.assertTrue(all(item["min_cgpa"] <= 8.0 for item in eligible["opportunities"]))

    def test_membership_functions_keep_shoulder_endpoints(self):
        self.assertEqual(trapmf(0, 0, 0, 5.5, 6.5), 1.0)
        self.assertEqual(trapmf(10, 7.8, 8.6, 10, 10), 1.0)
        self.assertEqual(trimf(5, 5, 5, 10), 1.0)

    def test_fuzzy_inference_is_bounded_for_extreme_profile(self):
        result = infer_comprehensive(cgpa=0, dsa=0, dev=0, projects=0, comm=0)

        self.assertGreaterEqual(result["fuzzy_score"], 0)
        self.assertLessEqual(result["fuzzy_score"], 100)
        self.assertTrue(result["activated_rules"])


if __name__ == "__main__":
    unittest.main()
