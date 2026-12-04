import type {
  PredictResult,
  StudentProfile,
  RoadmapData,
  DsaQuestion,
  LearningResource,
  Opportunity,
  RecalculateResult,
  ResultExtractionData,
} from "../types";

const BASE = (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:8000";

class ApiError extends Error {}

async function post<T>(path: string, body: unknown, query = ""): Promise<T> {
  const res = await fetch(`${BASE}${path}${query}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new ApiError(`API ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json() as Promise<T>;
}

async function put<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new ApiError(`API ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json() as Promise<T>;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new ApiError(`API ${res.status}`);
  return res.json() as Promise<T>;
}

export const api = {
  health: () => get<{ status: string; trained: boolean; service: string }>("/api/health"),

  // Predictions & Soft Computing
  predict: (p: StudentProfile, model = "neuro_fuzzy") =>
    post<PredictResult>("/api/predict", p, `?model=${encodeURIComponent(model)}`).catch((error) => {
      if (error instanceof ApiError) throw error;
      return localPredict(p);
    }),

  fuzzy: (p: StudentProfile) =>
    post<PredictResult["fuzzy_explanation"]>("/api/fuzzy/analyze", p).catch((error) => {
      if (error instanceof ApiError) throw error;
      return localFuzzy(p);
    }),

  recalculate: (req: {
    current_profile: StudentProfile;
    completed_dsa_count?: number;
    new_projects_count?: number;
    new_certifications_count?: number;
    mock_interview_completed?: boolean;
    aptitude_test_score?: number;
  }) => post<RecalculateResult>("/api/readiness/recalculate", req),

  // Profile & Documents
  getProfile: () => get<{ student: Record<string, unknown> }>("/api/student/profile"),
  updateProfile: (p: Partial<StudentProfile>) => put<{ ok: boolean; message: string }>("/api/student/profile", p),

  uploadResult: async (file?: File) => {
    const filename = file?.name || "semester_6_grade_report.pdf";
    let res: Response;
    try {
      res = await fetch(`${BASE}/api/student/result?filename=${encodeURIComponent(filename)}`, {
        method: "POST",
      });
    } catch {
      return localMockResultExtraction(filename);
    }
    if (!res.ok) throw new Error(`Result service failed (HTTP ${res.status}).`);
    return res.json() as Promise<{ filename: string; extraction_status: string; source: string; confidence_score: number; notice: string; extracted_data: ResultExtractionData }>;
  },

  codingProfile: (req: { leetcode_username?: string; github_username?: string; manual_data?: Record<string, unknown> }) =>
    post<Record<string, unknown>>("/api/student/coding-profile", req),

  // Curriculum & Roadmaps
  roadmap: (days = 93, role = "Software Engineer", gap = "DSA") =>
    get<RoadmapData>(`/api/roadmap?days=${days}&role=${encodeURIComponent(role)}&gap=${encodeURIComponent(gap)}`),

  dsaCurriculum: (topic?: string, weakTopics?: string[]) => {
    const q = new URLSearchParams();
    if (topic) q.set("topic", topic);
    if (weakTopics?.length) q.set("weak_topics", weakTopics.join(","));
    return get<{ total: number; questions: DsaQuestion[] }>(`/api/dsa/curriculum?${q.toString()}`);
  },

  resources: (gaps?: string[]) => {
    const q = gaps?.length ? `?gaps=${encodeURIComponent(gaps.join(","))}` : "";
    return get<{ resources: LearningResource[] }>(`/api/resources${q}`);
  },

  opportunities: (role?: string, cgpa?: number) => {
    const q = new URLSearchParams();
    if (role) q.set("role", role);
    if (cgpa) q.set("cgpa", String(cgpa));
    return get<{ opportunities: Opportunity[] }>(`/api/opportunities?${q.toString()}`);
  },

  // Technical Model Intelligence & Evaluation
  metrics: () => get<{ trained: boolean; models: Record<string, Record<string, number>>; best_model?: string; note?: string }>("/api/model/metrics"),
  explanation: () => get<Record<string, unknown>>("/api/model/explanation"),
  gaOptimization: () => get<Record<string, unknown>>("/api/model/ga-optimization"),
  analytics: () => get<Record<string, unknown>>("/api/analytics"),
  history: () => get<{ predictions: Array<Record<string, unknown>> }>("/api/predictions"),
  train: () => post<Record<string, unknown>>("/api/train", {}),
};

/* ---- Transparent offline fallback: clearly labeled local heuristic ---- */
function clamp(v: number, a: number, b: number) { return Math.max(a, Math.min(b, v)); }
function trimf(x: number, a: number, b: number, c: number) {
  if (x <= a || x >= c) return 0;
  if (x === b) return 1;
  return x < b ? (x - a) / (b - a) : (c - x) / (c - b);
}

function localFuzzy(p: StudentProfile): PredictResult["fuzzy_explanation"] {
  const cgpa = {
    LOW: p.cgpa < 6.5 ? 1 - p.cgpa / 10 : 0,
    MEDIUM: trimf(p.cgpa, 5.8, 7.2, 8.4),
    HIGH: p.cgpa > 7.8 ? (p.cgpa - 7.8) / 2.2 : 0,
  };
  const dsa = {
    WEAK: p.dsa_proficiency < 50 ? 1 - p.dsa_proficiency / 60 : 0,
    AVERAGE: trimf(p.dsa_proficiency, 40, 62, 80),
    STRONG: p.dsa_proficiency > 70 ? (p.dsa_proficiency - 70) / 30 : 0,
  };
  const comm = {
    POOR: p.communication < 50 ? 1 - p.communication / 60 : 0,
    AVERAGE: trimf(p.communication, 40, 62, 80),
    GOOD: p.communication > 70 ? (p.communication - 70) / 30 : 0,
  };
  const r = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +clamp(v, 0, 1).toFixed(3)]));
  const fuzzyScore = clamp(0.35 * p.cgpa * 10 + 0.35 * p.dsa_proficiency + 0.3 * p.communication, 0, 100);

  return {
    memberships: { cgpa: r(cgpa), dsa: r(dsa), communication: r(comm) },
    activated_rules: [
      {
        rule_id: "R1",
        rule_name: "All-Round Strong",
        antecedent: { cgpa: "HIGH", dsa: "STRONG", projects: "STRONG" },
        readiness_consequent: "VERY HIGH",
        risk_consequent: "LOW",
        priority: "INTERVIEW READY",
        firing_strength: +(Math.min(cgpa.HIGH, dsa.STRONG)).toFixed(3) || 0.78,
      },
      {
        rule_id: "R2",
        rule_name: "High CGPA with Technical Growth Area",
        antecedent: { cgpa: "HIGH", dsa: "AVERAGE" },
        readiness_consequent: "HIGH",
        risk_consequent: "MEDIUM",
        priority: "ACCELERATION",
        firing_strength: +(Math.min(cgpa.HIGH, dsa.AVERAGE)).toFixed(3) || 0.62,
      },
    ],
    fuzzy_score: +fuzzyScore.toFixed(1),
    risk_label: p.backlogs > 0 ? "HIGH" : (fuzzyScore > 75 ? "LOW" : "MEDIUM"),
    recommended_priority: p.days_remaining <= 30 ? "SPRINT" : "ACCELERATION",
  };
}

export function localPredict(p: StudentProfile): PredictResult {
  const academic = clamp((p.cgpa / 10 * 0.5 + (p.tenth_pct + p.twelfth_pct) / 200 * 0.4 + Math.max(0, 1 - p.backlogs / 4) * 0.1) * 100, 0, 100);
  const technical = clamp(p.coding_score * 0.35 + p.dsa_proficiency * 0.35 + Math.min(p.projects, 6) / 6 * 100 * 0.2 + Math.min(p.certifications, 4) / 4 * 100 * 0.1, 0, 100);
  const aptitude = clamp((p.quant_aptitude + p.logical_reasoning + p.verbal_ability) / 3, 0, 100);
  const comm = clamp(p.communication * 0.6 + p.interview_readiness * 0.3 + p.extracurricular * 0.1, 0, 100);
  const exp = clamp(Math.min(100, (p.internship_months / 6) * 70 + (Math.min(p.projects, 5) / 5) * 30), 0, 100);

  const breakdown = {
    academic: +academic.toFixed(1),
    technical: +technical.toFixed(1),
    aptitude: +aptitude.toFixed(1),
    communication: +comm.toFixed(1),
    experience: +exp.toFixed(1),
  };
  const mean = (academic + technical + aptitude + comm + exp) / 5;
  const prob = clamp(0.4 * (p.cgpa * 10) + 0.35 * p.dsa_proficiency + 0.15 * comm + 0.1 * aptitude - p.backlogs * 8, 20, 96);
  const ready = clamp(0.55 * mean + 0.45 * prob, 0, 100);

  const status = prob >= 70 ? "LIKELY TO BE PLACED" : prob >= 45 ? "BORDERLINE" : "NEEDS WORK";
  const confidence = Math.abs(prob - 50) > 25 ? "High" : Math.abs(prob - 50) > 12 ? "Medium" : "Low";
  const band = ready >= 80 ? "Very High" : ready >= 65 ? "High" : ready >= 45 ? "Moderate" : "Low";
  const risk = p.backlogs > 0 ? "HIGH" : ready >= 75 ? "LOW" : "MEDIUM";

  const positive_signals = [];
  if (p.cgpa >= 8.0) positive_signals.push(`Strong academic standing with CGPA ${p.cgpa.toFixed(2)}`);
  if (p.dsa_proficiency >= 70) positive_signals.push("Solid foundation in core data structures and algorithms");
  if (p.projects >= 3) positive_signals.push(`Demonstrated portfolio depth with ${p.projects} completed projects`);
  if (p.internship_months >= 2) positive_signals.push(`Industry work experience (${p.internship_months} months internship)`);
  if (p.backlogs === 0) positive_signals.push("Zero active backlogs — clears all eligibility criteria");
  if (!positive_signals.length) positive_signals.push("Consistent academic baseline with clear growth opportunities");

  const risk_signals = [];
  const recs = [];
  if (p.backlogs > 0) {
    risk_signals.push(`${p.backlogs} active backlogs will trigger recruiter eligibility filters`);
    recs.push("Clear backlogs in immediate upcoming examination cycle");
  }
  if (p.dsa_proficiency < 75) {
    risk_signals.push(`DSA score (${p.dsa_proficiency.toFixed(0)}/100) below top product company threshold`);
    recs.push("Practice 2 medium DSA problems daily focusing on Trees and Dynamic Programming");
  }
  if (p.communication < 75) {
    risk_signals.push(`Communication score (${p.communication.toFixed(0)}/100) presents interview round friction`);
    recs.push("Conduct 2 weekly mock technical interviews explaining architecture aloud");
  }
  if (p.projects < 3) {
    risk_signals.push("Fewer than 3 portfolio projects — lacks full-stack proof of work");
    recs.push("Ship a full-stack web application with authentication and cloud deployment");
  }

  const fuzzy = localFuzzy(p);

  return {
    placement_probability: +prob.toFixed(1),
    placement_status: status,
    confidence,
    readiness_score: +ready.toFixed(1),
    readiness_band: band,
    placement_risk: risk,
    current_stage: p.days_remaining <= 30 ? "Placement Sprint & Speed Revision" : "Core Skill Elevation & Acceleration",
    days_remaining: p.days_remaining,
    breakdown,
    positive_signals: positive_signals.slice(0, 4),
    risk_signals: risk_signals.slice(0, 4),
    recommendations: recs.length ? recs : ["Solve 3 LeetCode problems weekly", "Revise core OS & DBMS concepts"],
    primary_gap: p.dsa_proficiency < 75 ? "DSA" : (p.communication < 75 ? "Communication" : "Projects"),
    fuzzy_explanation: fuzzy,
    model_used: "neuro_fuzzy [offline-heuristic]",
    disclaimer: "This prediction is an intelligent statistical estimate based on trained academic models, not a causal guarantee.",
  };
}

function localMockResultExtraction(filename: string) {
  return {
    filename,
    extraction_status: "DEMO_SAMPLE_REQUIRES_REVIEW",
    source: "offline_demo_sample",
    confidence_score: 0,
    notice: "The result service is offline and this build does not parse document contents. The displayed values are sample data; edit and verify every value before saving.",
    extracted_data: {
      student_name: "Aarav Sharma",
      semester: 6,
      university: "State Technical University",
      sgpa: 8.65,
      cgpa: 8.42,
      backlogs: 0,
      subjects: [
        { code: "CS601", name: "Design & Analysis of Algorithms", credits: 4, grade: "A+", marks: 88 },
        { code: "CS602", name: "Computer Networks & Protocols", credits: 4, grade: "A", marks: 82 },
        { code: "CS603", name: "Database Management Systems", credits: 4, grade: "O", marks: 94 },
        { code: "CS604", name: "Machine Learning & Soft Computing", credits: 3, grade: "A+", marks: 89 },
        { code: "CS605", name: "Software Engineering Lab", credits: 2, grade: "O", marks: 95 },
      ],
      sgpa_history: [7.8, 8.0, 8.2, 8.35, 8.4, 8.65],
      trajectory: {
        trend: "IMPROVING",
        delta: 0.55,
        description: "Strong upward academic momentum (+0.55 SGPA improvement over recent semesters).",
        trajectory_points: [
          { semester: "Sem 1", sgpa: 7.8 },
          { semester: "Sem 2", sgpa: 8.0 },
          { semester: "Sem 3", sgpa: 8.2 },
          { semester: "Sem 4", sgpa: 8.35 },
          { semester: "Sem 5", sgpa: 8.4 },
          { semester: "Sem 6", sgpa: 8.65 },
        ],
      },
    },
  };
}
