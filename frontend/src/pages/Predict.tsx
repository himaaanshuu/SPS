import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, AlertTriangle, ArrowRight, RotateCcw } from "lucide-react";
import { api } from "../services/api";
import { store, StatusChip } from "../components/ui";
import { DEFAULT_PROFILE, type PredictResult, type StudentProfile } from "../types";
import "./Predict.css";

const STEPS = [
  "Analyzing academic trajectory & SGPA trend…",
  "Evaluating coding platform activity & consistency…",
  "Assessing 13-skill competency gaps…",
  "Running Mamdani fuzzy inference & linguistic rule activation…",
  "Running Multi-Layer Perceptron (ANN 32-16-8) neural model…",
  "Calculating neuro-fuzzy placement readiness & risk index…",
  "Generating personalized time-aware preparation roadmap…",
];

export function validate(p: StudentProfile): Record<string, string> {
  const e: Record<string, string> = {};
  const range = (k: keyof StudentProfile, a: number, b: number, msg: string) => {
    const v = Number(p[k]);
    if (Number.isNaN(v) || v < a || v > b) e[k as string] = msg;
  };
  range("cgpa", 0, 10, "CGPA must be between 0 and 10.");
  range("tenth_pct", 0, 100, "Must be 0–100.");
  range("twelfth_pct", 0, 100, "Must be 0–100.");
  range("backlogs", 0, 15, "Backlogs cannot be negative.");
  (
    [
      "coding_score",
      "dsa_proficiency",
      "quant_aptitude",
      "logical_reasoning",
      "verbal_ability",
      "communication",
      "interview_readiness",
      "extracurricular",
    ] as const
  ).forEach((k) => range(k, 0, 100, "Must be 0–100."));
  range("projects", 0, 20, "Project count must be 0–20.");
  range("internship_months", 0, 36, "0–36 months.");
  return e;
}

export default function Predict() {
  const nav = useNavigate();
  const [form, setForm] = useState<StudentProfile>(() => store.loadProfile(DEFAULT_PROFILE));
  const [phase, setPhase] = useState<"idle" | "running" | "done" | "error">("idle");
  const [stepIdx, setStepIdx] = useState(0);
  const [result, setResult] = useState<PredictResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const set = (k: keyof StudentProfile, v: number) => setForm((f) => ({ ...f, [k]: v }));

  async function run() {
    const errs = validate(form);
    if (Object.keys(errs).length) {
      setErrorMessage("Some profile values are outside the accepted ranges. Correct them before running the analysis.");
      setPhase("error");
      return;
    }
    setErrorMessage("");
    setPhase("running");
    setStepIdx(0);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (let i = 0; i < STEPS.length; i++) {
      setStepIdx(i);
      if (!reduced) await new Promise((r) => setTimeout(r, 450));
    }
    try {
      store.saveProfile(form);
      const r = await api.predict(form);
      setResult(r);
      store.saveResult(r);
      setPhase("done");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "The prediction service could not complete this analysis.");
      setPhase("error");
    }
  }

  return (
    <div className="page" style={{ maxWidth: 1040 }}>
      <div className="kicker-row rise">
        <span className="kicker-rule" />
        <span className="tech-label">PlacementIQ Inference Engine · Neuro-Fuzzy Soft Computing</span>
      </div>

      <h1 className="display rise rise-1" style={{ fontSize: "clamp(30px, 4vw, 48px)", margin: "0 0 6px" }}>
        Intelligent Placement Analysis
      </h1>
      <p className="rise rise-1" style={{ color: "var(--ink-2)", marginTop: 0 }}>
        The system evaluates continuous multi-dimensional signals using Mamdani fuzzy sets and neural network classification.
      </p>

      {/* Multi-stage Intelligent Analysis Visualizer */}
      {phase === "running" && (
        <section className="panel panel-pad rise" style={{ marginTop: 24 }} aria-live="polite">
          <div className="tech-label" style={{ color: "var(--action)", marginBottom: 12 }}>
            Soft Computing Pipeline Execution
          </div>
          <div className="steps">
            {STEPS.map((s, i) => (
              <div key={s} className={`step ${i < stepIdx ? "done" : i === stepIdx ? "active" : ""}`}>
                <span className="step-dot" />
                {s}
              </div>
            ))}
          </div>
          <div className="meter" style={{ marginTop: 20 }}>
            <i style={{ width: `${((stepIdx + 1) / STEPS.length) * 100}%` }} />
          </div>
        </section>
      )}

      {/* Input Configuration Form */}
      {phase !== "running" && phase !== "done" && (
        <div style={{ display: "grid", gap: 24, marginTop: 24 }} className="rise rise-2">
          {errorMessage && <p role="alert" style={{ color: "#f87171" }}>{errorMessage}</p>}
          {/* Section 1: Academic Trajectory */}
          <div className="panel panel-pad">
            <h3 className="display" style={{ fontSize: 20, margin: "0 0 4px" }}>1. Academic Standing</h3>
            <p style={{ color: "var(--ink-2)", fontSize: 13, margin: "0 0 16px" }}>
              Baseline signals including active backlogs and board examinations.
            </p>
            <div className="grid-2">
              <div>
                <label className="tech-label">CGPA: {form.cgpa.toFixed(2)}</label>
                <input
                  type="range"
                  min="4.0"
                  max="10.0"
                  step="0.05"
                  value={form.cgpa}
                  onChange={(e) => set("cgpa", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="tech-label">Active Backlogs: {form.backlogs}</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  className="input-text"
                  value={form.backlogs}
                  onChange={(e) => set("backlogs", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="tech-label">10th Board (%): {form.tenth_pct}</label>
                <input
                  type="number"
                  step="0.5"
                  className="input-text"
                  value={form.tenth_pct}
                  onChange={(e) => set("tenth_pct", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="tech-label">12th Board (%): {form.twelfth_pct}</label>
                <input
                  type="number"
                  step="0.5"
                  className="input-text"
                  value={form.twelfth_pct}
                  onChange={(e) => set("twelfth_pct", Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Technical Skills */}
          <div className="panel panel-pad">
            <h3 className="display" style={{ fontSize: 20, margin: "0 0 4px" }}>2. Technical Competency</h3>
            <p style={{ color: "var(--ink-2)", fontSize: 13, margin: "0 0 16px" }}>
              DSA proficiency, software engineering projects, and certifications.
            </p>
            <div className="grid-2">
              <div>
                <label className="tech-label">DSA Proficiency Score: {form.dsa_proficiency}</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={form.dsa_proficiency}
                  onChange={(e) => set("dsa_proficiency", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="tech-label">Coding Score: {form.coding_score}</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={form.coding_score}
                  onChange={(e) => set("coding_score", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="tech-label">Completed Projects: {form.projects}</label>
                <input
                  type="number"
                  min="0"
                  max="15"
                  className="input-text"
                  value={form.projects}
                  onChange={(e) => set("projects", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="tech-label">Certifications: {form.certifications}</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  className="input-text"
                  value={form.certifications}
                  onChange={(e) => set("certifications", Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Aptitude & Soft Skills */}
          <div className="panel panel-pad">
            <h3 className="display" style={{ fontSize: 20, margin: "0 0 4px" }}>3. Aptitude & Interview Communication</h3>
            <p style={{ color: "var(--ink-2)", fontSize: 13, margin: "0 0 16px" }}>
              Verbal, quantitative, and interview round behavioral preparedness.
            </p>
            <div className="grid-2">
              <div>
                <label className="tech-label">Quantitative Aptitude: {form.quant_aptitude}</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={form.quant_aptitude}
                  onChange={(e) => set("quant_aptitude", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="tech-label">Communication Rating: {form.communication}</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={form.communication}
                  onChange={(e) => set("communication", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="tech-label">Internship Experience (Months): {form.internship_months}</label>
                <input
                  type="number"
                  min="0"
                  max="36"
                  className="input-text"
                  value={form.internship_months}
                  onChange={(e) => set("internship_months", Number(e.target.value))}
                />
              </div>
              <div>
                <label className="tech-label">Interview Readiness: {form.interview_readiness}</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={form.interview_readiness}
                  onChange={(e) => set("interview_readiness", Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button className="btn btn-primary" onClick={run} style={{ padding: "12px 28px", fontSize: 15 }}>
              Analyze My Profile <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Comprehensive Results Screen */}
      {phase === "done" && result && (
        <div style={{ display: "grid", gap: 24, marginTop: 28 }} className="rise rise-1">
          {/* Primary Result Headline Cards */}
          <div className="grid-4">
            <div className="panel panel-pad">
              <div className="tech-label">Placement Probability</div>
              <div className="metric-lg" style={{ color: "var(--action)", marginTop: 6 }}>
                {result.placement_probability.toFixed(1)}%
              </div>
              <div style={{ marginTop: 6 }}>
                <StatusChip status={result.placement_status} />
              </div>
            </div>

            <div className="panel panel-pad">
              <div className="tech-label">Placement Readiness</div>
              <div className="metric-lg" style={{ marginTop: 6 }}>
                {result.readiness_score.toFixed(0)} <span style={{ fontSize: 16, color: "var(--ink-3)" }}>/ 100</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 6 }}>
                Band: <strong>{result.readiness_band}</strong>
              </div>
            </div>

            <div className="panel panel-pad">
              <div className="tech-label">Placement Risk</div>
              <div className="metric-lg" style={{ marginTop: 6 }}>
                <span className={`chip ${result.placement_risk === "LOW" ? "chip-ok" : "chip-warn"}`}>
                  {result.placement_risk}
                </span>
              </div>
              <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 8 }}>
                Confidence: <strong>{result.confidence}</strong>
              </div>
            </div>

            <div className="panel panel-pad">
              <div className="tech-label">Days Remaining</div>
              <div className="metric-lg" style={{ marginTop: 6 }}>
                {result.days_remaining} <span style={{ fontSize: 16, color: "var(--ink-3)" }}>days</span>
              </div>
              <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 6 }}>
                Stage: <strong>{result.current_stage}</strong>
              </div>
            </div>
          </div>

          {/* Explainability Breakdown: Why did the system produce this prediction? */}
          <div className="grid-2">
            <section className="panel panel-pad">
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <CheckCircle2 size={18} color="var(--action)" />
                <h3 className="display" style={{ fontSize: 20, margin: 0 }}>Positive Signals</h3>
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                {result.positive_signals.map((sig) => (
                  <div key={sig} style={{ padding: "8px 12px", background: "rgba(59, 130, 246, 0.06)", borderRadius: 6, fontSize: 13, borderLeft: "3px solid var(--action)" }}>
                    {sig}
                  </div>
                ))}
              </div>
            </section>

            <section className="panel panel-pad">
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <AlertTriangle size={18} color="#eab308" />
                <h3 className="display" style={{ fontSize: 20, margin: 0 }}>Risk Signals & Primary Gaps</h3>
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                {result.risk_signals.map((risk) => (
                  <div key={risk} style={{ padding: "8px 12px", background: "rgba(234, 179, 8, 0.06)", borderRadius: 6, fontSize: 13, borderLeft: "3px solid #eab308" }}>
                    {risk}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Recommended Next Actions */}
          <section className="panel panel-pad">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 className="display" style={{ fontSize: 22, margin: 0 }}>
                Recommended Action Roadmap
              </h3>
              <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>
                Model: {result.model_used}
              </span>
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              {result.recommendations.map((rec, i) => (
                <div key={rec} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: "rgba(255,255,255,0.02)", borderRadius: 6 }}>
                  <span className="mono" style={{ color: "var(--action)", fontWeight: 700 }}>0{i + 1}</span>
                  <span style={{ fontSize: 14 }}>{rec}</span>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
              <button className="btn btn-ghost" onClick={() => setPhase("idle")}>
                <RotateCcw size={15} /> Adjust Profile Values
              </button>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn btn-ghost" onClick={() => nav("/model")}>
                  Inspect Soft Computing Weights
                </button>
                <button className="btn btn-primary" onClick={() => nav("/roadmap")}>
                  View Personalized Roadmap <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
