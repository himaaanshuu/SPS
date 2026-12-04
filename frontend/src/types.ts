export interface StudentProfile {
  student_id?: string;
  name?: string;
  university?: string;
  degree?: string;
  branch?: string;
  current_year?: number;
  current_semester?: number;
  problems_solved?: number;
  programming_language?: string;
  weekly_study_hours?: string;
  mock_interviews_completed?: number;
  placement_date?: string;
  github_url?: string;
  cgpa: number;
  tenth_pct: number;
  twelfth_pct: number;
  backlogs: number;
  sgpa_history?: number[];
  coding_score: number;
  dsa_proficiency: number;
  projects: number;
  certifications: number;
  quant_aptitude: number;
  logical_reasoning: number;
  verbal_ability: number;
  communication: number;
  internship_months: number;
  interview_readiness: number;
  extracurricular: number;
  department: string;
  semester: number;
  days_remaining: number;
  target_role: string;
  leetcode_username?: string;
  github_username?: string;
  codechef_username?: string;
  hackerrank_username?: string;
}

export interface ActivatedRule {
  rule_id: string;
  rule_name?: string;
  antecedent: Record<string, string>;
  readiness_consequent?: string;
  risk_consequent?: string;
  priority?: string;
  firing_strength: number;
}

export interface PredictResult {
  placement_probability: number;
  placement_status: "LIKELY TO BE PLACED" | "BORDERLINE" | "NEEDS WORK";
  confidence: string;
  readiness_score: number;
  readiness_band: string;
  placement_risk: string;
  current_stage: string;
  days_remaining: number;
  breakdown: Record<string, number>;
  positive_signals: string[];
  risk_signals: string[];
  recommendations: string[];
  primary_gap: string;
  fuzzy_explanation: {
    memberships: Record<string, Record<string, number>>;
    activated_rules: ActivatedRule[];
    fuzzy_score: number;
    risk_label?: string;
    recommended_priority?: string;
  };
  model_used: string;
  disclaimer?: string;
}

export interface RoadmapTask {
  id: string;
  title: string;
  category: string;
  time_estimate: string;
  description: string;
  platform?: string;
  is_completed: boolean;
}

export interface RoadmapWeek {
  week_number: number;
  focus_title: string;
  milestone: string;
  tasks: RoadmapTask[];
}

export interface RoadmapData {
  phase_name: string;
  phase_description: string;
  days_remaining: number;
  fuzzy_priority: string;
  primary_gap: string;
  target_role: string;
  total_weeks: number;
  weeks: RoadmapWeek[];
}

export interface DsaQuestion {
  id: number;
  topic: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  platform: string;
  url: string;
  time_minutes: number;
  is_recommended?: boolean;
  is_completed?: boolean;
}

export interface LearningResource {
  id: string;
  skill: string;
  topic: string;
  level: string;
  type: string;
  title: string;
  provider: string;
  url: string;
  description: string;
}

export interface Opportunity {
  id: string;
  title: string;
  company: string;
  role_type: string;
  location: string;
  stipend_or_salary: string;
  min_cgpa: number;
  required_skills: string[];
  apply_url: string;
  provider: string;
  batch_eligibility: string;
  match_score?: number;
  matching_skills?: string[];
  is_demo?: boolean;
}

export interface RecalculateResult {
  old_readiness: number;
  new_readiness: number;
  readiness_delta: number;
  old_probability: number;
  new_probability: number;
  probability_delta: number;
  what_changed: { metric: string; delta: string; impact: string }[];
  updated_profile: StudentProfile;
  summary: string;
}

export interface ResultExtractionData {
  student_name: string;
  semester: number;
  university: string;
  sgpa: number;
  cgpa: number;
  backlogs: number;
  subjects: { code: string; name: string; credits: number; grade: string; marks: number }[];
  sgpa_history: number[];
  trajectory: { trend: string; delta: number; description: string; trajectory_points: { semester: string; sgpa: number }[] };
}

export const DEFAULT_PROFILE: StudentProfile = {
  name: "Aarav Sharma",
  university: "State Technical University",
  degree: "B.Tech",
  branch: "Computer Science & Engineering",
  current_year: 3,
  current_semester: 6,
  cgpa: 8.42,
  tenth_pct: 88.5,
  twelfth_pct: 85.0,
  backlogs: 0,
  sgpa_history: [7.8, 8.0, 8.2, 8.35, 8.4, 8.65],
  coding_score: 76.0,
  dsa_proficiency: 72.0,
  projects: 3,
  certifications: 2,
  quant_aptitude: 82.0,
  logical_reasoning: 80.0,
  verbal_ability: 78.0,
  communication: 71.0,
  internship_months: 2,
  interview_readiness: 68.0,
  extracurricular: 65.0,
  department: "CSE",
  semester: 6,
  days_remaining: 93,
  target_role: "Software Engineer",
  leetcode_username: "aarav_codes",
  github_username: "aarav-sharma",
};
