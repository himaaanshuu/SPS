import { useState, useEffect } from "react";
import { ExternalLink, CheckCircle2, Circle, Clock, Sparkles, Search } from "lucide-react";
import { api } from "../services/api";
import { store } from "../components/ui";
import { DEFAULT_PROFILE, type DsaQuestion } from "../types";

const TOPICS = [
  "All Topics",
  "Arrays",
  "Strings",
  "Hashing",
  "Two Pointers",
  "Sliding Window",
  "Binary Search",
  "Linked List",
  "Stack",
  "Queue",
  "Trees",
  "BST",
  "Heap",
  "Graphs",
  "Greedy",
  "Backtracking",
  "Dynamic Programming",
];

export default function DsaCurriculum() {
  const [profile] = useState(() => store.loadProfile(DEFAULT_PROFILE));
  const [questions, setQuestions] = useState<DsaQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("All Topics");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [completed, setCompleted] = useState<Record<number, boolean>>({});

  useEffect(() => {
    // If student has low DSA score, pass Trees & DP as weak topics
    const weak = profile.dsa_proficiency < 75 ? ["Trees", "Dynamic Programming", "Graphs"] : [];
    api.dsaCurriculum(undefined, weak)
      .then((res) => {
        setQuestions(res.questions);
        setLoading(false);
      })
      .catch((error) => {
        setLoadError(error instanceof Error ? error.message : "The curriculum service is unavailable.");
        setLoading(false);
      });
  }, [profile.dsa_proficiency]);

  const toggleComplete = (id: number) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filtered = questions.filter((q) => {
    const matchTopic = selectedTopic === "All Topics" || q.topic.toLowerCase() === selectedTopic.toLowerCase();
    const matchDiff = selectedDifficulty === "All" || q.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();
    const matchSearch = q.title.toLowerCase().includes(searchQuery.toLowerCase()) || q.topic.toLowerCase().includes(searchQuery.toLowerCase());
    return matchTopic && matchDiff && matchSearch;
  });

  const totalCompleted = questions.filter((q) => completed[q.id]).length;
  const completionPct = questions.length > 0 ? Math.round((totalCompleted / questions.length) * 100) : 0;

  return (
    <div className="page" style={{ maxWidth: 1140 }}>
      <div className="kicker-row rise">
        <span className="kicker-rule" />
        <span className="tech-label">Curriculum Intelligence · 150 Core DSA Placement Questions</span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <div>
          <h1 className="display rise rise-1" style={{ fontSize: "clamp(30px, 4vw, 46px)", margin: "0 0 6px" }}>
            150 Curated DSA Curriculum
          </h1>
          <p className="rise rise-1" style={{ color: "var(--ink-2)", margin: 0 }}>
            Prioritized by your skill gaps across 16 canonical algorithmic categories with live LeetCode problem links.
          </p>
        </div>

        <div className="panel" style={{ padding: "12px 20px", display: "flex", alignItems: "center", gap: 16 }}>
          <div>
            <div className="tech-label">Curriculum Progress</div>
            <div className="mono" style={{ fontSize: 20, fontWeight: 700, color: "var(--action)" }}>
              {totalCompleted} / {questions.length} ({completionPct}%)
            </div>
          </div>
          <div style={{ width: 100 }}>
            <div className="meter"><i style={{ width: `${completionPct}%` }} /></div>
          </div>
        </div>
      </div>

      {/* Weakness recommendation callout */}
      {profile.dsa_proficiency < 75 && (
        <div className="panel rise rise-2" style={{ padding: "14px 18px", background: "var(--surface-2)", borderColor: "var(--action)", marginBottom: 20, display: "flex", alignItems: "center", gap: 12 }}>
          <Sparkles size={20} color="var(--action)" />
          <div style={{ fontSize: 13, color: "var(--ink)" }}>
            <strong>Skill Gap Detection:</strong> Based on your profile, questions in <strong>Trees</strong>, <strong>Graphs</strong>, and <strong>Dynamic Programming</strong> are highlighted as high-priority gaps.
          </div>
        </div>
      )}

      {/* Filters and Search Bar */}
      <div className="panel panel-pad rise rise-2" style={{ padding: "16px 20px", marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          {/* Search */}
          <div style={{ position: "relative", minWidth: 260, flex: 1 }}>
            <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--ink-3)" }} />
            <input
              type="text"
              className="input-text"
              style={{ paddingLeft: 34 }}
              placeholder="Search problem title or topic…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Difficulty Filter */}
          <div style={{ display: "flex", gap: 6 }}>
            {["All", "Easy", "Medium", "Hard"].map((diff) => (
              <button
                key={diff}
                className={`btn btn-sm ${selectedDifficulty === diff ? "btn-primary" : "btn-ghost"}`}
                onClick={() => setSelectedDifficulty(diff)}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        {/* Topic Horizontal Scroll */}
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingTop: 14, marginTop: 12, borderTop: "1px solid var(--line)" }}>
          {TOPICS.map((top) => (
            <button
              key={top}
              className={`btn btn-sm ${selectedTopic === top ? "btn-primary" : "btn-ghost"}`}
              style={{ whiteSpace: "nowrap" }}
              onClick={() => setSelectedTopic(top)}
            >
              {top}
            </button>
          ))}
        </div>
      </div>

      {/* Question Table / Grid */}
      {loading ? (
        <div className="panel panel-pad" style={{ textAlign: "center", padding: "50px 20px" }}>
          <div className="tech-label">Loading Curriculum…</div>
        </div>
      ) : (
        loadError ? (
          <div className="panel panel-pad" role="alert">{loadError}</div>
        ) : (
        <div className="panel panel-pad rise rise-3">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span className="tech-label">Showing {filtered.length} Problems</span>
            <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>Sorted by algorithmic relevance</span>
          </div>

          <div style={{ display: "grid", gap: 10 }}>
            {filtered.map((q) => {
              const isDone = completed[q.id] || false;
              return (
                <div
                  key={q.id}
                  className="panel"
                  style={{
                    padding: "12px 16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    background: isDone ? "rgba(59, 130, 246, 0.04)" : "var(--surface)",
                    borderColor: q.is_recommended ? "var(--action)" : "var(--line)",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
                    <button
                      onClick={() => toggleComplete(q.id)}
                      style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: isDone ? "var(--action)" : "var(--ink-3)" }}
                      aria-label="Toggle completion status"
                    >
                      {isDone ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                    </button>

                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <span className="mono" style={{ fontSize: 12, color: "var(--ink-3)", minWidth: 28 }}>
                        #{q.id}
                      </span>
                      <strong style={{ fontSize: 14, color: isDone ? "var(--ink-2)" : "var(--ink)", textDecoration: isDone ? "line-through" : "none" }}>
                        {q.title}
                      </strong>
                      {q.is_recommended && (
                        <span className="chip chip-ok" style={{ fontSize: 10, padding: "2px 8px" }}>
                          Target Gap
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span className="chip" style={{ background: "rgba(255,255,255,0.05)", fontSize: 11 }}>
                      {q.topic}
                    </span>
                    <span
                      className="chip"
                      style={{
                        fontSize: 11,
                        background:
                          q.difficulty === "Easy" ? "rgba(34, 197, 94, 0.15)" :
                          q.difficulty === "Medium" ? "rgba(234, 179, 8, 0.15)" : "rgba(239, 68, 68, 0.15)",
                        color:
                          q.difficulty === "Easy" ? "#4ade80" :
                          q.difficulty === "Medium" ? "#fde047" : "#f87171",
                      }}
                    >
                      {q.difficulty}
                    </span>
                    <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>
                      <Clock size={11} style={{ verticalAlign: "middle", marginRight: 3 }} />{q.time_minutes}m
                    </span>
                    <a
                      href={q.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm"
                      style={{ padding: "4px 8px" }}
                      title={`Open on ${q.platform}`}
                    >
                      {q.platform} <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        )
      )}
    </div>
  );
}
