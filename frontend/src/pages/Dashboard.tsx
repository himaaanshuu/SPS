import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { ArrowRight, RefreshCw, Calendar } from "lucide-react";
import { api, localPredict } from "../services/api";
import { store, useCountUp, StatusChip } from "../components/ui";
import { DEFAULT_PROFILE, type PredictResult, type StudentProfile, type RecalculateResult } from "../types";

export default function Dashboard() {
  const nav = useNavigate();
  const [profile, setProfile] = useState<StudentProfile>(() => store.loadProfile(DEFAULT_PROFILE));
  const [result, setResult] = useState<PredictResult | null>(() => {
    const loaded = store.loadResult<PredictResult>();
    return loaded || localPredict(store.loadProfile(DEFAULT_PROFILE));
  });
  const [health, setHealth] = useState<{ trained: boolean } | null>(null);

  // Reassessment modal state
  const [reassessing, setReassessing] = useState(false);
  const [reassessModalOpen, setReassessModalOpen] = useState(false);
  const [completedDsaCount, setCompletedDsaCount] = useState(0);
  const [newProjectsCount, setNewProjectsCount] = useState(0);
  const [mockInterviewDone, setMockInterviewDone] = useState(false);
  const [reassessResult, setReassessResult] = useState<RecalculateResult | null>(null);
  const [reassessError, setReassessError] = useState("");

  const prob = useCountUp(result?.placement_probability ?? 84.7);
  const ready = useCountUp(result?.readiness_score ?? 82.0);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth({ trained: false }));
    if (!store.loadResult<PredictResult>()) {
      api.predict(profile)
        .then((prediction) => {
          setResult(prediction);
          store.saveResult(prediction);
        })
        .catch((error) => console.error("Could not load a placement prediction:", error));
    }
  }, [profile]);

  const handleRecalculate = async () => {
    setReassessing(true);
    setReassessError("");
    try {
      const res = await api.recalculate({
        current_profile: profile,
        completed_dsa_count: completedDsaCount,
        new_projects_count: newProjectsCount,
        mock_interview_completed: mockInterviewDone,
      });
      setReassessResult(res);
      setProfile(res.updated_profile);
      store.saveProfile(res.updated_profile);

      // Re-run prediction with updated profile
      const updatedPred = await api.predict(res.updated_profile);
      setResult(updatedPred);
      store.saveResult(updatedPred);
    } catch (error) {
      setReassessError(error instanceof Error ? error.message : "Could not recalculate readiness.");
    } finally {
      setReassessing(false);
    }
  };

  const radar = result ? [
    { s: "Academic", v: result.breakdown.academic },
    { s: "Technical", v: result.breakdown.technical },
    { s: "Aptitude", v: result.breakdown.aptitude },
    { s: "Communication", v: result.breakdown.communication },
    { s: "Experience", v: result.breakdown.experience },
  ] : [];

  const trend = [62, 66, 68, 73, 77, 80, result?.placement_probability ?? 84.7].map((v, i) => ({ t: `Sem ${i + 1}`, v }));

  return (
    <div className="page">
      <div className="kicker-row rise">
        <span className="kicker-rule" />
        <span className="tech-label">PlacementIQ Student Intelligence Dashboard · {profile.branch || "CSE"}</span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <div>
          <h1 className="display rise rise-1" style={{ fontSize: "clamp(30px, 4vw, 46px)", margin: 0 }}>
            {profile.name || "Aarav Sharma"}
          </h1>
          <p className="rise rise-1" style={{ color: "var(--ink-2)", margin: "6px 0 0" }}>
            Target Role: <strong>{profile.target_role || "Software Engineer"}</strong> · Semester {profile.semester || 6}
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setReassessModalOpen(true)}>
            <RefreshCw size={13} /> Recalculate Readiness
          </button>
          <span className={`chip ${health?.trained ? "chip-ok" : "chip-warn"} mono`} style={{ fontSize: 11 }}>
            title={result?.model_used}
            {health?.trained ? "● TRAINED MODEL" : "○ DEMO / HEURISTIC"}
          </span>
        </div>
      </div>

      {/* Immediate 4-Metric Grid answering the 4 Core Questions */}
      <div className="grid-4 rise rise-1" style={{ marginBottom: 24 }}>
        {/* Metric 1 */}
        <div className="panel panel-pad">
          <div className="tech-label">Your Placement Readiness</div>
          <div className="metric-lg" style={{ color: "var(--action)", marginTop: 6 }}>
            {ready.toFixed(0)} <span style={{ fontSize: 16, color: "var(--ink-3)" }}>/ 100</span>
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 6 }}>
            Band: <strong>{result?.readiness_band || "VERY HIGH"}</strong>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="panel panel-pad">
          <div className="tech-label">Estimated Probability</div>
          <div className="metric-lg" style={{ marginTop: 6 }}>
            {prob.toFixed(1)}<span style={{ fontSize: "0.5em" }}>%</span>
          </div>
          <div style={{ marginTop: 6 }}>
            <StatusChip status={result?.placement_status || "LIKELY TO BE PLACED"} />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="panel panel-pad">
          <div className="tech-label">Days Left Until Placements</div>
          <div className="metric-lg" style={{ marginTop: 6 }}>
            {profile.days_remaining} <span style={{ fontSize: 16, color: "var(--ink-3)" }}>days</span>
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 6 }}>
            Urgency: <strong>{result?.placement_risk === "LOW" ? "Managed Pace" : "Intensive Sprint"}</strong>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="panel panel-pad">
          <div className="tech-label">Current Preparation Stage</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "var(--ink)", marginTop: 10 }}>
            {result?.current_stage || "Interview Preparation"}
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 4 }}>
            Priority: <strong>{result?.fuzzy_explanation?.recommended_priority || "ACCELERATION"}</strong>
          </div>
        </div>
      </div>

      {/* Strengths, Gaps, and Weekly Plan */}
      <div className="grid-2 rise rise-2" style={{ marginBottom: 24 }}>
        <section className="panel panel-pad">
          <h2 className="display" style={{ fontSize: 20, margin: "0 0 16px" }}>
            Signals & Intelligence Drivers
          </h2>

          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ padding: "12px 14px", background: "rgba(59, 130, 246, 0.08)", borderRadius: 6, borderLeft: "3px solid var(--action)" }}>
              <div className="tech-label" style={{ color: "var(--action)", marginBottom: 4 }}>Biggest Strength</div>
              <strong style={{ fontSize: 14 }}>DSA Problem Solving & Consistency</strong>
              <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 2 }}>
                High LeetCode medium solved ratio and zero active backlogs.
              </div>
            </div>

            <div style={{ padding: "12px 14px", background: "rgba(234, 179, 8, 0.08)", borderRadius: 6, borderLeft: "3px solid #eab308" }}>
              <div className="tech-label" style={{ color: "#eab308", marginBottom: 4 }}>Primary Skill Gap</div>
              <strong style={{ fontSize: 14 }}>{result?.primary_gap || "Communication & Behavioral Interview Rounds"}</strong>
              <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 2 }}>
                Mock technical verbal narration is currently the primary limiting factor.
              </div>
            </div>
          </div>

          <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>Fuzzy Centroid Defuzzification Active</span>
            <button className="btn btn-ghost btn-sm" onClick={() => nav("/skill-gap")}>
              Detailed Skill Gap Analysis →
            </button>
          </div>
        </section>

        <section className="panel panel-pad">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 className="display" style={{ fontSize: 20, margin: 0 }}>
              This Week's Action Plan
            </h2>
            <span className="chip chip-ok" style={{ fontSize: 11 }}>
              <Calendar size={11} /> WEEK 1 OF SPRINT
            </span>
          </div>

          <div style={{ display: "grid", gap: 10 }}>
            {[
              { t: "12 Curated DSA Questions", d: "Arrays, Two Pointers & Binary Search", tag: "DSA" },
              { t: "2 Timed Quantitative Aptitude Tests", d: "Time-Speed-Distance & Work-Rate on IndiaBIX", tag: "Aptitude" },
              { t: "1 Peer Technical Mock Interview", d: "Solve 1 Medium live with speech narration", tag: "Interview" },
              { t: "Deploy Capstone Project Link", d: "Publish live URL and system architecture diagram", tag: "Projects" },
            ].map((item) => (
              <div key={item.t} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", background: "rgba(255,255,255,0.02)", borderRadius: 6, border: "1px solid var(--line)" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{item.t}</div>
                  <div style={{ fontSize: 11, color: "var(--ink-2)" }}>{item.d}</div>
                </div>
                <span className="chip" style={{ fontSize: 10, background: "rgba(255,255,255,0.06)" }}>{item.tag}</span>
              </div>
            ))}
          </div>

          <button className="btn btn-primary" style={{ width: "100%", marginTop: 16 }} onClick={() => nav("/roadmap")}>
            Open Full Adaptive Roadmap <ArrowRight size={15} />
          </button>
        </section>
      </div>

      {/* Visual Analytics Grid: Radar & Trajectory */}
      <div className="grid-2 rise rise-3">
        <section className="panel panel-pad">
          <div className="section-head" style={{ margin: "0 0 8px", display: "flex", justifyContent: "space-between" }}>
            <h3 className="display" style={{ fontSize: 20, margin: 0 }}>5-Axis Skill Radar</h3>
            <span className="tech-label">Holistic Profile</span>
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar}>
                <PolarGrid stroke="var(--line-strong)" />
                <PolarAngleAxis dataKey="s" tick={{ fill: "var(--ink-2)", fontSize: 11 }} />
                <Radar dataKey="v" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.25} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel panel-pad">
          <div className="section-head" style={{ margin: "0 0 8px", display: "flex", justifyContent: "space-between" }}>
            <h3 className="display" style={{ fontSize: 20, margin: 0 }}>Probability Trajectory</h3>
            <span className="tech-label">Academic Terms</span>
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid stroke="var(--line)" />
                <XAxis dataKey="t" tick={{ fill: "var(--ink-3)", fontSize: 11 }} />
                <YAxis domain={[50, 100]} tick={{ fill: "var(--ink-3)", fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--line-strong)" }} />
                <Line type="monotone" dataKey="v" stroke="var(--chart-1)" strokeWidth={2.5} dot={{ r: 4, fill: "var(--chart-1)" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Recalculate Readiness Modal */}
      {reassessModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div className="panel panel-pad" style={{ maxWidth: 560, width: "100%", background: "var(--bg-deep)" }}>
            <h3 className="display" style={{ fontSize: 24, margin: "0 0 8px" }}>
              Continuous Reassessment Engine
            </h3>
            <p style={{ fontSize: 13, color: "var(--ink-2)", margin: "0 0 20px" }}>
              Log recently completed preparation milestones to recalculate your real-time placement readiness score.
            </p>

            <div style={{ display: "grid", gap: 14 }}>
              <div>
                <label className="tech-label">Completed DSA Questions Since Last Assessment</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  className="input-text"
                  value={completedDsaCount}
                  onChange={(e) => setCompletedDsaCount(Number(e.target.value))}
                  style={{ marginTop: 4 }}
                />
              </div>

              <div>
                <label className="tech-label">New Demonstration Projects Completed</label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  className="input-text"
                  value={newProjectsCount}
                  onChange={(e) => setNewProjectsCount(Number(e.target.value))}
                  style={{ marginTop: 4 }}
                />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0" }}>
                <input
                  type="checkbox"
                  id="mock-check"
                  checked={mockInterviewDone}
                  onChange={(e) => setMockInterviewDone(e.target.checked)}
                  style={{ width: 18, height: 18, accentColor: "var(--action)" }}
                />
                <label htmlFor="mock-check" style={{ fontSize: 14, cursor: "pointer" }}>
                  Completed 1-on-1 Mock Technical Interview
                </label>
              </div>

              {reassessResult && (
                <div className="panel" style={{ padding: 14, background: "rgba(59, 130, 246, 0.08)", borderColor: "var(--action)" }}>
                  <div className="tech-label" style={{ color: "var(--action)", marginBottom: 6 }}>
                    What Changed in Your Profile?
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>
                    Old: {reassessResult.old_readiness}% → New: {reassessResult.new_readiness}% (+{reassessResult.readiness_delta}%)
                  </div>
                  <div style={{ display: "grid", gap: 4, marginTop: 8 }}>
                    {reassessResult.what_changed.map((c) => (
                      <div key={c.metric} style={{ fontSize: 12, display: "flex", justifyContent: "space-between" }}>
                        <span>{c.metric}</span>
                        <strong className="mono" style={{ color: "var(--action)" }}>{c.delta}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {reassessError && (
                <p role="alert" style={{ color: "var(--danger, #f87171)", fontSize: 13 }}>
                  {reassessError}
                </p>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 }}>
              <button className="btn btn-ghost" onClick={() => { setReassessModalOpen(false); setReassessResult(null); setReassessError(""); }}>
                Close
              </button>
              <button className="btn btn-primary" onClick={handleRecalculate} disabled={reassessing}>
                {reassessing ? "Evaluating Neuro-Fuzzy Delta…" : "Recalculate Now"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
