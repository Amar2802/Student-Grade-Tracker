import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateProfile, exportBackup, importBackup } from "../api/api";

export default function ProfileBackup({ setFlash }) {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    roll_number: user?.roll_number || "",
    university: user?.university || "",
    degree: user?.degree || "",
  });
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateProfile(form);
      setUser(res.user);
      setFlash({ type: "success", message: res.message || "Profile updated!" });
    } catch (err) {
      setFlash({
        type: "danger",
        message: err.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExportJSON = async () => {
    try {
      const data = await exportBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `gradepulse_backup_${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setFlash({ type: "success", message: "Full JSON backup downloaded!" });
    } catch {
      setFlash({ type: "danger", message: "Failed to export backup." });
    }
  };

  const handleImportJSON = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await importBackup(parsed);
      setFlash({ type: "success", message: res.message });
    } catch (err) {
      setFlash({
        type: "danger",
        message:
          err.response?.data?.message || "Invalid JSON backup file selected.",
      });
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  return (
    <div className="row g-4">
      <div className="col-lg-7">
        <div className="card card-accent-primary">
          <div className="card-header py-3">
            <h2 className="h6 mb-0 fw-bold">Student Profile Details</h2>
          </div>
          <div className="card-body">
            <form onSubmit={handleProfileSave}>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Roll / Student ID</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., CS2026-042"
                    value={form.roll_number}
                    onChange={(e) =>
                      setForm({ ...form, roll_number: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <label className="form-label">University / College</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., State University"
                    value={form.university}
                    onChange={(e) =>
                      setForm({ ...form, university: e.target.value })
                    }
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Degree / Program</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., B.Tech Computer Science"
                    value={form.degree}
                    onChange={(e) =>
                      setForm({ ...form, degree: e.target.value })
                    }
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                <i className="bi bi-check-lg me-1"></i>
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="col-lg-5">
        <div className="card card-accent-success h-100">
          <div className="card-header py-3">
            <h2 className="h6 mb-0 fw-bold">Full Backup &amp; Restore</h2>
          </div>
          <div className="card-body d-flex flex-column justify-content-between gap-3">
            <div className="neu-inset-box">
              <div className="fw-semibold mb-1">Export Academic Data (JSON)</div>
              <p className="small text-muted mb-3">
                Download a complete snapshot of all your subjects, weighted
                rubrics, attendance, marks, and upcoming deadlines.
              </p>
              <button
                type="button"
                className="btn btn-outline-success w-100"
                onClick={handleExportJSON}
              >
                <i className="bi bi-download me-1"></i> Download JSON Backup
              </button>
            </div>

            <div className="neu-inset-box">
              <div className="fw-semibold mb-1">Restore From Backup</div>
              <p className="small text-muted mb-3">
                Import a previously exported GradePulse JSON file. Existing
                subjects with the same code will be preserved.
              </p>
              <label className="btn btn-outline-primary w-100 mb-0">
                <i className="bi bi-upload me-1"></i>
                {importing ? "Restoring..." : "Select JSON Backup File"}
                <input
                  type="file"
                  accept=".json,application/json"
                  className="d-none"
                  onChange={handleImportJSON}
                  disabled={importing}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
