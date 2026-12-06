import { useEffect, useRef, useState } from "react";
import { CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import type { PredictResult, StudentProfile } from "../types";

export function useCountUp(target: number, duration = 1100) {
  const [val, setVal] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setVal(target); return; }
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setVal(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);
  return val;
}

export function StatusChip({ status }: { status: string }) {
  const cls = status === "LIKELY TO BE PLACED" ? "chip-ok" : status === "BORDERLINE" ? "chip-warn" : "chip-crit";
  return <span className={`chip ${cls}`}><span className="dot" />{status}</span>;
}

export function PredictionSource({ result, sample = false }: { result: PredictResult; sample?: boolean }) {
  const offline = result.model_used.includes("offline-heuristic");
  const untrained = result.model_used.includes("heuristic") && !offline;
  const label = sample ? "Sample profile" : offline ? "Offline estimate" : untrained ? "Heuristic estimate" : "Trained model";
  return <span className={`chip ${sample || offline || untrained ? "chip-warn" : "chip-ok"}`}>{label}</span>;
}

export function ReadinessCard({ result, sample }: { result: PredictResult; sample?: boolean }) {
  const score = Math.round(result.readiness_score);
  return (
    <section className="panel panel-pad readiness-score">
      <div className="section-heading">
        <h2 className="section-title">Placement readiness</h2>
        <PredictionSource result={result} sample={sample} />
      </div>
      <p className="metric-xl readiness-number">{score} <span>/ 100</span></p>
      <div className="meter" role="meter" aria-label="Placement readiness" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}>
        <i style={{ width: `${score}%` }} />
      </div>
      <p className="readiness-band">{result.readiness_band.toLowerCase()} readiness</p>
    </section>
  );
}

export function SignalBar({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
        <span style={{ fontWeight: 650 }}>{label}</span>
        <span className="mono" style={{ color: "var(--ink-2)" }}>{value.toFixed(0)} / 100{hint ? ` · ${hint}` : ""}</span>
      </div>
      <div className="meter"><i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>
    </div>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="empty rise">
      <div className="tech-label" style={{ marginBottom: 8 }}>— EMPTY STATE —</div>
      <h3 className="display" style={{ margin: "0 0 8px" }}>{title}</h3>
      <p style={{ margin: "0 0 16px" }}>{body}</p>
      {action}
    </div>
  );
}

export function BulletList({ items, tone }: { items: string[]; tone: "good" | "warn" | "action" }) {
  const Icon = tone === "good" ? CheckCircle2 : tone === "warn" ? AlertTriangle : ArrowRight;
  return (
    <ul className="rule-list">
      {items.map((t, i) => (
        <li key={i}><Icon size={16} />{t}</li>
      ))}
    </ul>
  );
}

const KEY = "placeintel-last-result";
const PKEY = "placeintel-profile";

type PredictionPoint = { at: number; probability: number; model: string };

function predictionHistoryKey(profile: StudentProfile) {
  return `placeintel-predictions:${JSON.stringify([profile.student_id, profile.name, profile.university])}`;
}

export const store = {
  saveResult(result: PredictResult, profile: StudentProfile) {
    localStorage.setItem(KEY, JSON.stringify(result));
    const history = this.loadPredictionHistory(profile);
    history.push({ at: Date.now(), probability: result.placement_probability, model: result.model_used });
    localStorage.setItem(predictionHistoryKey(profile), JSON.stringify(history.slice(-30)));
  },
  loadPredictionHistory(profile: StudentProfile): PredictionPoint[] {
    try {
      const history: unknown = JSON.parse(localStorage.getItem(predictionHistoryKey(profile)) ?? "[]");
      return Array.isArray(history) ? history.filter((point) =>
        Number.isFinite(point?.at) && Number.isFinite(point?.probability) && typeof point?.model === "string"
      ) : [];
    } catch {
      return [];
    }
  },
  loadResult<T>(): T | null { try { const v = localStorage.getItem(KEY); return v ? (JSON.parse(v) as T) : null; } catch { return null; } },
  clearResult() { localStorage.removeItem(KEY); },
  saveProfile(p: unknown) { localStorage.setItem(PKEY, JSON.stringify(p)); },
  loadProfile<T>(fallback: T): T { try { const v = localStorage.getItem(PKEY); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } },
};
