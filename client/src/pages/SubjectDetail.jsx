import { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchSubjectDetail, updateAttendance } from "../api/api";
import GradeBadge from "../components/GradeBadge";
import ExamTypeBadge from "../components/ExamTypeBadge";
import ProgressBar from "../components/ProgressBar";
import CircularGauge from "../components/CircularGauge";
import { formatDate, getTierColor } from "../utils/gradeUtils";

export default function SubjectDetail({ setFlash }) {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDetail = useCallback(() => {
    setLoading(true);
    fetchSubjectDetail(id)
      .then((res) => setData(res))
      .catch((err) => {
        setFlash({
          type: "danger",
          message: err.response?.data?.message || "Failed to load subject details.",
        });
      })
      .finally(() => setLoading(false));
  }, [id, setFlash]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleAttendance = async (action) => {
    try {
      await updateAttendance(id, action);
      loadDetail();
    } catch (err) {
      setFlash({
        type: "danger",
        message: err.response?.data?.message || "Failed to update attendance.",
      });
    }
  };

  if (loading && !data) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (!data) return null;
  const { stat, grades, categories, predictions } = data;
  const { subject } = stat;

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <Link to="/subjects" className="btn btn-sm btn-outline-secondary mb-2">
            <i className="bi bi-arrow-left me-1"></i> Back to Subjects
          </Link>
          <h2 className="h4 fw-bold mb-0">
            {subject.name}{" "}
            <span className="badge bg-light text-dark border fs-6">
              {subject.subject_code}
            </span>
          </h2>
          <div className="small text-muted">
            {subject.semester} &middot; {subject.credits} Credits &middot;{" "}
            {subject.use_weighted ? "Weighted Rubric" : "Raw Total Marks"}
          </div>
        </div>
        <Link to="/marks/add" className="btn btn-primary btn-sm">
          <i className="bi bi-plus-lg me-1"></i> Add Marks
        </Link>
      </div>

      {/* Top KPI Row */}
      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="card card-accent-primary p-3 h-100">
            <div className="d-flex align-items-center gap-3">
              <CircularGauge
                value={stat.percentage}
                max={100}
                label={`${stat.percentage}%`}
                sublabel="Score"
                color={getTierColor(stat.percentage)}
              />
              <div>
                <div className="stat-label">Current Grade</div>
                <div className="mt-1 mb-1">
                  <GradeBadge grade={stat.grade} className="fs-5 px-3 py-1" />
                </div>
                <div className="small text-muted">
                  {stat.total_obtained} / {stat.total_max} ({stat.exam_count} exams)
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card card-accent-success p-3 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="stat-label">Attendance Tracker</div>
              <div className="d-flex align-items-baseline gap-2 mt-1">
                <span className="stat-value">
                  {stat.attendance_pct !== null ? `${stat.attendance_pct}%` : "N/A"}
                </span>
                <span className="small text-muted">
                  ({subject.attended_classes || 0} / {subject.total_classes || 0} classes)
                </span>
              </div>
              {stat.is_low_attendance && (
                <div className="small text-danger fw-semibold mt-1">
                  <i className="bi bi-exclamation-triangle me-1"></i> Below 75% minimum!
                </div>
              )}
            </div>
            <div className="d-flex gap-2 mt-3">
              <button
                type="button"
                className="btn btn-sm btn-outline-success flex-grow-1"
                onClick={() => handleAttendance("attend")}
              >
                +1 Attended
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger flex-grow-1"
                onClick={() => handleAttendance("miss")}
              >
                +1 Missed
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                title="Reset Attendance"
                onClick={() => handleAttendance("reset")}
              >
                <i className="bi bi-arrow-counterclockwise"></i>
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card card-accent-warning p-3 h-100">
            <div className="stat-label mb-2">Score Range</div>
            <div className="neu-inset-box mb-2 d-flex justify-content-between">
              <span className="small text-muted">Highest Exam</span>
              <span className="fw-bold text-success">{stat.highest_pct}%</span>
            </div>
            <div className="neu-inset-box d-flex justify-content-between">
              <span className="small text-muted">Lowest Exam</span>
              <span className="fw-bold text-danger">{stat.lowest_pct}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Breakdown & Quick Predictor */}
      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header py-3">
              <h3 className="h6 mb-0 fw-bold">Exam Category Breakdown</h3>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Category</th>
                      {subject.use_weighted && <th>Weight</th>}
                      <th>Count</th>
                      <th>Score</th>
                      <th>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr key={cat.exam_type}>
                        <td>
                          <ExamTypeBadge examType={cat.exam_type} />
                        </td>
                        {subject.use_weighted && <td>{cat.weight}%</td>}
                        <td>{cat.count}</td>
                        <td>
                          {cat.count > 0 ? `${cat.percentage}%` : "—"}
                        </td>
                        <td>
                          <GradeBadge grade={cat.grade} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-header py-3 d-flex justify-content-between align-items-center">
              <h3 className="h6 mb-0 fw-bold">
                Next Exam Target (Out of {subject.max_marks})
              </h3>
              <Link to="/predictor" className="btn btn-sm btn-outline-primary">
                Custom Predictor
              </Link>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Target</th>
                      <th>Marks Needed</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {predictions.slice(0, 4).map((p) => (
                      <tr key={p.target_grade}>
                        <td>
                          <GradeBadge grade={p.target_grade} />
                        </td>
                        <td className="fw-semibold">
                          {p.status === "Already Secured"
                            ? "0"
                            : `${p.needed_marks} / ${subject.max_marks}`}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              p.status === "Already Secured"
                                ? "bg-success-subtle text-success"
                                : p.status === "Achievable"
                                ? "bg-primary-subtle text-primary"
                                : "bg-danger-subtle text-danger"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Exam History */}
      <div className="card">
        <div className="card-header py-3">
          <h3 className="h6 mb-0 fw-bold">Exam History ({grades.length})</h3>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Exam Type</th>
                  <th>Marks</th>
                  <th style={{ width: "26%" }}>Progress</th>
                  <th>Grade</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {grades.length > 0 ? (
                  grades.map((g) => (
                    <tr key={g._id}>
                      <td>{formatDate(g.exam_date)}</td>
                      <td>
                        <ExamTypeBadge examType={g.exam_type} />
                      </td>
                      <td>
                        {g.obtained_marks} / {g.maximum_marks}
                      </td>
                      <td>
                        <ProgressBar percentage={g.percentage} />
                      </td>
                      <td>
                        <GradeBadge grade={g.grade} />
                      </td>
                      <td className="small text-muted">{g.remarks || "—"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      No exams recorded for this subject yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
