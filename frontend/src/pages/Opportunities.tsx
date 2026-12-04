import { useState, useEffect } from "react";
import { ExternalLink, MapPin, DollarSign, ShieldCheck } from "lucide-react";
import { api } from "../services/api";
import { store } from "../components/ui";
import { DEFAULT_PROFILE, type Opportunity } from "../types";

export default function Opportunities() {
  const [profile] = useState(() => store.loadProfile(DEFAULT_PROFILE));
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    api.opportunities(profile.target_role || "Software Engineer", profile.cgpa)
      .then((res) => {
        setOpportunities(res.opportunities);
        setLoading(false);
      })
      .catch((error) => {
        setLoadError(error instanceof Error ? error.message : "The opportunity service is unavailable.");
        setLoading(false);
      });
  }, [profile.target_role, profile.cgpa]);

  return (
    <div className="page" style={{ maxWidth: 1140 }}>
      <div className="kicker-row rise">
        <span className="kicker-rule" />
        <span className="tech-label">Opportunity Engine · OpportunityProvider Abstraction</span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <div>
          <h1 className="display rise rise-1" style={{ fontSize: "clamp(30px, 4vw, 46px)", margin: "0 0 6px" }}>
            Internship & Placement Opportunities
          </h1>
          <p className="rise rise-1" style={{ color: "var(--ink-2)", margin: 0 }}>
            Matched against your target role (<strong>{profile.target_role}</strong>) and minimum CGPA criteria ({profile.cgpa.toFixed(2)}).
          </p>
        </div>

        <div className="panel" style={{ padding: "8px 16px", display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--ink-2)" }}>
          <ShieldCheck size={16} color="var(--action)" />
          Honesty Contract: Demo provider active. No unauthorized scraping.
        </div>
      </div>

      {loading ? (
        <div className="panel panel-pad" style={{ textAlign: "center", padding: "50px 20px" }}>
          <div className="tech-label">Fetching Matching Opportunities…</div>
        </div>
      ) : loadError ? (
        <div className="panel panel-pad" role="alert">{loadError}</div>
      ) : opportunities.length === 0 ? (
        <div className="panel panel-pad">No demo opportunities meet this CGPA threshold.</div>
      ) : (
        <div style={{ display: "grid", gap: 16 }} className="rise rise-2">
          {opportunities.map((opp) => (
            <div key={opp.id} className="panel panel-pad" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 4 }}>
                    <h3 className="display" style={{ fontSize: 22, margin: 0 }}>{opp.title}</h3>
                    <span className="chip chip-ok" style={{ fontSize: 11 }}>
                      {opp.company}
                    </span>
                    {opp.is_demo && (
                      <span className="chip" style={{ background: "rgba(255,255,255,0.06)", fontSize: 10 }}>
                        DEMO RECORD
                      </span>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: 13, color: "var(--ink-2)", marginTop: 6 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <MapPin size={13} /> {opp.location}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <DollarSign size={13} /> {opp.stipend_or_salary}
                    </span>
                    <span>Min CGPA: {opp.min_cgpa.toFixed(1)}</span>
                    <span className="mono">{opp.batch_eligibility}</span>
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div className="tech-label">Match Score</div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 700, color: "var(--action)" }}>
                    {opp.match_score ?? 85}%
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, paddingTop: 10, borderTop: "1px solid var(--line)" }}>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  <span className="tech-label" style={{ marginRight: 4 }}>Skills:</span>
                  {opp.required_skills.map((s) => (
                    <span key={s} className="chip" style={{ background: "rgba(255,255,255,0.04)", fontSize: 11 }}>
                      {s}
                    </span>
                  ))}
                </div>

                <a
                  href={opp.apply_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm"
                  style={{ gap: 6 }}
                >
                  Apply Directly <ExternalLink size={12} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
