import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { fetchGrades, fetchSubjects, deleteGrade } from "../api/api";
import GradeBadge from "../components/GradeBadge";
import ExamTypeBadge from "../components/ExamTypeBadge";
import ProgressBar from "../components/ProgressBar";
import { EXAM_TYPES, formatDate, exportToCSV } from "../utils/gradeUtils";

export default function Marks({ setFlash }) {
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [filters, setFilters] = useState({
    subject_id: "",
    exam_type: "",
    sort: "date_desc",
  });
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(
    async (activeFilters) => {
      setLoading(true);
      try {
        const [gradesRes, subjectsRes] = await Promise.all([
          fetchGrades(activeFilters),
          fetchSubjects(),
        ]);
        setGrades(gradesRes);
        setSubjects(subjectsRes.map((s) => s.subject));
      } catch (err) {
        setFlash({
          type: "danger",
          message: err.response?.data?.message || "Failed to load marks.",
        });
      } finally {
        setLoading(false);
      }
    },
    [setFlash]
  );

  useEffect(() => {
    loadData(filters);
  }, [loadData]);

  const handleApply = (e) => {
    e.preventDefault();
    loadData(filters);
  };

  const handleReset = () => {
    const defaultFilters = { subject_id: "", exam_type: "", sort: "date_desc" };
    setFilters(defaultFilters);
    loadData(defaultFilters);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this marks record?")) return;
    try {
      const res = await deleteGrade(id);
      setFlash({ type: "success", message: res.message });
      loadData(filters);
    } catch (err) {
      setFlash({
        type: "danger",
        message: err.response?.data?.message || "Failed to delete record.",
      });
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "Date",
      "Subject Code",
      "Subject Name",
      "Exam Type",
      "Obtained Marks",
      "Maximum Marks",
      "Percentage",
      "Grade",
      "Remarks",
    ];
    const rows = grades.map((g) => [
      formatDate(g.exam_date),
      g.subject_id?.subject_code || "",
      g.subject_id?.name || "",
      g.exam_type,
      g.obtained_marks,
      g.maximum_marks,
      `${g.percentage}%`,
      g.grade,
      g.remarks || "",
    ]);
    exportToCSV("marks_records.csv", headers, rows);
  };

  return (
    <>
      <div className="card mb-4">
        <div className="card-body">
          <form onSubmit={handleApply} className="row g-2 align-items-end">
            <div className="col-md-3">
              <label className="form-label small fw-semibold">
                Filter by Subject
              </label>
              <select
                className="form-select"
                value={filters.subject_id}
                onChange={(e) =>
                  setFilters({ ...filters, subject_id: e.target.value })
                }
              >
                <option value="">All Subjects</option>
                {subjects.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.subject_code})
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold">
                Filter by Exam Type
              </label>
              <select
                className="form-select"
                value={filters.exam_type}
                onChange={(e) =>
                  setFilters({ ...filters, exam_type: e.target.value })
                }
              >
                <option value="">All Exam Types</option>
                {EXAM_TYPES.map((etype) => (
                  <option key={etype} value={etype}>
                    {etype}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold">Sort By</label>
              <select
                className="form-select"
                value={filters.sort}
                onChange={(e) =>
                  setFilters({ ...filters, sort: e.target.value })
                }
              >
                <option value="date_desc">Exam Date (Newest First)</option>
                <option value="date_asc">Exam Date (Oldest First)</option>
                <option value="marks_desc">Marks (Highest to Lowest)</option>
                <option value="marks_asc">Marks (Lowest to Highest)</option>
                <option value="pct_desc">Percentage (Highest to Lowest)</option>
              </select>
            </div>

            <div className="col-md-3 d-flex gap-2">
              <button type="submit" className="btn btn-outline-primary flex-grow-1">
                <i className="bi bi-funnel"></i> Apply
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleReset}
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h2 className="h6 mb-0 fw-semibold">Marks Records ({grades.length})</h2>
          <div className="d-flex gap-2">
            {grades.length > 0 && (
              <button
                type="button"
                className="btn btn-outline-success btn-sm"
                onClick={handleExportCSV}
              >
                <i className="bi bi-download me-1"></i> Export CSV
              </button>
            )}
            <Link to="/marks/add" className="btn btn-primary btn-sm">
              <i className="bi bi-plus-circle me-1"></i> Add Marks
            </Link>
          </div>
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
                    <th>Date</th>
                    <th>Subject</th>
                    <th>Exam Type</th>
                    <th>Obtained / Max</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                    <th>Remarks</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {grades.length > 0 ? (
                    grades.map((g) => (
                      <tr key={g._id}>
                        <td>{formatDate(g.exam_date)}</td>
                        <td>
                          <div className="fw-semibold">{g.subject_id?.name}</div>
                          <small className="text-muted">
                            {g.subject_id?.subject_code}
                          </small>
                        </td>
                        <td>
                          <ExamTypeBadge examType={g.exam_type} />
                        </td>
                        <td>
                          {g.obtained_marks} / {g.maximum_marks}
                        </td>
                        <td style={{ minWidth: "140px" }}>
                          <ProgressBar percentage={g.percentage} />
                        </td>
                        <td>
                          <GradeBadge grade={g.grade} />
                        </td>
                        <td className="text-muted small">{g.remarks || "—"}</td>
                        <td className="text-end text-nowrap">
                          <Link
                            to={`/marks/edit/${g._id}`}
                            className="btn btn-sm btn-outline-secondary me-1"
                          >
                            <i className="bi bi-pencil"></i> Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(g._id)}
                          >
                            <i className="bi bi-trash"></i> Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-center text-muted py-4">
                        No marks records found.{" "}
                        <Link to="/marks/add">Record your first exam mark</Link>.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
