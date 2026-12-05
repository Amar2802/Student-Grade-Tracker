import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createSubject } from "../api/api";

export default function AddSubject({ setFlash }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    subject_code: "",
    max_marks: 100,
    semester: "Semester 1",
    credits: 3,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createSubject({
        name: form.name,
        subject_code: form.subject_code,
        max_marks: Number(form.max_marks),
        semester: form.semester,
        credits: Number(form.credits),
      });
      setFlash({
        type: "success",
        message: `Subject '${form.name}' (${form.subject_code.toUpperCase()}) added successfully!`,
      });
      navigate("/subjects");
    } catch (err) {
      setFlash({
        type: "danger",
        message: err.response?.data?.message || "Failed to add subject.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-7 col-lg-6">
        <div className="card">
          <div className="card-header bg-white py-3">
            <h2 className="h6 mb-0 fw-semibold">Subject Details</h2>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">
                  Subject Name
                </label>
                <input
                  type="text"
                  id="name"
                  className="form-control"
                  placeholder="e.g., Data Structures & Algorithms"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label htmlFor="subject_code" className="form-label">
                    Subject Code
                  </label>
                  <input
                    type="text"
                    id="subject_code"
                    className="form-control"
                    placeholder="e.g., CS201"
                    value={form.subject_code}
                    onChange={(e) =>
                      setForm({ ...form, subject_code: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="semester" className="form-label">
                    Semester / Term
                  </label>
                  <input
                    type="text"
                    id="semester"
                    className="form-control"
                    placeholder="e.g., Semester 1"
                    value={form.semester}
                    onChange={(e) =>
                      setForm({ ...form, semester: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <label htmlFor="max_marks" className="form-label">
                    Default Maximum Marks
                  </label>
                  <input
                    type="number"
                    id="max_marks"
                    className="form-control"
                    min="1"
                    value={form.max_marks}
                    onChange={(e) =>
                      setForm({ ...form, max_marks: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="credits" className="form-label">
                    Credits (for GPA)
                  </label>
                  <input
                    type="number"
                    id="credits"
                    className="form-control"
                    min="1"
                    max="20"
                    value={form.credits}
                    onChange={(e) =>
                      setForm({ ...form, credits: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="d-flex justify-content-between">
                <Link to="/subjects" className="btn btn-outline-secondary">
                  <i className="bi bi-arrow-left"></i> Back to Subjects
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  <i className="bi bi-check-lg"></i>{" "}
                  {submitting ? "Saving..." : "Save Subject"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
