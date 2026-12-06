import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Circle, Clock, Calendar, ArrowRight, Sparkles } from "lucide-react";
import { api, localPredict } from "../services/api";
import { store } from "../components/ui";
import { DEFAULT_PROFILE, type PredictResult, type RoadmapData, type RoadmapTask, type StudentProfile } from "../types";

export default function Roadmap() {
  const nav = useNavigate();
  const [savedProfile] = useState(() => store.loadProfile<StudentProfile | null>(null));
  const profile = savedProfile ?? DEFAULT_PROFILE;
  const gap = store.loadResult<PredictResult>()?.primary_gap ?? localPredict(profile).primary_gap;
  const [roadmap, setRoadmap] = useState<RoadmapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});
  const [activeFilter, setActiveFilter] = useState<string>("ALL");

  useEffect(() => {
    api.roadmap(profile.days_remaining, profile.target_role, gap)
      .then((data) => {
        setRoadmap(data);
        setLoading(false);
      })
      .catch((error) => {
        setLoadError(error instanceof Error ? error.message : "The roadmap service is unavailable.");
        setLoading(false);
      });
  }, [profile.days_remaining, profile.target_role, gap]);

  const toggleTask = (taskId: string) => {
    setCompletedTasks((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const allTasks: RoadmapTask[] = roadmap ? roadmap.weeks.flatMap((w) => w.tasks) : [];
  const completedCount = allTasks.filter((t) => completedTasks[t.id]).length;
  const progressPct = allTasks.length > 0 ? Math.round((completedCount / allTasks.length) * 100) : 0;

  return (
    <div className="page" style={{ maxWidth: 1140 }}>
      <div className="kicker-row rise">
        <span className="kicker-rule" />
        <span className="tech-label">Adaptive Roadmap Engine · Time-Aware Preparation Plan</span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
        <div>
          <h1 className="display rise rise-1" style={{ fontSize: "clamp(30px, 4vw, 46px)", margin: "0 0 6px" }}>
            Personalized Preparation Roadmap
          </h1>
          <p className="rise rise-1" style={{ color: "var(--ink-2)", margin: 0 }}>
            {savedProfile ? "Preparation plan" : "Sample preparation plan"} for <strong>{profile.target_role}</strong> with <strong>{profile.days_remaining} days</strong> remaining.
          </p>
        </div>

        <div className="panel" style={{ padding: "12px 20px", display: "flex", alignItems: "center", gap: 16 }}>
          <div>
            <div className="tech-label">Roadmap Completion</div>
            <div className="mono" style={{ fontSize: 20, fontWeight: 700, color: "var(--action)" }}>
              {completedCount} / {allTasks.length} ({progressPct}%)
            </div>
          </div>
          <div style={{ width: 100 }}>
            <div className="meter"><i style={{ width: `${progressPct}%` }} /></div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="panel panel-pad" style={{ textAlign: "center", padding: "60px 20px" }}>
          <div className="tech-label">Generating Adaptive Timeline…</div>
        </div>
      )}
      {!loading && loadError && <div className="panel panel-pad" role="alert">{loadError}</div>}

      {roadmap && (
        <>
          {/* Timeline Phase Banner */}
          <div className="panel rise rise-2" style={{ padding: "20px 24px", background: "var(--surface-2)", marginBottom: 28, borderColor: "var(--action)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span className="chip chip-ok" style={{ fontSize: 12 }}>
                  <Calendar size={13} /> {roadmap.days_remaining} DAYS REMAINING
                </span>
                <span className="chip chip-warn" style={{ fontSize: 12 }}>
                  <Sparkles size={13} /> {roadmap.phase_name}
                </span>
              </div>
              <div className="tech-label">Strategy: {roadmap.fuzzy_priority}</div>
            </div>
            <p style={{ margin: "12px 0 0", color: "var(--ink-2)", fontSize: 14, lineHeight: 1.6 }}>
              {roadmap.phase_description}
            </p>
          </div>

          {/* Category Filter Pills */}
          <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 24 }}>
            {["ALL", "DSA", "Core CS", "Projects", "Aptitude", "Interview", "Communication"].map((cat) => (
              <button
                key={cat}
                className={`btn btn-sm ${activeFilter === cat ? "btn-primary" : "btn-ghost"}`}
                onClick={() => setActiveFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sequential Week-by-Week Plan */}
          <div style={{ display: "grid", gap: 24 }}>
            {roadmap.weeks.map((week) => {
              const filteredTasks = activeFilter === "ALL"
                ? week.tasks
                : week.tasks.filter((t) => t.category.toLowerCase().includes(activeFilter.toLowerCase()));

              if (filteredTasks.length === 0) return null;

              return (
                <section key={week.week_number} className="panel panel-pad rise rise-3">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "1px solid var(--line)", paddingBottom: 12 }}>
                    <div>
                      <span className="tech-label" style={{ color: "var(--action)" }}>WEEK {week.week_number}</span>
                      <h3 className="display" style={{ fontSize: 22, margin: "4px 0 0" }}>
                        {week.focus_title}
                      </h3>
                    </div>
                    <span className="chip chip-ok" style={{ fontSize: 11 }}>
                      Milestone: {week.milestone}
                    </span>
                  </div>

                  <div style={{ display: "grid", gap: 12 }}>
                    {filteredTasks.map((task) => {
                      const isDone = completedTasks[task.id] || false;
                      return (
                        <div
                          key={task.id}
                          className="panel"
                          onClick={() => toggleTask(task.id)}
                          style={{
                            padding: "14px 18px",
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 14,
                            cursor: "pointer",
                            background: isDone ? "rgba(59, 130, 246, 0.05)" : "var(--surface)",
                            borderColor: isDone ? "var(--action)" : "var(--line)",
                            transition: "all 0.2s ease",
                          }}
                        >
                          <div style={{ marginTop: 2 }}>
                            {isDone ? (
                              <CheckCircle2 size={20} color="var(--action)" />
                            ) : (
                              <Circle size={20} color="var(--ink-3)" />
                            )}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                              <strong style={{ fontSize: 15, textDecoration: isDone ? "line-through" : "none", color: isDone ? "var(--ink-2)" : "var(--ink)" }}>
                                {task.title}
                              </strong>
                              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                <span className="chip" style={{ background: "rgba(255,255,255,0.06)", fontSize: 10 }}>
                                  {task.category}
                                </span>
                                <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)", display: "flex", alignItems: "center", gap: 4 }}>
                                  <Clock size={11} /> {task.time_estimate}
                                </span>
                              </div>
                            </div>
                            <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--ink-2)", lineHeight: 1.5 }}>
                              {task.description}
                            </p>
                            {task.platform && (
                              <div className="mono" style={{ fontSize: 11, color: "var(--action)", marginTop: 6 }}>
                                Platform / Resource: {task.platform}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 32, paddingTop: 20, borderTop: "1px solid var(--line)" }}>
            <button className="btn btn-ghost" onClick={() => nav("/dsa")}>
              Practice Curated 150 DSA Questions <ArrowRight size={15} />
            </button>
            <button className="btn btn-primary" onClick={() => nav("/predict")}>
              Re-evaluate Placement Readiness <ArrowRight size={15} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
