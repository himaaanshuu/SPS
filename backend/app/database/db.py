"""SQLite Relational Persistence Layer for PlacementIQ (PostgreSQL migration friendly)."""
from __future__ import annotations

import os
import sqlite3
from pathlib import Path

DB_PATH = os.getenv("DATABASE_URL", "sqlite:///./placement.db").replace("sqlite:///", "")


def get_conn() -> sqlite3.Connection:
    Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_conn() as conn:
        # 1. Users
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE,
                full_name TEXT,
                password_hash TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 2. Student Profiles
        conn.execute("""
            CREATE TABLE IF NOT EXISTS student_profiles (
                id TEXT PRIMARY KEY,
                user_id TEXT,
                name TEXT,
                university TEXT,
                degree TEXT,
                branch TEXT,
                current_year INTEGER,
                current_semester INTEGER,
                days_remaining INTEGER,
                placement_date TEXT,
                target_roles TEXT,
                profile_json TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        profile_columns = {
            row["name"] for row in conn.execute("PRAGMA table_info(student_profiles)").fetchall()
        }
        if "profile_json" not in profile_columns:
            conn.execute("ALTER TABLE student_profiles ADD COLUMN profile_json TEXT")

        # 3. Academic Records
        conn.execute("""
            CREATE TABLE IF NOT EXISTS academic_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT,
                tenth_pct REAL,
                twelfth_pct REAL,
                cgpa REAL,
                sgpa_history_json TEXT,
                backlogs INTEGER,
                result_filename TEXT,
                extracted_data_json TEXT,
                trajectory_trend TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 4. Coding Profiles
        conn.execute("""
            CREATE TABLE IF NOT EXISTS coding_profiles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT,
                leetcode_username TEXT,
                github_username TEXT,
                codechef_username TEXT,
                hackerrank_username TEXT,
                total_solved INTEGER,
                medium_solved INTEGER,
                hard_solved INTEGER,
                github_repos INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 5. Predictions & History
        conn.execute("""
            CREATE TABLE IF NOT EXISTS predictions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT,
                department TEXT,
                semester INTEGER,
                cgpa REAL,
                probability REAL,
                readiness REAL,
                status TEXT,
                payload TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 6. Roadmaps & Tasks
        conn.execute("""
            CREATE TABLE IF NOT EXISTS roadmaps (
                id TEXT PRIMARY KEY,
                student_id TEXT,
                phase_name TEXT,
                days_remaining INTEGER,
                total_weeks INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS roadmap_tasks (
                id TEXT PRIMARY KEY,
                roadmap_id TEXT,
                week_number INTEGER,
                category TEXT,
                title TEXT,
                description TEXT,
                time_estimate TEXT,
                is_completed INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 7. Progress & Reassessment Deltas
        conn.execute("""
            CREATE TABLE IF NOT EXISTS progress (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT,
                old_readiness REAL,
                new_readiness REAL,
                delta_readiness REAL,
                what_changed_json TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Legacy students table compatibility
        conn.execute("""
            CREATE TABLE IF NOT EXISTS students (
                id TEXT PRIMARY KEY,
                name TEXT,
                department TEXT,
                semester INTEGER,
                cgpa REAL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
