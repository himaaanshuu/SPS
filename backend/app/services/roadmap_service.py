"""Adaptive, Time-Aware Roadmap Generation Service for PlacementIQ.

Dynamically adapts roadmap structure, weekly tasks, and focus intensity based on:
1. Days Remaining (180+ Foundation, 90 Acceleration, 30 Sprint, 7 Final Revision)
2. Fuzzy Urgency & Stage output
3. Detected Weaknesses & Target Career Role
"""
from __future__ import annotations

import math
from typing import Optional


def generate_adaptive_roadmap(
    days_remaining: int = 93,
    fuzzy_priority: str = "ACCELERATION",
    primary_gap: str = "DSA",
    target_role: str = "Software Engineer",
    dsa_proficiency: float = 65.0,
    dev_proficiency: float = 60.0,
    aptitude_score: float = 70.0,
    comm_score: float = 65.0,
) -> dict:
    """Generates dynamic multi-week structured placement preparation roadmap."""

    # 1. Determine timeline phase & total weeks
    if days_remaining <= 14:
        phase_name = "Final Revision Sprint"
        phase_desc = "High-urgency final sprint focusing on rapid revision, company cheat sheets, and behavioral mock interviews."
        weeks_count = max(1, math.ceil(days_remaining / 7))
    elif days_remaining <= 45:
        phase_name = "Placement Sprint Phase"
        phase_desc = "High-velocity preparation targeting highest-frequency interview patterns, company-specific rounds, and timed mock tests."
        weeks_count = min(4, max(2, math.ceil(days_remaining / 7)))
    elif days_remaining <= 100:
        phase_name = "Acceleration Phase"
        phase_desc = "Intensive skill elevation: deep algorithmic problem solving, production project polish, and weekly aptitude practice."
    else:
        phase_name = "Foundation & Mastery Phase"
        phase_desc = "Comprehensive mastery of algorithms, full-stack architecture, core computer science subjects, and portfolio engineering."

    weeks = []

    # Helper to construct tasks
    def make_task(task_id: str, title: str, category: str, time_est: str, description: str, platform: str = "") -> dict:
        return {
            "id": task_id,
            "title": title,
            "category": category,
            "time_estimate": time_est,
            "description": description,
            "platform": platform,
            "is_completed": False,
        }

    # Generate custom weekly plans based on phase
    if days_remaining <= 14:
        # Sprint mode: 1-2 weeks intensive
        weeks.append({
            "week_number": 1,
            "focus_title": "Core Review & High-Frequency Patterns",
            "milestone": "Revise 35 top DSA questions + 2 mock HR interviews",
            "tasks": [
                make_task("task-s1-1", "Blind 50 High-Frequency DSA Revision", "DSA", "90 min/day", "Revise Two Pointers, Sliding Window, Trees, and DP standard questions.", "LeetCode"),
                make_task("task-s1-2", "Core CS Flashcard Rapid Fire", "Core CS", "45 min/day", "OS process vs thread, virtual memory, DBMS ACID & indexing, SQL joins.", "PlacementIQ Docs"),
                make_task("task-s1-3", "STAR Story & Resume Walkthrough Drill", "Interview", "60 min", "Record a 3-minute self intro and STAR walkthrough for top 2 projects.", "Mock Recorder"),
                make_task("task-s1-4", "Speed Aptitude Diagnostic (30 questions)", "Aptitude", "45 min", "Time-speed-distance, work-rate, logical syllogisms under timed constraints.", "IndiaBIX"),
            ],
        })
        if weeks_count > 1:
            weeks.append({
                "week_number": 2,
                "focus_title": "Company-Specific rounds & Final Mock Interviews",
                "milestone": "Full simulated placement drive completed",
                "tasks": [
                    make_task("task-s2-1", "Past Company Placement Papers Analysis", "Company", "60 min/day", "Review previous year questions for your target recruiting firms.", "PlacementIQ"),
                    make_task("task-s2-2", "Live Technical Peer Mock Interview", "Interview", "60 min", "Solve 1 Medium live coding problem with speech narration.", "Peer / Mentor"),
                    make_task("task-s2-3", "HR & Behavioral Stress Questions Prep", "Communication", "45 min", "'Why this company?', 'Tell me about a conflict in a team project'.", "HR Prep"),
                ],
            })

    elif days_remaining <= 45:
        # 30-day Sprint mode
        weeks.append({
            "week_number": 1,
            "focus_title": "Arrays, Hashing & Two Pointers Rapid Mastery",
            "milestone": "Solve 15 LeetCode Mediums + 1 Timed Aptitude Test",
            "tasks": [
                make_task("task-m1-1", "Solve 8 Array & Two Pointer Problems", "DSA", "60 min/day", "Focus on Trapping Rain Water, 3Sum, Container With Most Water.", "LeetCode"),
                make_task("task-m1-2", "Quantitative Aptitude: Speed & Percentages", "Aptitude", "45 min/day", "Percentages, profit-loss, time & work formulas and shortcuts.", "IndiaBIX"),
                make_task("task-m1-3", "Resume Keyword Optimization", "Resume", "60 min", "Align resume bullets to action verbs and measurable performance metrics.", "Overleaf / LaTeX"),
            ],
        })
        weeks.append({
            "week_number": 2,
            "focus_title": "Linked Lists, Stacks, Queues & Core CS",
            "milestone": "Complete Linear Data Structures & DBMS Revision",
            "tasks": [
                make_task("task-m2-1", "Solve 6 Monotonic Stack & Queue Problems", "DSA", "60 min/day", "Daily Temperatures, Largest Rectangle in Histogram, Circular Queue.", "LeetCode"),
                make_task("task-m2-2", "DBMS Transactions, Locks & Normalization", "Core CS", "45 min/day", "ACID guarantees, B+ Trees vs Hash Indexing, 3NF vs BCNF.", "GeeksforGeeks"),
                make_task("task-m2-3", "Behavioral Mock Interview Simulation", "Interview", "45 min", "Structure project challenges using the STAR method.", "PlacementIQ"),
            ],
        })
        weeks.append({
            "week_number": 3,
            "focus_title": "Trees, BSTs, Heaps & Project Architecture",
            "milestone": "Tree Traversals Mastery + Project Demo Architecture Ready",
            "tasks": [
                make_task("task-m3-1", "Binary Tree Level Order & LCA Drills", "DSA", "60 min/day", "Solve Lowest Common Ancestor, Tree Right View, Diameter of Tree.", "LeetCode"),
                make_task("task-m3-2", "Prepare Project Deep-Dive Architecture Diagram", "Projects", "90 min", "Document data flow, schema design, latency bottlenecks of your best project.", "Figma / Excalidraw"),
                make_task("task-m3-3", "Logical Reasoning & Syllogism Tests", "Aptitude", "45 min/day", "Blood relations, seating arrangements, coding-decoding puzzles.", "PlacementIQ"),
            ],
        })
        weeks.append({
            "week_number": 4,
            "focus_title": "Graphs, Dynamic Programming & Final Placement Sprint",
            "milestone": "Final Readiness Checklist Cleared",
            "tasks": [
                make_task("task-m4-1", "Standard Graph BFS/DFS & 0/1 Knapsack DP", "DSA", "75 min/day", "Number of Islands, Course Schedule, Coin Change.", "LeetCode"),
                make_task("task-m4-2", "Full 2-Hour Mock Placement Drive", "Assessment", "120 min", "Section 1 Aptitude (45m) + Section 2 Coding (60m) + Feedback (15m).", "PlacementIQ Engine"),
                make_task("task-m4-3", "Final Company Dossier Review", "Strategy", "45 min", "Review hiring criteria, tech stacks, and rounds for upcoming companies.", "PlacementIQ"),
            ],
        })

    else:
        # 90+ days / 180+ days Foundation & Acceleration
        weeks.append({
            "week_number": 1,
            "focus_title": "Diagnostic Baseline & Programming Foundations",
            "milestone": "Establish baseline coding streaks and solve 12 fundamental problems",
            "tasks": [
                make_task("task-l1-1", "Diagnostic DSA Baseline Assessment", "DSA", "60 min", "Complete 5 problems evaluating Array, String, and Hashing fundamentals.", "LeetCode"),
                make_task("task-l1-2", "Setup Git & GitHub Commit Streak", "Development", "30 min", "Configure clean portfolio repository and commit daily problem solutions.", "GitHub"),
                make_task("task-l1-3", "Aptitude Baseline Diagnostic Test", "Aptitude", "45 min", "Establish quantitative baseline score across 30 standard questions.", "IndiaBIX"),
            ],
        })
        weeks.append({
            "week_number": 2,
            "focus_title": "Array Techniques, Hashing & String Algorithms",
            "milestone": "Complete Two Pointers & Sliding Window Patterns",
            "tasks": [
                make_task("task-l2-1", "Master Two Pointers & Sliding Window", "DSA", "60 min/day", "Solve 10 problems including Kadane's, 3Sum, Longest Substring.", "LeetCode"),
                make_task("task-l2-2", "SQL Joins, Aggregations & Subqueries", "Core CS", "45 min/day", "Write interactive queries on SQLZoo for multi-table relationships.", "SQLZoo"),
                make_task("task-l2-3", "Communication: English Speaking Drill", "Communication", "20 min/day", "Practice speaking technical concepts aloud for 10 minutes daily.", "Audio Recorder"),
            ],
        })
        weeks.append({
            "week_number": 3,
            "focus_title": "Linear Structures & Production Project Inception",
            "milestone": "Linked Lists, Stacks, Queues + Start Capstone Project",
            "tasks": [
                make_task("task-l3-1", "Linked List Manipulation & Cycle Detection", "DSA", "60 min/day", "Reverse List, Detect Cycle (Floyd's), Merge Two Sorted Lists.", "LeetCode"),
                make_task("task-l3-2", "Initiate Full-Stack Project MVP", "Projects", "90 min/day", f"Scaffold project aligned with {target_role} with database & authentication.", "Local IDE"),
                make_task("task-l3-3", "Aptitude: Time, Speed, Distance & Work", "Aptitude", "45 min/day", "Solve 25 timed quantitative problems.", "IndiaBIX"),
            ],
        })
        weeks.append({
            "week_number": 4,
            "focus_title": "Trees, Recursion & Project API Development",
            "milestone": "Binary Tree Traversals Mastered + Backend APIs Tested",
            "tasks": [
                make_task("task-l4-1", "Binary Tree DFS, BFS & Inversion", "DSA", "60 min/day", "Maximum Depth, Invert Tree, Same Tree, Level Order Traversal.", "LeetCode"),
                make_task("task-l4-2", "Ship REST / GraphQL API for Project", "Projects", "90 min/day", "Implement robust validation, error handling, and unit tests.", "Postman / GitHub"),
                make_task("task-l4-3", "Operating Systems Concurrency & Threads", "Core CS", "45 min/day", "Mutexes, semaphores, deadlock detection, CPU scheduling algorithms.", "OSTEP"),
            ],
        })
        weeks.append({
            "week_number": 5,
            "focus_title": "Binary Search Trees, Heaps & System Design Basics",
            "milestone": "BST Validations, Top K Heaps, and Frontend Integration",
            "tasks": [
                make_task("task-l5-1", "BST & Heap Pattern Problems", "DSA", "60 min/day", "Validate BST, Kth Largest in Stream, Top K Frequent Elements.", "LeetCode"),
                make_task("task-l5-2", "Deploy Project to Cloud Platform", "Projects", "60 min", "Deploy to Vercel/Render with live demo link and README architecture diagram.", "Vercel / AWS"),
                make_task("task-l5-3", "Logical Reasoning: Blood Relations & Seating", "Aptitude", "45 min/day", "Timed practice sets for logical deduction rounds.", "IndiaBIX"),
            ],
        })
        weeks.append({
            "week_number": 6,
            "focus_title": "Graphs, Dynamic Programming & Mock Interview Drills",
            "milestone": "BFS/DFS Islands, Knapsack DP & First Live Technical Mock",
            "tasks": [
                make_task("task-l6-1", "Graph Traversals & Connected Components", "DSA", "75 min/day", "Number of Islands, Rotting Oranges, Course Schedule.", "LeetCode"),
                make_task("task-l6-2", "Dynamic Programming Foundations", "DSA", "60 min/day", "Climbing Stairs, House Robber, Coin Change, Longest Common Subsequence.", "LeetCode"),
                make_task("task-l6-3", "Comprehensive 1-on-1 Mock Interview", "Interview", "60 min", "Live peer coding + system architecture explanation + HR answers.", "PlacementIQ Mock"),
            ],
        })

    if 15 <= days_remaining <= 45:
        weeks = weeks[:weeks_count]

    return {
        "phase_name": phase_name,
        "phase_description": phase_desc,
        "days_remaining": days_remaining,
        "fuzzy_priority": fuzzy_priority,
        "primary_gap": primary_gap,
        "target_role": target_role,
        "total_weeks": len(weeks),
        "weeks": weeks,
    }
