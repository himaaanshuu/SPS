import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, AlertTriangle, ArrowRight, TrendingUp, Edit3, ShieldAlert } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api } from "../services/api";
import { store } from "../components/ui";
import { DEFAULT_PROFILE, type ResultExtractionData } from "../types";

export default function ResultUpload() {
  const nav = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [extraction, setExtraction] = useState<ResultExtractionData | null>(null);
  const [notice, setNotice] = useState<string>("");
  const [isEditing, setIsEditing] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Editable fields
  const [editedSgpa, setEditedSgpa] = useState<number>(8.65);
  const [editedCgpa, setEditedCgpa] = useState<number>(8.42);
  const [editedBacklogs, setEditedBacklogs] = useState<number>(0);
  const [editedSemester, setEditedSemester] = useState<number>(6);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setUploadError("");
    if (file && file.size > 15 * 1024 * 1024) {
      setUploadError("Choose a file smaller than 15 MB.");
      return;
    }
    setIsUploading(true);
    try {
      const res = await api.uploadResult(file || undefined);
      setExtraction(res.extracted_data);
      setNotice(res.notice);
      setEditedSgpa(res.extracted_data.sgpa);
      setEditedCgpa(res.extracted_data.cgpa);
      setEditedBacklogs(res.extracted_data.backlogs);
      setEditedSemester(res.extracted_data.semester);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "The result service could not process this request.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleSaveReviewed() {
    const profile = store.loadProfile(DEFAULT_PROFILE);
    const updated = {
      ...profile,
      cgpa: editedCgpa,
      backlogs: editedBacklogs,
      semester: editedSemester,
      sgpa_history: extraction?.sgpa_history || profile.sgpa_history,
    };
    store.saveProfile(updated);
    store.clearResult();
    nav("/dashboard");
  }

  return (
    <div className="page" style={{ maxWidth: 1080 }}>
      <div className="kicker-row rise">
        <span className="kicker-rule" />
        <span className="tech-label">Academic Result Review · Sample Data</span>
      </div>

      <h1 className="display rise rise-1" style={{ fontSize: "clamp(30px, 4vw, 46px)", margin: "0 0 8px" }}>
        University Result Upload & Review
      </h1>
      <p className="rise rise-1" style={{ color: "var(--ink-2)", margin: "0 0 28px", maxWidth: 760 }}>
        This demonstration does not yet read or OCR uploaded documents. Analyze to preview sample marksheet data, then verify or edit it before saving to your browser profile.
      </p>

      {/* Upload Zone */}
      {!extraction && (
        <form onSubmit={handleUpload} className="panel panel-pad rise rise-2">
          <div
            style={{
              border: "2px dashed var(--line-strong)",
              borderRadius: 8,
              padding: "48px 24px",
              textAlign: "center",
              cursor: "pointer",
              background: "rgba(255,255,255,0.01)",
              transition: "border-color 0.2s ease",
            }}
          >
            <UploadCloud size={48} color="var(--action)" style={{ margin: "0 auto 16px" }} />
            <h3 className="display" style={{ fontSize: 22, margin: "0 0 8px" }}>
              {file ? file.name : "Select a marksheet filename for the sample review"}
            </h3>
            <p style={{ color: "var(--ink-2)", fontSize: 13, margin: "0 0 16px" }}>
              Select a filename for the demo · PDF, PNG, or JPG · up to 15 MB. File contents are not uploaded or parsed.
            </p>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              style={{ display: "none" }}
              id="marksheet-input"
            />
            <label htmlFor="marksheet-input" className="btn btn-ghost" style={{ cursor: "pointer" }}>
              Select Document
            </label>
          </div>

          {uploadError && <p role="alert" style={{ color: "#f87171", fontSize: 13 }}>{uploadError}</p>}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--ink-3)" }}>
              <ShieldAlert size={15} /> Only the filename is sent; all academic values are sample data.
            </div>
            <button type="submit" className="btn btn-primary" disabled={isUploading}>
              {isUploading ? "Extracting Document Data…" : "Analyze Marksheet"} <ArrowRight size={15} />
            </button>
          </div>
        </form>
      )}

      {/* Extraction Review Screen */}
      {extraction && (
        <div style={{ display: "grid", gap: 24 }} className="rise rise-2">
          {/* Review Notice Alert */}
          <div
            className="panel"
            style={{
              padding: "16px 20px",
              borderColor: "var(--action)",
              background: "rgba(59, 130, 246, 0.08)",
              display: "flex",
              alignItems: "flex-start",
              gap: 14,
            }}
          >
            <AlertTriangle size={22} color="var(--action)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: 15, color: "#ffffff" }}>
                Review Extracted Information
              </div>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--ink-2)", lineHeight: 1.5 }}>
                {notice || "These are sample values, not extracted records. Review and edit every value before saving them to this browser profile."}
              </p>
            </div>
          </div>

          <div className="grid-2">
            {/* Extracted Academic Metrics */}
            <section className="panel panel-pad">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 className="display" style={{ fontSize: 20, margin: 0 }}>Review Sample Metrics</h3>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Edit3 size={13} /> {isEditing ? "Finish Editing" : "Correct Values"}
                </button>
              </div>

              <div style={{ display: "grid", gap: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                  <span className="tech-label">Student Name</span>
                  <strong>{extraction.student_name}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--line)", alignItems: "center" }}>
                  <span className="tech-label">Semester</span>
                  {isEditing ? (
                    <input
                      type="number"
                      className="input-text"
                      style={{ width: 80, padding: "4px 8px" }}
                      value={editedSemester}
                      onChange={(e) => setEditedSemester(Number(e.target.value))}
                    />
                  ) : (
                    <span className="mono">Semester {editedSemester}</span>
                  )}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--line)", alignItems: "center" }}>
                  <span className="tech-label">Latest Semester SGPA</span>
                  {isEditing ? (
                    <input
                      type="number"
                      step="0.01"
                      className="input-text"
                      style={{ width: 100, padding: "4px 8px" }}
                      value={editedSgpa}
                      onChange={(e) => setEditedSgpa(Number(e.target.value))}
                    />
                  ) : (
                    <span className="mono" style={{ fontSize: 18, fontWeight: 700, color: "var(--action)" }}>{editedSgpa.toFixed(2)}</span>
                  )}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--line)", alignItems: "center" }}>
                  <span className="tech-label">Cumulative CGPA</span>
                  {isEditing ? (
                    <input
                      type="number"
                      step="0.01"
                      className="input-text"
                      style={{ width: 100, padding: "4px 8px" }}
                      value={editedCgpa}
                      onChange={(e) => setEditedCgpa(Number(e.target.value))}
                    />
                  ) : (
                    <span className="mono" style={{ fontSize: 18, fontWeight: 700 }}>{editedCgpa.toFixed(2)} / 10.0</span>
                  )}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", alignItems: "center" }}>
                  <span className="tech-label">Active Backlogs</span>
                  {isEditing ? (
                    <input
                      type="number"
                      className="input-text"
                      style={{ width: 80, padding: "4px 8px" }}
                      value={editedBacklogs}
                      onChange={(e) => setEditedBacklogs(Number(e.target.value))}
                    />
                  ) : (
                    <span className={`chip ${editedBacklogs === 0 ? "chip-ok" : "chip-crit"}`}>
                      {editedBacklogs === 0 ? "0 Backlogs (Clean)" : `${editedBacklogs} Active Backlog(s)`}
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Academic Trajectory Chart */}
            <section className="panel panel-pad">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <h3 className="display" style={{ fontSize: 20, margin: 0 }}>Academic Trajectory</h3>
                <span className="chip chip-ok">
                  <TrendingUp size={13} /> {extraction.trajectory.trend}
                </span>
              </div>
              <p style={{ fontSize: 13, color: "var(--ink-2)", margin: "0 0 16px" }}>
                {extraction.trajectory.description}
              </p>

              <div style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={extraction.trajectory.trajectory_points}>
                    <CartesianGrid stroke="var(--line)" />
                    <XAxis dataKey="semester" tick={{ fill: "var(--ink-3)", fontSize: 11 }} />
                    <YAxis domain={[6.5, 10.0]} tick={{ fill: "var(--ink-3)", fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--line-strong)" }} />
                    <Line type="monotone" dataKey="sgpa" stroke="var(--chart-1)" strokeWidth={3} dot={{ r: 4, fill: "var(--chart-1)" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {/* Sample course breakdown */}
          <section className="panel panel-pad">
            <h3 className="display" style={{ fontSize: 20, margin: "0 0 16px" }}>
              Sample Course Grade Breakdown
            </h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--line-strong)", textAlign: "left" }}>
                    <th style={{ padding: "10px 12px" }}>Code</th>
                    <th style={{ padding: "10px 12px" }}>Course Title</th>
                    <th style={{ padding: "10px 12px" }}>Credits</th>
                    <th style={{ padding: "10px 12px" }}>Grade</th>
                    <th style={{ padding: "10px 12px" }}>Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {extraction.subjects.map((sub) => (
                    <tr key={sub.code} style={{ borderBottom: "1px solid var(--line)" }}>
                      <td className="mono" style={{ padding: "10px 12px", color: "var(--action)" }}>{sub.code}</td>
                      <td style={{ padding: "10px 12px", fontWeight: 500 }}>{sub.name}</td>
                      <td style={{ padding: "10px 12px" }}>{sub.credits}</td>
                      <td style={{ padding: "10px 12px", fontWeight: 700 }}>{sub.grade}</td>
                      <td className="mono" style={{ padding: "10px 12px" }}>{sub.marks}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 24 }}>
              <button className="btn btn-ghost" onClick={() => setExtraction(null)}>
                Upload Different File
              </button>
              <button className="btn btn-primary" onClick={handleSaveReviewed}>
                Save Reviewed Sample & Continue <ArrowRight size={15} />
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
