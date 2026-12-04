import type { PredictResult } from "../types";

export function FuzzyExplain({ result }: { result: PredictResult }) {
  const fuzzy = result.fuzzy_explanation;
  if (!fuzzy) return null;

  return (
    <div className="panel panel-pad">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div>
          <h3 className="display" style={{ fontSize: 20, margin: 0 }}>
            Mamdani Fuzzy Inference Explanation
          </h3>
          <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>
            Centroid Defuzzified Score: <strong style={{ color: "var(--action)" }}>{fuzzy.fuzzy_score} / 100</strong>
          </span>
        </div>
        {fuzzy.risk_label && (
          <span className={`chip ${fuzzy.risk_label === "LOW" ? "chip-ok" : "chip-warn"}`}>
            Risk: {fuzzy.risk_label}
          </span>
        )}
      </div>

      {/* Activated Rules Table */}
      <div style={{ marginBottom: 18 }}>
        <div className="tech-label" style={{ marginBottom: 8 }}>Activated Rules & Firing Strengths (μ)</div>
        <div style={{ display: "grid", gap: 8 }}>
          {fuzzy.activated_rules?.map((rule) => (
            <div
              key={rule.rule_id}
              style={{
                padding: "10px 14px",
                background: "rgba(255,255,255,0.02)",
                borderRadius: 6,
                border: "1px solid var(--line)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <div>
                <span className="mono" style={{ color: "var(--action)", fontWeight: 700, marginRight: 8 }}>
                  {rule.rule_id}
                </span>
                <span style={{ fontSize: 13, fontWeight: 500 }}>
                  IF {Object.entries(rule.antecedent).map(([k, v]) => `${k.toUpperCase()}=${v}`).join(" ∧ ")} → {rule.readiness_consequent || "HIGH"}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className="mono" style={{ fontSize: 11, color: "var(--ink-2)" }}>
                  μ = {rule.firing_strength.toFixed(3)}
                </span>
                <div style={{ width: 60 }}>
                  <div className="meter slim">
                    <i style={{ width: `${rule.firing_strength * 100}%` }} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Linguistic Memberships */}
      <div>
        <div className="tech-label" style={{ marginBottom: 8 }}>Linguistic Variable Memberships</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
          {Object.entries(fuzzy.memberships || {}).map(([varName, terms]) => (
            <div key={varName} className="panel" style={{ padding: 12, background: "var(--surface-2)" }}>
              <strong style={{ fontSize: 12, textTransform: "uppercase" }} className="mono">
                {varName}
              </strong>
              <div style={{ display: "grid", gap: 4, marginTop: 8 }}>
                {Object.entries(terms).map(([term, val]) => (
                  <div key={term} style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                    <span style={{ color: "var(--ink-2)" }}>{term}</span>
                    <span className="mono" style={{ fontWeight: 600 }}>{Number(val).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FuzzyExplain;
