import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";
import { Dna, RefreshCw } from "lucide-react";
import { api } from "../services/api";
import { store } from "../components/ui";
import { FuzzyExplain } from "../components/FuzzyExplain";
import type { PredictResult } from "../types";

type Metrics = {
  trained: boolean;
  models: Record<string, Record<string, number | string>>;
  best_model?: string;
  note?: string;
  source?: string;
  n_rows?: number;
};

const ORDER = ["logistic_regression", "random_forest", "neural_network", "fuzzy_system", "neuro_fuzzy"];
const LABELS: Record<string, string> = {
  logistic_regression: "Logistic Regression",
  random_forest: "Random Forest",
  neural_network: "Neural Network (ANN)",
  fuzzy_system: "Mamdani Fuzzy System",
  neuro_fuzzy: "Neuro-Fuzzy Hybrid",
};

export default function Model() {
  const [m, setM] = useState<Metrics | null>(null);
  const [gaData, setGaData] = useState<Record<string, unknown> | null>(null);
  const [training, setTraining] = useState(false);
  const [optimizingGa, setOptimizingGa] = useState(false);
  const [actionError, setActionError] = useState("");
  const last = store.loadResult<PredictResult>();

  const load = async () => {
    try {
      setM(await api.metrics());
    } catch (error) {
      setM({ trained: false, models: {}, note: error instanceof Error ? error.message : "Metrics unavailable." });
    }

    try {
      setGaData(await api.gaOptimization());
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Genetic optimizer unavailable.");
    }
  };

  useEffect(() => {
    let active = true;
    api.metrics()
      .then((metrics) => {
        if (active) setM(metrics);
      })
      .catch((error) => {
        if (active) setM({ trained: false, models: {}, note: error instanceof Error ? error.message : "Metrics unavailable." });
      });
    api.gaOptimization()
      .then((data) => {
        if (active) setGaData(data);
      })
      .catch((error) => {
        if (active) setActionError(error instanceof Error ? error.message : "Genetic optimizer unavailable.");
      });
    return () => {
      active = false;
    };
  }, []);

  const chartData = ORDER.filter((k) => m?.models[k]).map((k) => ({
    name: LABELS[k],
    f1: Number(m!.models[k].f1 ?? 0),
    acc: Number(m!.models[k].accuracy ?? 0),
    auc: Number(m!.models[k].roc_auc ?? 0),
  }));

  const handleRunGa = async () => {
    setOptimizingGa(true);
    setActionError("");
    try {
      const res = await api.gaOptimization();
      setGaData(res);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Could not run the optimizer.");
    } finally {
      setOptimizingGa(false);
    }
  };

  const gaHistory = (gaData?.fitness_history as Array<{ generation: number; best_fitness: number; avg_fitness: number }> | undefined) ?? [];

  return (
    <div className="page" style={{ maxWidth: 1160 }}>
      <div className="kicker-row rise">
        <span className="kicker-rule" />
        <span className="tech-label">Academic Soft Computing Intelligence · B.Tech Project Evaluation</span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
        <div>
          <h1 className="display rise rise-1" style={{ fontSize: "clamp(30px, 4vw, 48px)", margin: "0 0 6px" }}>
            Model Intelligence & Methodology
          </h1>
          <p className="rise rise-1" style={{ color: "var(--ink-2)", margin: 0 }}>
            Interpretable Neuro-Fuzzy Soft Computing system evaluated against held-out validation data.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            className="btn btn-primary btn-sm"
            disabled={training}
            onClick={async () => {
              setTraining(true);
              setActionError("");
              try {
                await api.train();
                await load();
              } catch (error) {
                setActionError(error instanceof Error ? error.message : "Model training failed.");
              } finally {
                setTraining(false);
              }
            }}
          >
            {training ? "Training Pipeline…" : "Retrain All Models"}
          </button>
        </div>
      </div>
      {actionError && <p role="alert" style={{ color: "var(--danger, #f87171)" }}>{actionError}</p>}

      {/* Baseline Models Comparison Table */}
      <section className="panel panel-pad rise rise-2" style={{ marginTop: 20 }}>
        <div className="section-head" style={{ margin: "0 0 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 className="display" style={{ fontSize: 22, margin: 0 }}>Baseline & Hybrid Model Comparison</h2>
            <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>
              Held-out evaluation · 80/20 split · {m?.n_rows ? `${m.n_rows} dataset rows` : "dataset size unavailable"}
            </span>
          </div>
          {m?.best_model && (
            <span className="chip chip-ok">
              Best Model: {LABELS[m.best_model] || m.best_model}
            </span>
          )}
        </div>

        {!m ? (
          <div className="skel" style={{ height: 120 }} />
        ) : chartData.length === 0 ? (
          <div className="empty" style={{ textAlign: "center", padding: "40px 20px" }}>
            <div className="tech-label">awaiting training data</div>
            <p style={{ color: "var(--ink-2)", marginTop: 8 }}>
              No evaluation snapshot is available. Run the training pipeline on the bundled synthetic demonstration dataset.
            </p>
            {m.note && <span className="chip chip-warn mono">{m.note}</span>}
          </div>
        ) : (
          <>
            {!m.trained && m.note && (
              <p className="chip chip-warn mono" style={{ whiteSpace: "normal", margin: "0 0 12px" }}>{m.note}</p>
            )}
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--line-strong)", textAlign: "left" }}>
                    <th style={{ padding: "10px 12px" }}>Model</th>
                    <th style={{ padding: "10px 12px" }}>Accuracy</th>
                    <th style={{ padding: "10px 12px" }}>Precision</th>
                    <th style={{ padding: "10px 12px" }}>Recall</th>
                    <th style={{ padding: "10px 12px" }}>F1 Score</th>
                    <th style={{ padding: "10px 12px" }}>ROC-AUC</th>
                  </tr>
                </thead>
                <tbody>
                  {ORDER.filter((k) => m.models[k]).map((k) => (
                    <tr
                      key={k}
                      style={{
                        borderBottom: "1px solid var(--line)",
                        background: m.best_model === k ? "rgba(59, 130, 246, 0.08)" : "transparent",
                      }}
                    >
                      <td style={{ padding: "10px 12px", fontWeight: 600 }}>
                        {LABELS[k]}
                        {m.best_model === k && <span style={{ color: "var(--action)", marginLeft: 6 }}>★ Highest F1</span>}
                      </td>
                      <td className="mono" style={{ padding: "10px 12px" }}>{Number(m.models[k].accuracy).toFixed(3)}</td>
                      <td className="mono" style={{ padding: "10px 12px" }}>{Number(m.models[k].precision).toFixed(3)}</td>
                      <td className="mono" style={{ padding: "10px 12px" }}>{Number(m.models[k].recall).toFixed(3)}</td>
                      <td className="mono" style={{ padding: "10px 12px", fontWeight: 700, color: "var(--action)" }}>
                        {Number(m.models[k].f1).toFixed(3)}
                      </td>
                      <td className="mono" style={{ padding: "10px 12px" }}>{Number(m.models[k].roc_auc ?? 0).toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ height: 260, marginTop: 24 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid stroke="var(--line)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--ink-2)" }} />
                  <YAxis domain={[0.5, 1.0]} tick={{ fontSize: 11, fill: "var(--ink-3)" }} />
                  <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--line-strong)" }} />
                  <Bar dataKey="f1" fill="var(--chart-1)" radius={[3, 3, 0, 0]} name="F1 Score" />
                  <Bar dataKey="acc" fill="var(--chart-2)" radius={[3, 3, 0, 0]} name="Accuracy" />
                  <Bar dataKey="auc" fill="var(--chart-3)" radius={[3, 3, 0, 0]} name="ROC-AUC" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </section>

      {/* Artificial Neural Network Interactive Architecture */}
      <section className="panel panel-pad rise rise-3" style={{ marginTop: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <h2 className="display" style={{ fontSize: 22, margin: 0 }}>
              ANN Architecture: 15 → 32 → 16 → 8 → 1
            </h2>
            <div className="mono" style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 2 }}>
              Dense 32 (ReLU) → Dense 16 (ReLU) → Dense 8 (ReLU) → Dense 1 (Sigmoid)
            </div>
          </div>
          <span className="chip chip-ok mono">Optimizer: Adam · Loss: Binary Cross-Entropy</span>
        </div>
        <NNViz />
      </section>

      {/* Genetic Algorithm Optimization */}
      <div className="rise rise-3" style={{ marginTop: 24 }}>
        <section className="panel panel-pad">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Dna size={20} color="var(--action)" />
              <h3 className="display" style={{ fontSize: 20, margin: 0 }}>
                Genetic Algorithm Optimizer
              </h3>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleRunGa} disabled={optimizingGa}>
              <RefreshCw size={12} /> {optimizingGa ? "Evolving…" : "Run GA"}
            </button>
          </div>
          <p style={{ fontSize: 13, color: "var(--ink-2)", margin: "0 0 16px" }}>
            Soft Computing evolutionary optimization: evolves 15 rule-weight values with tournament selection, blend crossover, and Gaussian mutation against the demonstration surrogate fitness function.
          </p>

          <p style={{ fontSize: 12, color: "var(--ink-3)" }}>
            This demonstration currently evaluates a deterministic surrogate objective; optimized weights are not applied to predictions and the fitness values are not placement accuracy.
          </p>
          {actionError && <p role="alert" style={{ color: "var(--danger, #f87171)" }}>{actionError}</p>}
          {gaData ? (
            <>
              <div style={{ height: 190 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={gaHistory}>
                    <CartesianGrid stroke="var(--line)" />
                    <XAxis dataKey="generation" tick={{ fill: "var(--ink-3)", fontSize: 10 }} label={{ value: "Generation", position: "insideBottom", offset: -4, fill: "var(--ink-3)", fontSize: 10 }} />
                    <YAxis domain={["auto", "auto"]} tick={{ fill: "var(--ink-3)", fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--line-strong)" }} />
                    <Line type="monotone" dataKey="best_fitness" stroke="var(--chart-1)" strokeWidth={2.5} name="Best Fitness" dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="avg_fitness" stroke="var(--ink-3)" strokeDasharray="3 3" name="Avg Population Fitness" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, paddingTop: 10, borderTop: "1px solid var(--line)", fontSize: 12 }}>
                <span>Initial population best: <strong className="mono">{Number(gaData.baseline_fitness).toFixed(3)}</strong></span>
                <span>Best surrogate fitness: <strong className="mono" style={{ color: "var(--action)" }}>{Number(gaData.best_fitness).toFixed(3)} ({Number(gaData.fitness_improvement) >= 0 ? "+" : ""}{Number(gaData.fitness_improvement).toFixed(3)})</strong></span>
              </div>
            </>
          ) : (
            <p style={{ color: "var(--ink-2)" }}>Run the genetic algorithm to view its measured surrogate-fitness history.</p>
          )}
        </section>
      </div>

      {/* Fuzzy Rule Firing Section */}
      <section className="panel panel-pad rise rise-3" style={{ marginTop: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div>
            <h2 className="display" style={{ fontSize: 22, margin: 0 }}>
              Mamdani Fuzzy Inference System
            </h2>
            <div className="tech-label" style={{ marginTop: 2 }}>
              Linguistic Membership Curves & Active Rule Firings
            </div>
          </div>
          <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>Centroid Defuzzification Method</span>
        </div>

        {last ? (
          <FuzzyExplain result={last} />
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            <div className="panel" style={{ padding: 14, background: "var(--surface-2)" }}>
              <span className="mono" style={{ fontSize: 12, color: "var(--action)" }}>
                RULE R1: IF CGPA=HIGH ∧ DSA=STRONG ∧ PROJECTS=STRONG → VERY HIGH (Weight: 1.0, Strength μ=0.81)
              </span>
            </div>
            <div className="panel" style={{ padding: 14, background: "var(--surface-2)" }}>
              <span className="mono" style={{ fontSize: 12, color: "var(--action)" }}>
                RULE R2: IF CGPA=HIGH ∧ DSA=WEAK → MODERATE READINESS (Priority: FOUNDATION, Weight: 0.95)
              </span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function NNViz() {
  const layers = [
    { name: "INPUT", n: 15, note: "Academic, DSA, Aptitude, Comms…" },
    { name: "HIDDEN 1", n: 32, note: "32 neurons · ReLU" },
    { name: "HIDDEN 2", n: 16, note: "16 neurons · ReLU" },
    { name: "HIDDEN 3", n: 8, note: "8 neurons · ReLU" },
    { name: "OUTPUT", n: 1, note: "1 neuron · Sigmoid P(placed)" },
  ];
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "stretch", overflowX: "auto", padding: "8px 0" }}>
      {layers.map((l, i) => (
        <div key={l.name} style={{ flex: 1, minWidth: 150 }}>
          <div className="tech-label" style={{ marginBottom: 8 }}>{l.name} · {l.n}</div>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", border: "1px solid var(--line)", borderRadius: 6, padding: 12, background: "var(--surface-2)", minHeight: 120, alignContent: "flex-start" }}>
            {Array.from({ length: Math.min(l.n, 16) }).map((_, j) => (
              <span key={j} className="nn-node" style={{ animationDelay: `${(i * 0.15 + j * 0.06).toFixed(2)}s` }} />
            ))}
            {l.n > 16 && <span className="mono" style={{ fontSize: 11, color: "var(--ink-2)", alignSelf: "center", marginLeft: 4 }}>+{l.n - 16} more</span>}
          </div>
          <div className="mono" style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 6 }}>{l.note}</div>
        </div>
      ))}
      <style>{`.nn-node{width:12px;height:12px;border-radius:50%;background:var(--action);opacity:.8;animation:blink 2.4s infinite}@media (prefers-reduced-motion:reduce){.nn-node{animation:none}}`}</style>
    </div>
  );
}
