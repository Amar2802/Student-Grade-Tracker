import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { fetchSubjects, updateSubject, deleteSubject } from "../api/api";
import GradeBadge from "../components/GradeBadge";
import ProgressBar from "../components/ProgressBar";
import { getSemesterStyle } from "../utils/gradeUtils";

export default function Subjects({ setFlash }) {
  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const loadSubjects = useCallback(
    async (query = "", sem = "") => {
      setLoading(true);
      try {
        const params = {};
        if (query) params.search = query;
        if (sem) params.semester = sem;
        const res = await fetchSubjects(params);
        setSubjects(res);
      } catch (err) {
        setFlash({
          type: "danger",
          message: err.response?.data?.message || "Failed to load subjects.",
        });
      } finally {
        setLoading(false);
      }
    },
    [setFlash]
  );

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const semesters = [
    ...new Set(subjects.map((s) => s.subject.semester || "Semester 1")),
  ].sort();

  const handleSearch = (e) => {
    e.preventDefault();
    loadSubjects(search, semester);
  };

  const handleReset = () => {
    setSearch("");
    setSemester("");
    loadSubjects("", "");
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateSubject(editing._id, {
        name: editing.name,
        subject_code: editing.subject_code,
        max_marks: Number(editing.max_marks),
        semester: editing.semester || "Semester 1",
        credits: Number(editing.credits) || 3,
      });
      setFlash({
        type: "success",
        message: `Subject '${editing.name}' updated successfully!`,
      });
      setEditing(null);
      loadSubjects(search, semester);
    } catch (err) {
      setFlash({
        type: "danger",
        message: err.response?.data?.message || "Failed to update subject.",
      });
    }
  };

  const handleDelete = async (subject) => {
    if (!window.confirm(`Delete ${subject.name} and all its recorded marks?`)) {
      return;
    }
    try {
      const res = await deleteSubject(subject._id);
      setFlash({ type: "success", message: res.message });
      loadSubjects(search, semester);
    } catch (err) {
      setFlash({
        type: "danger",
        message: err.response?.data?.message || "Failed to delete subject.",
      });
    }
  };

  return (
    <>
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-2 align-items-center justify-content-between">
            <div className="col-md-8">
              <form onSubmit={handleSearch} className="d-flex flex-wrap gap-2">
                <input
                  type="text"
                  className="form-control"
                  style={{ maxWidth: "280px" }}
                  placeholder="Search by subject name or code..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className="form-select"
                  style={{ maxWidth: "180px" }}
                  value={semester}
                  onChange={(e) => {
                    setSemester(e.target.value);
                    loadSubjects(search, e.target.value);
                  }}
                >
                  <option value="">All Semesters</option>
                  {semesters.map((sem) => (
                    <option key={sem} value={sem}>
                      {sem}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn btn-outline-primary">
                  <i className="bi bi-search"></i> Search
                </button>
                {(search || semester) && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={handleReset}
                  >
                    Reset
                  </button>
                )}
              </form>
            </div>
            <div className="col-md-auto">
              <Link to="/subjects/add" className="btn btn-primary">
                <i className="bi bi-plus-circle me-1"></i> Add New Subject
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header bg-white py-3">
          <h2 className="h6 mb-0 fw-semibold">
            Registered Subjects ({subjects.length})
          </h2>
        </div>
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Subject Name</th>
                    <th>Semester</th>
                    <th>Credits</th>
                    <th>Exams</th>
                    <th>Performance</th>
                    <th>Grade</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.length > 0 ? (
                    subjects.map((item) => {
                      const s = item.subject;
                      const semStyle = getSemesterStyle(s.semester || "Semester 1");
                      return (
                        <tr key={s._id}>
                          <td>
                            <span className="badge bg-light text-dark border">
                              {s.subject_code}
                            </span>
                          </td>
                          <td className="fw-semibold">{s.name}</td>
                          <td>
                            <span
                              className="badge fw-semibold"
                              style={{
                                backgroundColor: semStyle.bg,
                                color: semStyle.text,
                              }}
                            >
                              {s.semester || "Semester 1"}
                            </span>
                          </td>
                          <td>{s.credits || 3}</td>
                          <td>{item.exam_count}</td>
                          <td style={{ minWidth: "160px" }}>
                            {item.exam_count > 0 ? (
                              <ProgressBar percentage={item.percentage} />
                            ) : (
                              <span className="text-muted small">
                                No exams yet
                              </span>
                            )}
                          </td>
                          <td>
                            <GradeBadge grade={item.grade} />
                          </td>
                          <td className="text-end text-nowrap">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary me-1"
                              onClick={() => setEditing({ ...s })}
                            >
                              <i className="bi bi-pencil"></i> Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(s)}
                            >
                              <i className="bi bi-trash"></i> Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-center text-muted py-4">
                        {search || semester ? (
                          <>No subjects found matching your filter.</>
                        ) : (
                          <>
                            No subjects added yet. Click{" "}
                            <strong>Add New Subject</strong> to get started.
                          </>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Edit Subject Modal */}
      {editing && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog">
            <div className="modal-content">
              <form onSubmit={handleEditSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">Edit Subject</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setEditing(null)}
                  ></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Subject Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editing.name}
                      onChange={(e) =>
                        setEditing({ ...editing, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Subject Code</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editing.subject_code}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            subject_code: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Semester</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editing.semester || "Semester 1"}
                        onChange={(e) =>
                          setEditing({ ...editing, semester: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Default Max Marks</label>
                      <input
                        type="number"
                        className="form-control"
                        min="1"
                        value={editing.max_marks}
                        onChange={(e) =>
                          setEditing({ ...editing, max_marks: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Credits</label>
                      <input
                        type="number"
                        className="form-control"
                        min="1"
                        max="20"
                        value={editing.credits || 3}
                        onChange={(e) =>
                          setEditing({ ...editing, credits: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditing(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
