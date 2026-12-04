import { useEffect, useRef, useState, type FormEvent, type ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { store } from "../components/ui";
import { DEFAULT_PROFILE } from "../types";
import "./Onboarding.css";

/* ───────────────────────── Types & form definition ───────────────────────── */

type Values = Record<string, string>;
type Option = { value: string; label: string };

type Field = {
  name: string;
  label: string;
  kind: "text" | "number" | "select" | "scale" | "choice" | "date";
  hint?: string | ((v: Values) => string | undefined);
  placeholder?: string;
  optional?: boolean;
  full?: boolean; // spans both columns
  autoComplete?: string;
  min?: number;
  max?: number;
  integer?: boolean;
  suggestions?: string[];
  options?: Option[] | ((v: Values) => Option[]);
  scaleLabels?: [string, string];
  pattern?: RegExp;
  patternMsg?: string;
};

type Step = { title: string; blurb: string; fields: Field[] };

const opts = (...labels: string[]): Option[] => labels.map((l) => ({ value: l, label: l }));
const YEARS: Option[] = [
  { value: "1", label: "1st year" },
  { value: "2", label: "2nd year" },
  { value: "3", label: "3rd year (pre-final)" },
  { value: "4", label: "4th year (final)" },
];
const ALL_SEMS: Option[] = Array.from({ length: 8 }, (_, i) => ({ value: String(i + 1), label: `Semester ${i + 1}` }));
const semestersFor = (v: Values): Option[] => {
  const y = Number(v.year);
  return y ? ALL_SEMS.filter((s) => Number(s.value) === 2 * y - 1 || Number(s.value) === 2 * y) : ALL_SEMS;
};

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const daysUntil = (iso: string) => {
  const t = new Date(`${iso}T00:00:00`).getTime();
  const n = new Date();
  return Math.round((t - new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime()) / 86_400_000);
};
const departmentCode = (branch: string) => {
  const value = branch.toLowerCase();
  if (value.includes("computer science") || value.includes("data science") || value.includes("machine learning")) return "CSE";
  if (value.includes("information technology")) return "IT";
  if (value.includes("electronics")) return "ECE";
  if (value.includes("electrical")) return "EEE";
  if (value.includes("mechanical")) return "ME";
  if (value.includes("civil")) return "CE";
  return branch;
};

const STEPS: Step[] = [
  {
    title: "About you",
    blurb: "Your university and where you are in your degree.",
    fields: [
      { name: "name", label: "Full name", kind: "text", placeholder: "e.g. Aarav Sharma", autoComplete: "name" },
      { name: "university", label: "University or college", kind: "text", placeholder: "e.g. State Technical University", autoComplete: "organization" },
      { name: "degree", label: "Degree", kind: "select", options: opts("B.Tech", "B.E.", "BCA", "B.Sc", "M.Tech", "MCA", "Other") },
      {
        name: "branch", label: "Branch or department", kind: "text", placeholder: "Start typing or pick one",
        suggestions: ["Computer Science & Engineering", "Information Technology", "Electronics & Communication", "Electrical Engineering", "Mechanical Engineering", "Civil Engineering", "Data Science", "AI & Machine Learning"],
      },
      { name: "year", label: "Current academic year", kind: "select", options: YEARS },
      { name: "semester", label: "Current semester", kind: "select", options: semestersFor, hint: "Only semesters in your chosen year are shown." },
    ],
  },
  {
    title: "Academics",
    blurb: "Marks you have scored so far. Approximate values are fine.",
    fields: [
      { name: "cgpa", label: "Current CGPA", kind: "number", min: 0, max: 10, hint: "Out of 10", placeholder: "e.g. 8.4" },
      { name: "sgpa", label: "Latest semester SGPA", kind: "number", min: 0, max: 10, optional: true, hint: "Optional. Helps us see your trend.", placeholder: "e.g. 8.7" },
      { name: "tenth", label: "10th percentage", kind: "number", min: 0, max: 100, placeholder: "e.g. 91" },
      { name: "twelfth", label: "12th percentage", kind: "number", min: 0, max: 100, placeholder: "e.g. 88" },
      { name: "backlogs", label: "Active backlogs", kind: "number", integer: true, min: 0, max: 15, hint: "Enter 0 if you have none.", placeholder: "0" },
    ],
  },
  {
    title: "Coding and DSA",
    blurb: "Be honest. Your plan is only as good as the starting point.",
    fields: [
      { name: "dsa", label: "How comfortable are you with data structures and algorithms?", kind: "scale", full: true, scaleLabels: ["Just starting", "Interview-ready"] },
      { name: "solved", label: "Problems solved", kind: "number", integer: true, min: 0, max: 5000, hint: "Across LeetCode, GeeksforGeeks or similar.", placeholder: "e.g. 120" },
      { name: "language", label: "Main coding language", kind: "select", options: opts("C++", "Java", "Python", "JavaScript", "Other") },
      { name: "leetcode", label: "LeetCode username", kind: "text", optional: true, hint: "Optional. Lets us suggest problems you haven’t solved.", autoComplete: "off" },
    ],
  },
  {
    title: "Projects and experience",
    blurb: "What you have built and where you have worked.",
    fields: [
      { name: "projects", label: "Projects completed", kind: "number", integer: true, min: 0, max: 20, hint: "Count the ones you could explain in an interview.", placeholder: "e.g. 3" },
      { name: "internships", label: "Internship experience (months)", kind: "number", integer: true, min: 0, max: 36, placeholder: "0" },
      {
        name: "github", label: "GitHub or portfolio link", kind: "text", optional: true, full: true,
        placeholder: "https://github.com/your-username", pattern: /^https?:\/\/\S+$/i, patternMsg: "Start the link with https://", autoComplete: "url",
      },
    ],
  },
  {
    title: "Aptitude and communication",
    blurb: "Two areas that decide many first-round and HR interviews.",
    fields: [
      { name: "aptitude", label: "Quantitative and logical aptitude", kind: "scale", full: true, scaleLabels: ["Need practice", "Very strong"] },
      { name: "communication", label: "Communication and interviews", kind: "scale", full: true, scaleLabels: ["Nervous", "Confident"] },
      { name: "mocks", label: "Mock interviews taken", kind: "number", integer: true, min: 0, max: 50, placeholder: "0" },
    ],
  },
  {
    title: "Your goal",
    blurb: "We build your roadmap backwards from the date placements begin.",
    fields: [
      { name: "role", label: "Target role", kind: "select", options: opts("Software developer", "Data or ML engineer", "Web developer", "QA or test engineer", "Core / non-IT role", "Not sure yet") },
      {
        name: "date", label: "Placement drives start", kind: "date",
        hint: (v) => {
          if (!v.date || v.date < todayISO()) return "Not sure? Pick your best guess. You can change it later.";
          const d = daysUntil(v.date);
          return `${d} ${d === 1 ? "day" : "days"} from today. Your roadmap is planned around this.`;
        },
      },
      { name: "hours", label: "Time you can study each week", kind: "choice", full: true, options: opts("Under 5 hours", "5 to 10 hours", "10 to 20 hours", "20+ hours") },
    ],
  },
];

const DRAFT_KEY = "placementiq.onboarding.v1";
const EMPTY: Values = Object.fromEntries(STEPS.flatMap((s) => s.fields.map((f) => [f.name, ""])));

/* ───────────────────────── Helpers ───────────────────────── */

function validate(f: Field, v: Values): string | null {
  const raw = (v[f.name] ?? "").trim();
  if (!raw) {
    if (f.optional) return null;
    if (f.kind === "date") return "Pick a date";
    return f.kind === "text" || f.kind === "number" ? `Enter ${f.label.toLowerCase()}` : "Choose an option";
  }
  if (f.kind === "number") {
    const n = Number(raw);
    if (!Number.isFinite(n)) return "Enter a number";
    if (f.integer && !Number.isInteger(n)) return "Enter a whole number";
    if ((f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) return `Enter a value from ${f.min} to ${f.max}`;
  }
  if (f.kind === "date" && raw < todayISO()) return "Pick today or a later date";
  if (f.pattern && !f.pattern.test(raw)) return f.patternMsg ?? "Check this value";
  return null;
}

type Draft = { step: number; maxStep: number; values: Values };
function loadDraft(): Draft | null {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
    if (!d || typeof d.step !== "number" || typeof d.values !== "object") return null;
    return { step: Math.min(Math.max(d.step, 0), STEPS.length - 1), maxStep: Math.min(Math.max(d.maxStep ?? d.step, 0), STEPS.length - 1), values: { ...EMPTY, ...d.values } };
  } catch {
    return null;
  }
}

/* ───────────────────────── Component ───────────────────────── */

export default function Onboarding() {
  const nav = useNavigate();
  const [draft] = useState(loadDraft);
  const [step, setStep] = useState(draft?.step ?? 0);
  const [maxStep, setMaxStep] = useState(draft?.maxStep ?? 0);
  const [values, setValues] = useState<Values>(draft?.values ?? EMPTY);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [status, setStatus] = useState(draft ? "Draft restored" : "");

  const shellRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stepChanged = useRef(false);
  const dirty = useRef(false); // true once the person has changed something

  const cur = STEPS[step];
  const last = step === STEPS.length - 1;
  const minutesLeft = Math.max(1, 5 - step);
  const hasAnswers = Object.values(values).some((v) => v.trim() !== "");

  // Autosave the draft shortly after each change (never before the person has touched anything).
  useEffect(() => {
    if (!dirty.current) return;
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ step, maxStep, values }));
        setStatus("Draft saved");
      } catch {
        /* storage unavailable: the form still works, it just won't resume */
      }
    }, 400);
    return () => window.clearTimeout(id);
  }, [step, maxStep, values]);

  // When the step changes, bring the card into view and move focus to its heading.
  useEffect(() => {
    if (!stepChanged.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    shellRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const goTo = (i: number) => {
    stepChanged.current = true;
    dirty.current = true;
    setErrors({});
    setStep(i);
    setMaxStep((m) => Math.max(m, i));
  };

  const setValue = (name: string, val: string) => {
    dirty.current = true;
    setValues((prev) => {
      const next = { ...prev, [name]: val };
      if (name === "year" && next.semester) {
        const y = Number(val), s = Number(next.semester);
        if (!val || s < 2 * y - 1 || s > 2 * y) next.semester = "";
      }
      if (name === "semester" && val && !next.year) next.year = String(Math.ceil(Number(val) / 2));
      return next;
    });
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const finish = () => {
    const number = (key: string, fallback: number) => {
      const value = values[key]?.trim();
      return value ? Number(value) : fallback;
    };
    const dsaScore = number("dsa", 3) * 20;
    const aptitudeScore = number("aptitude", 3) * 20;
    const communicationScore = number("communication", 3) * 20;
    let githubUsername = "";
    if (values.github) {
      try {
        const githubUrl = new URL(values.github);
        if (githubUrl.hostname === "github.com" || githubUrl.hostname === "www.github.com") {
          githubUsername = githubUrl.pathname.split("/").filter(Boolean)[0] || "";
        }
      } catch {
        githubUsername = "";
      }
    }
    const daysRemaining = Math.max(1, Math.min(800, daysUntil(values.date)));
    const profile = {
      ...DEFAULT_PROFILE,
      name: values.name.trim(),
      university: values.university.trim(),
      degree: values.degree,
      branch: values.branch.trim(),
      current_year: number("year", DEFAULT_PROFILE.current_year ?? 3),
      current_semester: number("semester", DEFAULT_PROFILE.current_semester ?? 6),
      semester: number("semester", DEFAULT_PROFILE.semester),
      problems_solved: number("solved", 0),
      programming_language: values.language,
      weekly_study_hours: values.hours,
      mock_interviews_completed: number("mocks", 0),
      placement_date: values.date,
      github_url: values.github.trim(),
      cgpa: number("cgpa", DEFAULT_PROFILE.cgpa),
      tenth_pct: number("tenth", DEFAULT_PROFILE.tenth_pct),
      twelfth_pct: number("twelfth", DEFAULT_PROFILE.twelfth_pct),
      backlogs: number("backlogs", 0),
      sgpa_history: values.sgpa.trim() ? [Number(values.sgpa)] : [],
      coding_score: dsaScore,
      dsa_proficiency: dsaScore,
      projects: number("projects", 0),
      certifications: 0,
      quant_aptitude: aptitudeScore,
      logical_reasoning: aptitudeScore,
      verbal_ability: aptitudeScore,
      communication: communicationScore,
      internship_months: number("internships", 0),
      interview_readiness: communicationScore,
      extracurricular: 50,
      department: departmentCode(values.branch.trim()),
      days_remaining: daysRemaining,
      target_role: values.role,
      leetcode_username: values.leetcode.trim() || "",
      github_username: githubUsername,
    };
    try {
      store.saveProfile(profile);
      store.clearResult();
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      setStatus("Profile could not be saved in this browser. Check storage permissions and try again.");
      return;
    }
    nav("/dashboard");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found: Record<string, string | undefined> = {};
    cur.fields.forEach((f) => {
      const msg = validate(f, values);
      if (msg) found[f.name] = msg;
    });
    setErrors(found);
    const firstBad = cur.fields.find((f) => found[f.name]);
    if (firstBad) {
      requestAnimationFrame(() => document.getElementById(`ob-${firstBad.name}`)?.focus());
      return;
    }
    if (last) finish();
    else goTo(step + 1);
  };

  const clearDraft = () => {
    if (!window.confirm("Clear all your answers and start over?")) return;
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    setValues(EMPTY);
    setErrors({});
    setMaxStep(0);
    setStatus("");
    goTo(0);
  };

  /* ───── Field renderer ───── */
  const renderField = (f: Field) => {
    const id = `ob-${f.name}`;
    const val = values[f.name] ?? "";
    const err = errors[f.name];
    const hint = typeof f.hint === "function" ? f.hint(values) : f.hint;
    const describedBy = [hint ? `${id}-hint` : "", err ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
    const onBlur = () => setErrors((e) => ({ ...e, [f.name]: validate(f, values) ?? undefined }));
    const options = typeof f.options === "function" ? f.options(values) : f.options;
    const wide = f.full || f.kind === "scale" || f.kind === "choice";

    let control: ReactElement;
    if (f.kind === "scale" || f.kind === "choice") {
      const items: Option[] = f.kind === "scale" ? [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) })) : options ?? [];
      control = (
        <fieldset className="ob-group" aria-describedby={describedBy} aria-invalid={!!err}>
          <legend className="ob-label">{f.label}</legend>
          <div className={`ob-seg ob-seg-${f.kind}`}>
            {items.map((o, i) => (
              <label key={o.value} className="ob-seg-item">
                <input
                  type="radio" name={f.name} value={o.value} checked={val === o.value}
                  id={i === 0 ? id : undefined}
                  onChange={() => { setValue(f.name, o.value); }}
                />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
          {f.scaleLabels && (
            <div className="ob-scale-ends" aria-hidden="true">
              <span>1 · {f.scaleLabels[0]}</span>
              <span>5 · {f.scaleLabels[1]}</span>
            </div>
          )}
        </fieldset>
      );
    } else {
      const common = { id, name: f.name, value: val, "aria-invalid": !!err, "aria-describedby": describedBy, onBlur };
      let input: ReactElement;
      if (f.kind === "select") {
        input = (
          <select {...common} className="ob-input ob-select" onChange={(e) => setValue(f.name, e.target.value)}>
            <option value="" disabled>Select…</option>
            {options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        );
      } else if (f.kind === "date") {
        input = <input {...common} type="date" min={todayISO()} className="ob-input" onChange={(e) => setValue(f.name, e.target.value)} />;
      } else {
        input = (
          <input
            {...common}
            type="text"
            inputMode={f.kind === "number" ? "decimal" : undefined}
            autoComplete={f.autoComplete ?? "off"}
            placeholder={f.placeholder}
            list={f.suggestions ? `${id}-list` : undefined}
            className="ob-input"
            onChange={(e) => setValue(f.name, e.target.value)}
          />
        );
      }
      control = (
        <>
          <label className="ob-label" htmlFor={id}>
            {f.label}
            {f.optional && <span className="ob-opt"> (optional)</span>}
          </label>
          {input}
          {f.suggestions && <datalist id={`${id}-list`}>{f.suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
        </>
      );
    }

    return (
      <div key={f.name} className={`ob-field${wide ? " ob-wide" : ""}`} data-invalid={!!err}>
        {control}
        {hint && !err && <p id={`${id}-hint`} className="ob-hint">{hint}</p>}
        {err && (
          <p id={`${id}-err`} className="ob-error" role="alert">
            <AlertCircle size={15} aria-hidden="true" /> {err}
          </p>
        )}
      </div>
    );
  };

  /* ───── Layout ───── */
  return (
    <div className="ob">
      <div className="ob-shell" ref={shellRef}>
        <aside className="ob-rail" aria-label="Your progress">
          <h1 className="ob-title">Build your readiness profile</h1>
          <p className="ob-sub">About {minutesLeft} {minutesLeft === 1 ? "minute" : "minutes"} left. Your answers save as you go.</p>

          <ol className="ob-steps">
            {STEPS.map((s, i) => {
              const state = i === step ? "current" : i < maxStep ? "done" : "todo";
              return (
                <li key={s.title}>
                  <button
                    type="button" className="ob-step" data-state={state}
                    aria-current={i === step ? "step" : undefined}
                    disabled={i > maxStep} onClick={() => goTo(i)}
                  >
                    <span className="ob-marker">{state === "done" ? <Check size={15} aria-hidden="true" /> : i + 1}</span>
                    <span>{s.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="ob-mobile-progress">
            <span>Step {step + 1} of {STEPS.length}: {cur.title}</span>
            <div className="ob-bar" role="progressbar" aria-label="Onboarding progress" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
              <i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>
          </div>

          {hasAnswers && (
            <button type="button" className="ob-clear" onClick={clearDraft}>Clear answers and start over</button>
          )}
        </aside>

        <form className="ob-main" noValidate onSubmit={onSubmit}>
          <header className="ob-head">
            <div>
              <p className="ob-count">Step {step + 1} of {STEPS.length}</p>
              <h2 className="ob-h2" ref={headingRef} tabIndex={-1}>{cur.title}</h2>
              <p className="ob-blurb">{cur.blurb}</p>
            </div>
            <p className="ob-status" aria-live="polite">{status}</p>
          </header>

          <div className="ob-fields" key={step}>{cur.fields.map(renderField)}</div>

          <div className="ob-actions">
            {step > 0 ? (
              <button type="button" className="ob-btn ob-btn-ghost" onClick={() => goTo(step - 1)}>
                <ArrowLeft size={18} aria-hidden="true" /> Back
              </button>
            ) : <span />}
            <button type="submit" className="ob-btn ob-btn-primary">
              {last ? "Finish and see my results" : "Continue"} <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}