import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchSubjects, createGrade } from "../api/api";
import { EXAM_TYPES } from "../utils/gradeUtils";

export default function AddMarks({ setFlash }) {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    subject_id: "",
    exam_type: EXAM_TYPES[0],
    obtained_marks: "",
    maximum_marks: "",
    exam_date: today,
    remarks: "",
  });

  useEffect(() => {
    fetchSubjects()
      .then((res) => {
        const list = res.map((s) => s.subject);
        if (list.length === 0) {
          setFlash({
            type: "warning",
            message: "Please add at least one subject before recording marks.",
          });
          navigate("/subjects/add");
          return;
        }
        setSubjects(list);
        setForm((prev) => ({
          ...prev,
          subject_id: list[0]._id,
          maximum_marks: list[0].max_marks,
        }));
      })
      .catch(() => {
        setFlash({ type: "danger", message: "Failed to load subjects." });
      })
      .finally(() => setLoading(false));
  }, [navigate, setFlash]);

  const handleSubjectChange = (subjectId) => {
    const selected = subjects.find((s) => s._id === subjectId);
    setForm((prev) => ({
      ...prev,
      subject_id: subjectId,
      maximum_marks: selected ? selected.max_marks : prev.maximum_marks,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const obtained = Number(form.obtained_marks);
    const maximum = Number(form.maximum_marks);

    if (Number.isNaN(maximum) || maximum <= 0) {
      setErrorMsg("Maximum marks must be greater than 0.");
      return;
    }
    if (Number.isNaN(obtained) || obtained < 0) {
      setErrorMsg("Obtained marks cannot be negative.");
      return;
    }
    if (obtained > maximum) {
      setErrorMsg("Obtained marks cannot exceed maximum marks.");
      return;
    }

    setSubmitting(true);
    try {
      await createGrade({
        ...form,
        obtained_marks: obtained,
        maximum_marks: maximum,
      });
      setFlash({ type: "success", message: "Marks recorded successfully!" });
      navigate("/marks");
    } catch (err) {
      setFlash({
        type: "danger",
        message: err.response?.data?.message || "Failed to save marks.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div className="row justify-content-center">
      <div className="col-md-8 col-lg-6">
        <div className="card">
          <div className="card-header bg-white py-3">
            <h2 className="h6 mb-0 fw-semibold">Record Marks</h2>
          </div>
          <div className="card-body">
            {errorMsg && (
              <div className="alert alert-danger" role="alert">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Subject</label>
                <select
                  className="form-select"
                  value={form.subject_id}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  required
                >
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.subject_code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Exam Type</label>
                  <select
                    className="form-select"
                    value={form.exam_type}
                    onChange={(e) =>
                      setForm({ ...form, exam_type: e.target.value })
                    }
                    required
                  >
                    {EXAM_TYPES.map((etype) => (
                      <option key={etype} value={etype}>
                        {etype}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Exam Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.exam_date}
                    onChange={(e) =>
                      setForm({ ...form, exam_date: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label">Obtained Marks</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    placeholder="e.g., 85"
                    value={form.obtained_marks}
                    onChange={(e) =>
                      setForm({ ...form, obtained_marks: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Maximum Marks</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    className="form-control"
                    value={form.maximum_marks}
                    onChange={(e) =>
                      setForm({ ...form, maximum_marks: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label">
                  Remarks <span className="text-muted">(Optional)</span>
                </label>
                <textarea
                  className="form-control"
                  rows="2"
                  placeholder="e.g., Improved in recursion and trees"
                  value={form.remarks}
                  onChange={(e) =>
                    setForm({ ...form, remarks: e.target.value })
                  }
                ></textarea>
              </div>

              <div className="d-flex justify-content-between">
                <Link to="/marks" className="btn btn-outline-secondary">
                  <i className="bi bi-arrow-left"></i> Back to Marks
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  <i className="bi bi-check-lg"></i>{" "}
                  {submitting ? "Saving..." : "Save Marks"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
