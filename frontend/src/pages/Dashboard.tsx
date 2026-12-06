import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, RefreshCw } from "lucide-react";
import { api, localPredict } from "../services/api";
import { ReadinessCard, SignalBar, StatusChip, store } from "../components/ui";
import { DEFAULT_PROFILE, type PredictResult, type RecalculateResult, type RoadmapWeek, type StudentProfile } from "../types";
import "./Dashboard.css";

const sampleTrend = [62, 66, 68, 73, 77, 80, 84.7].map((probability, index) => ({
  label: `Term ${index + 1}`,
  probability,
}));
const dateLabel = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });

export default function Dashboard() {
  const [savedProfile] = useState(() => store.loadProfile<StudentProfile | null>(null));
  const sample = savedProfile === null;
  const [profile, setProfile] = useState(savedProfile ?? DEFAULT_PROFILE);
  const [result, setResult] = useState(() => sample ? localPredict(DEFAULT_PROFILE) : store.loadResult<PredictResult>());
  const [assessmentError, setAssessmentError] = useState(false);
  const firstAssessment = useRef<Promise<PredictResult> | null>(null);
  const [week, setWeek] = useState<RoadmapWeek | null>(null);
  const [roadmapUnavailable, setRoadmapUnavailable] = useState(false);
  const [reassessing, setReassessing] = useState(false);
  const [reassessResult, setReassessResult] = useState<RecalculateResult | null>(null);
  const [reassessError, setReassessError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const gap = result?.primary_gap;

  useEffect(() => {
    if (sample || store.loadResult<PredictResult>()) return;
    let active = true;
    firstAssessment.current ??= api.predict(profile);
    firstAssessment.current.then((prediction) => {
      if (!active) return;
      store.saveResult(prediction, profile);
      setResult(prediction);
    }).catch(() => {
      if (active) setAssessmentError(true);
    });
    return () => { active = false; };
  }, [profile, sample]);

  useEffect(() => {
    if (!gap) return;
    let active = true;
    api.roadmap(profile.days_remaining, profile.target_role, gap).then((data) => {
      if (!active) return;
      setWeek(data.weeks[0] ?? null);
      setRoadmapUnavailable(!data.weeks.length);
    }).catch(() => {
      if (active) setRoadmapUnavailable(true);
    });
    return () => { active = false; };
  }, [profile.days_remaining, profile.target_role, gap]);

  async function handleRecalculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setReassessing(true);
    setReassessError("");
    try {
      const updated = await api.recalculate({
        current_profile: profile,
        completed_dsa_count: Number(fields.get("dsa")),
        new_projects_count: Number(fields.get("projects")),
        mock_interview_completed: fields.has("mockInterview"),
      });
      const prediction = await api.predict(updated.updated_profile);
      store.saveProfile(updated.updated_profile);
      store.saveResult(prediction, updated.updated_profile);
      if (updated.updated_profile.days_remaining !== profile.days_remaining ||
          updated.updated_profile.target_role !== profile.target_role || prediction.primary_gap !== gap) {
        setWeek(null);
        setRoadmapUnavailable(false);
      }
      setProfile(updated.updated_profile);
      setResult(prediction);
      setReassessResult(updated);
    } catch (error) {
      setReassessError(error instanceof Error ? error.message : "Could not recalculate readiness.");
    } finally {
      setReassessing(false);
    }
  }

  const trend = sample ? sampleTrend : store.loadPredictionHistory(profile)
    .filter((point) => point.model === result?.model_used)
    .slice(-8)
    .map((point) => ({ label: dateLabel.format(point.at), probability: point.probability }));
  const nextStep = gap && /communication|interview/i.test(gap)
    ? "Practice a mock interview and explain one project aloud."
    : result?.recommendations[0] ?? "Start with the first task in your roadmap.";
  const showGap = gap && gap.toLowerCase() !== "none";

  return (
    <div className="page dashboard">
      <header className="page-heading">
        <div>
          <h1 className="page-title">{sample ? "Readiness dashboard" : profile.name || "Your readiness dashboard"}</h1>
          <p>{sample ? "Explore with a sample student profile." : `${profile.target_role} · Semester ${profile.semester}`}</p>
        </div>
        {result && !sample && (
          <button className="btn btn-ghost" type="button" onClick={() => dialog.current?.showModal()}>
            <RefreshCw size={15} aria-hidden="true" /> Recalculate readiness
          </button>
        )}
      </header>

      {!result && (
        <section className="panel panel-pad" role={assessmentError ? "alert" : "status"}>
          {assessmentError ? (
            <>
              <p>We couldn’t load your readiness estimate.</p>
              <Link className="btn btn-primary" to="/predict">Run readiness analysis</Link>
            </>
          ) : "Calculating your readiness…"}
        </section>
      )}

      {result && (
        <>
          <div className="grid-2">
            <ReadinessCard result={result} sample={sample} />
            <section className="panel panel-pad dashboard-next">
              <h2 className="section-title">Your next step</h2>
              <p className="dashboard-task">{nextStep}</p>
              {showGap && <p className="secondary-text">Focus area · {gap}</p>}
              <Link className="btn btn-primary" to={sample ? "/onboarding" : "/roadmap"}>
                {sample ? "Build my readiness profile" : "Open preparation roadmap"} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </section>
          </div>

          <dl className="panel panel-pad dashboard-overview">
            <div>
              <dt>Estimated placement probability</dt>
              <dd>{result.placement_probability.toFixed(1)}%</dd>
              <StatusChip status={result.placement_status} />
            </div>
            <div>
              <dt>Time until placements</dt>
              <dd>{result.days_remaining} days</dd>
            </div>
            <div>
              <dt>Preparation stage</dt>
              <dd>{result.current_stage}</dd>
            </div>
          </dl>

          <div className="grid-2">
            <section className="panel panel-pad">
              <div className="section-heading">
                <h2 className="section-title">Week 1 plan</h2>
                {sample && <span className="chip chip-warn">Sample roadmap</span>}
              </div>
              {week ? (
                <ul className="dashboard-tasks">
                  {week.tasks.map((task) => (
                    <li key={task.id}>
                      <strong>{task.title}</strong>
                      <span>{task.category} · {task.time_estimate}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="secondary-text" role="status">{roadmapUnavailable ? "The weekly plan is currently unavailable." : "Loading the weekly plan…"}</p>}
              <Link className="btn btn-ghost" to="/roadmap">View full roadmap <ArrowRight size={15} aria-hidden="true" /></Link>
            </section>

            <section className="panel panel-pad">
              <h2 className="section-title">Skill breakdown</h2>
              <div className="dashboard-signals">
                {Object.entries(result.breakdown).map(([label, value]) => (
                  <SignalBar key={label} label={label[0].toUpperCase() + label.slice(1)} value={value} />
                ))}
              </div>
              <Link className="btn btn-ghost" to="/skill-gap">Explore skill gaps <ArrowRight size={15} aria-hidden="true" /></Link>
            </section>
          </div>

          <section className="panel panel-pad">
            <div className="section-heading">
              <h2 className="section-title">Placement probability over time</h2>
              {sample && <span className="chip chip-warn">Sample data</span>}
            </div>
            <p className="secondary-text">{sample ? "Illustrative estimates across seven terms." : "Recent estimates from this browser using the current model."}</p>
            {trend.length >= 2 ? (
              <div className="dashboard-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="var(--line)" />
                    <XAxis dataKey="label" minTickGap={16} tick={{ fill: "var(--ink-2)", fontSize: 12 }} />
                    <YAxis width={42} domain={[0, 100]} tick={{ fill: "var(--ink-2)", fontSize: 12 }} unit="%" />
                    <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--line-strong)" }} />
                    <Line name="Estimated probability" type="linear" dataKey="probability" unit="%" stroke="var(--chart-1)" strokeWidth={2.5} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : <p>Run at least two analyses with the same model to see a trend.</p>}
          </section>
        </>
      )}

      <dialog
        ref={dialog}
        className="panel panel-pad dashboard-dialog"
        aria-labelledby="reassess-title"
        onCancel={(event) => { if (reassessing) event.preventDefault(); }}
        onClose={() => { setReassessResult(null); setReassessError(""); }}
      >
        <h2 className="section-title" id="reassess-title">Recalculate readiness</h2>
        {reassessResult ? (
          <>
            <p role="status">Readiness changed from {reassessResult.old_readiness} to {reassessResult.new_readiness} / 100.</p>
            <ul className="dashboard-tasks">
              {reassessResult.what_changed.map((change) => (
                <li key={change.metric}>{change.metric} <strong>{change.delta}</strong></li>
              ))}
            </ul>
            <button className="btn btn-primary" type="button" onClick={() => dialog.current?.close()}>Done</button>
          </>
        ) : (
          <form onSubmit={handleRecalculate}>
            <p className="secondary-text">Log what you’ve completed since your last analysis.</p>
            <fieldset disabled={reassessing}>
              <label>DSA questions completed <input className="input-text" name="dsa" type="number" min="0" max="50" defaultValue="0" required /></label>
              <label>New projects completed <input className="input-text" name="projects" type="number" min="0" max="5" defaultValue="0" required /></label>
              <label className="dashboard-check"><input name="mockInterview" type="checkbox" /> Completed a mock interview</label>
            </fieldset>
            {reassessError && <p role="alert">{reassessError}</p>}
            <div className="page-actions">
              <button className="btn btn-ghost" type="button" disabled={reassessing} onClick={() => dialog.current?.close()}>Cancel</button>
              <button className="btn btn-primary" type="submit" disabled={reassessing}>{reassessing ? "Recalculating…" : "Recalculate"}</button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
