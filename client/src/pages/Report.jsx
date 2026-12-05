import { useEffect, useState, useCallback } from "react";
import { fetchReport } from "../api/api";
import GradeBadge from "../components/GradeBadge";
import ExamTypeBadge from "../components/ExamTypeBadge";
import CircularGauge from "../components/CircularGauge";
import { GRADE_SCALE, formatDate, exportToCSV } from "../utils/gradeUtils";

export default function Report({ setFlash }) {
  const [data, setData] = useState(null);
  const [semester, setSemester] = useState("");
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(
    (selectedSem = "") => {
      setLoading(true);
      fetchReport(selectedSem)
        .then((res) => setData(res))
        .catch((err) => {
          setFlash({
            type: "danger",
            message: err.response?.data?.message || "Failed to load report.",
          });
        })
        .finally(() => setLoading(false));
    },
    [setFlash]
  );

  useEffect(() => {
    loadReport(semester);
  }, [loadReport, semester]);

  if (loading && !data) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (!data) return null;
  const { student, summary, all_grades, semesters = [], generated_on } = data;

  const handleExportCSV = () => {
    const headers = [
      "Subject Code",
      "Subject Name",
      "Semester",
      "Credits",
      "Exams Taken",
      "Total Obtained",
      "Total Maximum",
      "Percentage",
      "Grade",
      "GPA (4.0)",
    ];
    const rows = summary.subject_stats.map((item) => [
      item.subject.subject_code,
      item.subject.name,
      item.subject.semester || "Semester 1",
      item.subject.credits || 3,
      item.exam_count,
      item.total_obtained,
      item.total_max,
      `${item.percentage}%`,
      item.grade,
      item.gpa4,
    ]);
    exportToCSV("academic_report.csv", headers, rows);
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 no-print">
        <div className="d-flex align-items-center gap-2">
          <label
            htmlFor="reportSemester"
            className="form-label mb-0 small fw-semibold"
          >
            Semester:
          </label>
          <select
            id="reportSemester"
            className="form-select form-select-sm"
            style={{ width: "auto" }}
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
          >
            <option value="">All Semesters</option>
            {semesters.map((sem) => (
              <option key={sem} value={sem}>
                {sem}
              </option>
            ))}
          </select>
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-success"
            onClick={handleExportCSV}
          >
            <i className="bi bi-download me-1"></i> Export CSV
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.print()}
          >
            <i className="bi bi-printer me-1"></i> Print Report
          </button>
        </div>
      </div>

      {/* Report Header */}
      <div className="card card-accent-primary mb-4">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h2 className="h4 fw-bold text-gradient-primary mb-1">
                Student Academic Performance Report
              </h2>
              {student && (
                <div className="small fw-semibold mb-1">
                  {student.name}
                  {student.roll_number ? ` · ID: ${student.roll_number}` : ""}
                  {student.degree ? ` · ${student.degree}` : ""}
                  {student.university ? ` (${student.university})` : ""}
                </div>
              )}
              <p className="text-muted mb-0">
                {semester ? `${semester} · ` : "Cumulative · "}Generated on{" "}
                {generated_on}
              </p>
            </div>
            <div className="col-md-4 d-flex justify-content-md-end align-items-center gap-3 mt-3 mt-md-0">
              <div className="text-md-end">
                <div className="text-muted small text-uppercase fw-semibold">
                  Overall Result &amp; GPA
                </div>
                <div className="d-inline-flex align-items-center gap-2 mt-1">
                  <GradeBadge grade={summary.overall_grade} className="fs-6" />
                  <span className="badge bg-light text-dark border fs-6">
                    GPA {summary.gpa4}/4.0
                  </span>
                </div>
              </div>
              <CircularGauge
                value={summary.overall_percentage}
                max={100}
                label={`${summary.overall_percentage}%`}
                sublabel="Score"
                color="#0284C7"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="card p-3 text-center">
            <div className="stat-label">Subjects</div>
            <div className="stat-value mt-1">{summary.total_subjects}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card p-3 text-center">
            <div className="stat-label">Total Exams</div>
            <div className="stat-value mt-1">{summary.total_exams}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card p-3 text-center">
            <div className="stat-label">GPA (10.0 Scale)</div>
            <div className="stat-value mt-1">{summary.gpa10}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="card p-3 text-center">
            <div className="stat-label">Best Subject</div>
            <div className="fw-bold fs-6 mt-2">
              {summary.highest_scoring_subject
                ? `${summary.highest_scoring_subject.subject.name} (${summary.highest_scoring_subject.percentage}%)`
                : "N/A"}
            </div>
          </div>
        </div>
      </div>

      {/* Subject-Wise Summary Table */}
      <div className="card mb-4">
        <div className="card-header bg-white py-3">
          <h3 className="h6 mb-0 fw-semibold">Subject-Wise Summary</h3>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-bordered mb-0">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Subject Name</th>
                  <th>Semester</th>
                  <th>Credits</th>
                  <th>Exams</th>
                  <th>Obtained / Max</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {summary.subject_stats.length > 0 ? (
                  summary.subject_stats.map((item) => (
                    <tr key={item.subject._id}>
                      <td>{item.subject.subject_code}</td>
                      <td className="fw-semibold">{item.subject.name}</td>
                      <td>{item.subject.semester || "Semester 1"}</td>
                      <td>{item.subject.credits || 3}</td>
                      <td>{item.exam_count}</td>
                      <td>
                        {item.total_obtained} / {item.total_max}
                      </td>
                      <td>{item.percentage}%</td>
                      <td>
                        <GradeBadge grade={item.grade} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-3">
                      No subjects available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detailed Exam-Wise History */}
      <div className="card mb-4">
        <div className="card-header bg-white py-3">
          <h3 className="h6 mb-0 fw-semibold">Detailed Exam History</h3>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-striped mb-0">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Exam Type</th>
                  <th>Date</th>
                  <th>Obtained</th>
                  <th>Maximum</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {all_grades.length > 0 ? (
                  all_grades.map((g) => (
                    <tr key={g._id}>
                      <td className="fw-semibold">{g.subject_id?.name}</td>
                      <td><ExamTypeBadge examType={g.exam_type} /></td>
                      <td>{formatDate(g.exam_date)}</td>
                      <td>{g.obtained_marks}</td>
                      <td>{g.maximum_marks}</td>
                      <td>{g.percentage}%</td>
                      <td>
                        <GradeBadge grade={g.grade} />
                      </td>
                      <td className="small text-muted">{g.remarks || "—"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-3">
                      No exam records available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Grading Scale Reference */}
      <div className="card">
        <div className="card-header bg-white py-3">
          <h3 className="h6 mb-0 fw-semibold">Grading System Reference</h3>
        </div>
        <div className="card-body">
          <div className="d-flex flex-wrap gap-3">
            {GRADE_SCALE.map((item) => (
              <div
                key={item.grade}
                className="d-flex align-items-center gap-2"
              >
                <GradeBadge grade={item.grade} />
                <span className="small text-muted">
                  {item.min === 0 ? "Below 40%" : `${item.min}%+`} ({item.gpa4}{" "}
                  GPA)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
