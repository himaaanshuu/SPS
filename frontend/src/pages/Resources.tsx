import { useState, useEffect } from "react";
import { ExternalLink } from "lucide-react";
import { api } from "../services/api";
import { store } from "../components/ui";
import { DEFAULT_PROFILE, type LearningResource } from "../types";

export default function Resources() {
  const [profile] = useState(() => store.loadProfile(DEFAULT_PROFILE));
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("All");

  useEffect(() => {
    const gaps = [profile.dsa_proficiency < 75 ? "DSA" : "", profile.communication < 75 ? "Communication" : ""].filter(Boolean);
    api.resources(gaps)
      .then((res) => {
        setResources(res.resources);
        setLoading(false);
      })
      .catch((error) => {
        setLoadError(error instanceof Error ? error.message : "The resource service is unavailable.");
        setLoading(false);
      });
  }, [profile.dsa_proficiency, profile.communication]);

  const skills = ["All", ...Array.from(new Set(resources.map((r) => r.skill)))];

  const filtered = selectedSkill === "All"
    ? resources
    : resources.filter((r) => r.skill.toLowerCase() === selectedSkill.toLowerCase());

  return (
    <div className="page" style={{ maxWidth: 1140 }}>
      <div className="kicker-row rise">
        <span className="kicker-rule" />
        <span className="tech-label">Resource Engine · Gap-Mapped Educational Materials</span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <div>
          <h1 className="display rise rise-1" style={{ fontSize: "clamp(30px, 4vw, 46px)", margin: "0 0 6px" }}>
            Recommended Learning Resources
          </h1>
          <p className="rise rise-1" style={{ color: "var(--ink-2)", margin: 0 }}>
            Curated documentation, courses, books, and practice platforms mapped to your identified placement gaps.
          </p>
        </div>
      </div>

      {/* Skill Filter Tabs */}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 24 }}>
        {skills.map((s) => (
          <button
            key={s}
            className={`btn btn-sm ${selectedSkill === s ? "btn-primary" : "btn-ghost"}`}
            onClick={() => setSelectedSkill(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="panel panel-pad" style={{ textAlign: "center", padding: "50px 20px" }}>
          <div className="tech-label">Loading Resources…</div>
        </div>
      ) : loadError ? (
        <div className="panel panel-pad" role="alert">{loadError}</div>
      ) : filtered.length === 0 ? (
        <div className="panel panel-pad">No resources are available for this filter.</div>
      ) : (
        <div className="grid-2 rise rise-2">
          {filtered.map((r) => (
            <div key={r.id} className="panel panel-pad" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span className="chip chip-ok" style={{ fontSize: 11 }}>
                    {r.skill} · {r.topic}
                  </span>
                  <span className="chip" style={{ background: "rgba(255,255,255,0.06)", fontSize: 10 }}>
                    {r.type}
                  </span>
                </div>

                <h3 className="display" style={{ fontSize: 19, margin: "0 0 8px" }}>
                  {r.title}
                </h3>
                <div className="tech-label" style={{ color: "var(--action)", marginBottom: 10 }}>
                  Provider: {r.provider} · Level: {r.level}
                </div>
                <p style={{ color: "var(--ink-2)", fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                  {r.description}
                </p>
              </div>

              <div style={{ marginTop: 20, paddingTop: 14, borderTop: "1px solid var(--line)", display: "flex", justifyContent: "flex-end" }}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm"
                  style={{ gap: 6 }}
                >
                  Visit Resource <ExternalLink size={12} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
