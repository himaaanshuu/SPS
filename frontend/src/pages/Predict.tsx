import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Pencil } from "lucide-react";
import { api, localPredict } from "../services/api";
import { FuzzyExplain } from "../components/FuzzyExplain";
import { ReadinessCard, StatusChip, store } from "../components/ui";
import { DEFAULT_PROFILE, type PredictResult, type StudentProfile } from "../types";
import "./Predict.css";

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

const inputGroups = [
  {
    title: "Academic standing",
    fields: [
      { key: "cgpa", label: "CGPA (out of 10)", max: 10, step: "any" },
      { key: "backlogs", label: "Active backlogs", max: 15, step: 1 },
      { key: "tenth_pct", label: "10th board marks (%)", max: 100, step: "any" },
      { key: "twelfth_pct", label: "12th board marks (%)", max: 100, step: "any" },
    ],
  },
  {
    title: "Technical skills",
    fields: [
      { key: "dsa_proficiency", label: "DSA proficiency (out of 100)", max: 100, step: "any" },
      { key: "coding_score", label: "Coding score (out of 100)", max: 100, step: "any" },
      { key: "projects", label: "Completed projects", max: 20, step: 1 },
      { key: "certifications", label: "Certifications", max: 20, step: 1 },
    ],
  },
  {
    title: "Aptitude and interview skills",
    fields: [
      { key: "quant_aptitude", label: "Quantitative aptitude (out of 100)", max: 100, step: "any" },
      { key: "communication", label: "Communication (out of 100)", max: 100, step: "any" },
      { key: "internship_months", label: "Months of internship experience", max: 36, step: 1 },
      { key: "interview_readiness", label: "Interview readiness (out of 100)", max: 100, step: "any" },
    ],
  },
] as const;

export default function Predict() {
  const [savedProfile] = useState(() => store.loadProfile<StudentProfile | null>(null));
  const sample = savedProfile === null;
  const [profile, setProfile] = useState(savedProfile ?? DEFAULT_PROFILE);
  const [draft, setDraft] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PredictResult | null>(null);
  const [error, setError] = useState("");
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const editToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (result) resultHeading.current?.focus();
  }, [result]);

  async function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = editing ? draft : profile;
    const errors = Object.values(validate(input));
    setError("");
    if (errors.length) {
      setError(errors[0]);
      return;
    }
    setRunning(true);
    try {
      const prediction = sample ? localPredict(input) : await api.predict(input);
      if (!sample) {
        store.saveProfile(input);
        store.saveResult(prediction, input);
      }
      setProfile(input);
      setEditing(false);
      setResult(prediction);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Couldn’t finish the analysis. Try again.");
    } finally {
      setRunning(false);
    }
  }

  function toggleEditing() {
    setDraft(profile);
    setError("");
    setEditing(!editing);
  }

  return (
    <div className="page prediction">
      <header className="page-heading">
        <div>
          <h1 className="page-title">Placement readiness</h1>
          <p>Review your preparation, see what’s affecting your score, and plan your next steps.</p>
        </div>
      </header>

      <form className="panel panel-pad prediction-profile" onSubmit={run}>
        <div className="section-heading">
          <h2 className="section-title">{sample ? "Sample profile" : "Your profile"}</h2>
          {!editing && <button ref={editToggle} type="button" className="btn btn-ghost btn-sm" onClick={toggleEditing} disabled={running}><Pencil size={14} aria-hidden="true" /> Edit inputs</button>}
        </div>
        {editing ? (
          <div className="prediction-fields">
            {inputGroups.map(({ title, fields }) => (
              <fieldset key={title} disabled={running}>
                <legend>{title}</legend>
                <div className="prediction-field-grid">
                  {fields.map(({ key, label, max, step }) => (
                    <label key={key}>
                      {label}
                      <input
                        className="input-text"
                        type="number"
                        min={0}
                        max={max}
                        step={step}
                        required
                        value={Number.isFinite(draft[key]) ? draft[key] : ""}
                        onChange={(event) => setDraft({ ...draft, [key]: event.currentTarget.valueAsNumber })}
                      />
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        ) : (
          <dl className="prediction-profile-metrics">
            <div><dt>Target role</dt><dd>{profile.target_role}</dd></div>
            <div><dt>CGPA</dt><dd>{profile.cgpa} / 10</dd></div>
            <div><dt>DSA proficiency</dt><dd>{profile.dsa_proficiency} / 100</dd></div>
            <div><dt>Time until placements</dt><dd>{profile.days_remaining} days</dd></div>
          </dl>
        )}
        {error && <p className="prediction-feedback" role="alert">{error}</p>}
        {running && <p className="prediction-feedback" role="status">Calculating your placement readiness…</p>}
        <div className="page-actions">
          <button className="btn btn-primary" type="submit" disabled={running}>
            {running ? "Analyzing…" : sample ? "Analyze sample profile" : "Analyze my profile"} <ArrowRight size={16} aria-hidden="true" />
          </button>
          {editing && (
            <button className="btn btn-ghost" type="button" disabled={running} onClick={() => {
              toggleEditing();
              requestAnimationFrame(() => editToggle.current?.focus());
            }}>Cancel</button>
          )}
          {sample && <Link className="btn btn-ghost" to="/onboarding">Build my readiness profile</Link>}
        </div>
      </form>

      {result && !editing && (
        <section className="prediction-results" aria-labelledby="prediction-results-title">
          <h2 ref={resultHeading} className="section-title" tabIndex={-1} id="prediction-results-title">Analysis results</h2>
          <div className="grid-2">
            <ReadinessCard result={result} sample={sample} />
            <section className="panel panel-pad prediction-factors">
              <h3 className="section-title">What shaped this estimate</h3>
              <dl>
                {result.positive_signals[0] && <div><dt>Strength</dt><dd>{result.positive_signals[0]}</dd></div>}
                {result.risk_signals[0] && <div><dt>Area to improve</dt><dd>{result.risk_signals[0]}</dd></div>}
              </dl>
              <Link className="btn btn-primary" to="/roadmap">View preparation roadmap <ArrowRight size={16} aria-hidden="true" /></Link>
            </section>
          </div>
          <section className="panel panel-pad prediction-plan">
            <div>
              <h3 className="section-title">Estimated placement probability</h3>
              <p className="metric-lg">{result.placement_probability.toFixed(1)}%</p>
              <StatusChip status={result.placement_status} />
              <p className="secondary-text">{result.days_remaining} days left · {result.current_stage}</p>
            </div>
            <div>
              <h3 className="section-title">What to work on</h3>
              <ul>{result.recommendations.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </section>
          <details className="panel panel-pad prediction-explanation">
            <summary>How this score was calculated <ChevronDown size={18} aria-hidden="true" /></summary>
            <p className="secondary-text">The readiness score combines a placement estimate with rules for academic, technical, and interview skills.</p>
            <FuzzyExplain result={result} />
            <Link className="btn btn-ghost" to="/model">Explore Model Lab <ArrowRight size={15} aria-hidden="true" /></Link>
          </details>
        </section>
      )}
    </div>
  );
}
