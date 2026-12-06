import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api } from "../services/api";
import { store } from "../components/ui";
import { DEFAULT_PROFILE, type StudentProfile } from "../types";
import { validate } from "./Predict";
import "./Profile.css";

const departments = ["CSE", "IT", "ECE", "EEE", "ME", "CE"];

export default function Profile() {
  const [savedProfile, setSavedProfile] = useState(() => store.loadProfile<StudentProfile | null>(null));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const profile = savedProfile ?? DEFAULT_PROFILE;
  const department = profile.department || DEFAULT_PROFILE.department;
  const invalidSignals = Object.keys(validate(profile)).length > 0;

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const semester = Number(fields.get("semester"));
    const updated = {
      ...profile,
      name,
      student_id: String(fields.get("studentId") ?? "").trim() || undefined,
      department: String(fields.get("department") ?? department),
      semester,
      current_semester: semester,
      current_year: Math.ceil(semester / 2),
    };

    setNotice("");
    setError("");
    if (!name) {
      setError("Enter your full name.");
      return;
    }

    try {
      store.saveProfile(updated);
      store.clearResult();
      setSavedProfile(updated);
    } catch {
      setError("This browser couldn’t save your profile. Check that local storage is available and try again.");
      return;
    }

    setSaving(true);
    try {
      await api.updateProfile(updated);
      setNotice("Profile saved.");
    } catch {
      setNotice("Saved on this device. Server sync is currently unavailable.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page profile-page">
      <header className="page-heading">
        <div>
          <h1 className="page-title">Profile</h1>
          <p>Manage your student details and review the inputs used for readiness analysis.</p>
        </div>
      </header>

      <div className="grid-2 profile-grid">
        <form className="panel panel-pad profile-editor" onSubmit={saveProfile}>
          <h2 className="section-title">Student details</h2>
          <fieldset className="profile-fields" aria-label="Student details" disabled={saving}>
            <label>
              Full name
              <input className="input-text" name="name" autoComplete="name" placeholder="Enter your full name" defaultValue={savedProfile?.name ?? ""} required />
            </label>
            <label>
              <span>Student ID <span className="secondary-text">(optional)</span></span>
              <input className="input-text" name="studentId" defaultValue={savedProfile?.student_id ?? ""} />
            </label>
            <label>
              Department
              <select className="input-select" name="department" defaultValue={department}>
                {!departments.includes(department) && <option value={department}>{department}</option>}
                {departments.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label>
              Semester
              <input className="input-text" name="semester" type="number" min={1} max={8} defaultValue={profile.semester} required />
            </label>
          </fieldset>
          <div className="page-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
            {notice && <p className="profile-feedback" role="status">{notice}</p>}
          </div>
          {error && <p className="profile-feedback" role="alert">{error}</p>}
        </form>

        <section className="panel panel-pad">
          <div className="section-heading">
            <h2 className="section-title">Readiness inputs</h2>
            {!savedProfile && <span className="chip chip-warn">Sample values</span>}
          </div>
          <dl className="profile-signals">
            <div><dt>CGPA</dt><dd>{profile.cgpa} / 10</dd></div>
            <div><dt>Coding</dt><dd>{profile.coding_score} / 100</dd></div>
            <div><dt>DSA proficiency</dt><dd>{profile.dsa_proficiency} / 100</dd></div>
            <div><dt>Communication</dt><dd>{profile.communication} / 100</dd></div>
            <div><dt>Completed projects</dt><dd>{profile.projects}</dd></div>
            <div><dt>Internship experience</dt><dd>{profile.internship_months} months</dd></div>
          </dl>
          {invalidSignals && <p className="profile-feedback" role="status">Some values are out of range. Review them in Readiness.</p>}
          <Link className="btn btn-ghost" to="/predict">Edit readiness inputs <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>
      </div>
    </div>
  );
}
