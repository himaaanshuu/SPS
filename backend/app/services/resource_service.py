"""Skill-mapped learning resources for PlacementIQ."""
from __future__ import annotations

CURATED_RESOURCES: list[dict] = [
    # DSA
    {
        "id": "res-1",
        "skill": "DSA",
        "topic": "Arrays & Hashing",
        "level": "Beginner",
        "type": "Tutorial & Video",
        "title": "NeetCode 150 - Arrays & Hashing Core Patterns",
        "provider": "NeetCode.io",
        "url": "https://neetcode.io/practice",
        "description": "Complete breakdown of hash map lookups, frequency counting, and two-sum techniques with visual code walkthroughs."
    },
    {
        "id": "res-2",
        "skill": "DSA",
        "topic": "Trees & Binary Search Trees",
        "level": "Intermediate",
        "type": "Course",
        "title": "Striver's A2Z DSA Sheet - Complete Binary Tree Series",
        "provider": "TakeUForward",
        "url": "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/",
        "description": "Systematic coverage of tree traversals (pre/in/post order), maximum depth, diameter, and LCA with animated diagrams."
    },
    {
        "id": "res-3",
        "skill": "DSA",
        "topic": "Dynamic Programming",
        "level": "Advanced",
        "type": "Book / Notes",
        "title": "CSES Dynamic Programming & Memoization Patterns",
        "provider": "CSES.fi",
        "url": "https://cses.fi/problemset/list/",
        "description": "Exhaustive standard DP problem set covering 0/1 knapsack, longest common subsequence, and coin change."
    },
    {
        "id": "res-4",
        "skill": "DSA",
        "topic": "Graphs & Algorithms",
        "level": "Intermediate",
        "type": "YouTube",
        "title": "Graph Theory Algorithms & BFS/DFS/Dijkstra",
        "provider": "WilliamFiset / YouTube",
        "url": "https://www.youtube.com/playlist?list=PLDV1Zeh2NRsDGO4--qE8yH72HFL1Km93P",
        "description": "Topological sort, shortest path algorithms, minimum spanning trees, and disjoint-set union illustrated clearly."
    },

    # Core CS: DBMS & SQL
    {
        "id": "res-5",
        "skill": "SQL",
        "topic": "Joins, Subqueries & Aggregations",
        "level": "Intermediate",
        "type": "Practice Platform",
        "title": "SQLZoo Interactive SQL Drills",
        "provider": "SQLZoo",
        "url": "https://sqlzoo.net/",
        "description": "Interactive browser exercises for INNER/LEFT/FULL OUTER joins, GROUP BY, HAVING, and window functions."
    },
    {
        "id": "res-6",
        "skill": "DBMS",
        "topic": "Normalization & ACID Transactions",
        "level": "Beginner",
        "type": "Documentation",
        "title": "GeeksforGeeks DBMS Complete Placement Notes",
        "provider": "GeeksforGeeks",
        "url": "https://www.geeksforgeeks.org/dbms/",
        "description": "1NF, 2NF, 3NF, BCNF decomposition examples, indexing (B-Tree/B+ Tree), and concurrency control."
    },

    # Core CS: OS & Networks
    {
        "id": "res-7",
        "skill": "OS",
        "topic": "Process Scheduling, Deadlocks & Memory Management",
        "level": "Intermediate",
        "type": "Articles",
        "title": "Operating Systems: Three Easy Pieces (OSTEP)",
        "provider": "Arpaci-Dusseau / UW Madison",
        "url": "https://pages.cs.wisc.edu/~remzi/OSTEP/",
        "description": "Virtualization, concurrency, and persistence explained with deep engineering clarity."
    },
    {
        "id": "res-8",
        "skill": "Computer Networks",
        "topic": "TCP/IP, HTTP/HTTPS, DNS & Socket Basics",
        "level": "Intermediate",
        "type": "Tutorial",
        "title": "MDN Web Docs - How the Internet Works",
        "provider": "Mozilla Developer Network",
        "url": "https://developer.mozilla.org/en-US/docs/Learn/Common_questions/Web_mechanics/How_does_the_Internet_work",
        "description": "3-way handshakes, OSI model layer responsibilities, TLS encryption, and DNS resolution flows."
    },

    # Web Development & Full Stack
    {
        "id": "res-9",
        "skill": "Web Development",
        "topic": "Full Stack Architecture & APIs",
        "level": "Intermediate",
        "type": "Course",
        "title": "Full Stack Open - Deep Dive Into Modern Web Development",
        "provider": "University of Helsinki",
        "url": "https://fullstackopen.com/en/",
        "description": "Production React, Node.js/Express, TypeScript, REST APIs, and database integration."
    },

    # Machine Learning / Data Science
    {
        "id": "res-10",
        "skill": "Machine Learning",
        "topic": "Supervised Learning & Regression Models",
        "level": "Beginner",
        "type": "Course",
        "title": "Machine Learning Specialization",
        "provider": "Andrew Ng / DeepLearning.AI",
        "url": "https://www.coursera.org/specializations/machine-learning-introduction",
        "description": "Linear regression, logistic regression, gradient descent optimization, and evaluation metrics."
    },
    {
        "id": "res-11",
        "skill": "Data Science",
        "topic": "Data Wrangling with Pandas & NumPy",
        "level": "Beginner",
        "type": "Documentation",
        "title": "Python Data Science Handbook",
        "provider": "Jake VanderPlas / GitHub",
        "url": "https://jakevdp.github.io/PythonDataScienceHandbook/",
        "description": "Comprehensive guide to exploratory data analysis, data manipulation, cleaning, and Matplotlib visualization."
    },

    # Aptitude & Communication
    {
        "id": "res-12",
        "skill": "Aptitude",
        "topic": "Quantitative & Logical Reasoning",
        "level": "All Levels",
        "type": "Practice Platform",
        "title": "IndiaBIX Quantitative Aptitude Placement Prep",
        "provider": "IndiaBIX",
        "url": "https://www.indiabix.com/aptitude/questions-and-answers/",
        "description": "Formulas, shortcuts, and timed practice sets for time-speed-distance, work-time, probability, and percentages."
    },
    {
        "id": "res-13",
        "skill": "Communication",
        "topic": "STAR Method & Behavioral Tech Interviews",
        "level": "Intermediate",
        "type": "Tutorial",
        "title": "Harvard OCS Behavioral Interview Guide",
        "provider": "Harvard Office of Career Services",
        "url": "https://careerservices.fas.harvard.edu/",
        "description": "Structuring answers for Situation, Task, Action, Result during engineering culture and manager rounds."
    },
    {
        "id": "res-14",
        "skill": "System Design",
        "topic": "Scalability, Caching & Load Balancing",
        "level": "Advanced",
        "type": "Documentation",
        "title": "System Design Primer",
        "provider": "Donne Martin / GitHub",
        "url": "https://github.com/donnemartin/system-design-primer",
        "description": "Comprehensive primer for scalable systems, database sharding, CDN, microservices, and CAP theorem."
    },
]


def get_recommended_resources(detected_gaps: list[str] | None = None) -> list[dict]:
    """Returns resources, ranking those matching detected student gaps first."""
    if not detected_gaps:
        return list(CURATED_RESOURCES)

    gaps_lower = [g.lower() for g in detected_gaps]
    res_list = list(CURATED_RESOURCES)

    def match_score(r: dict) -> int:
        for g in gaps_lower:
            if g in r["skill"].lower() or g in r["topic"].lower():
                return 0
        return 1

    res_list.sort(key=match_score)
    return res_list
