import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import {
  fetchDashboard,
  createUpcoming,
  toggleUpcoming,
  deleteUpcoming,
} from "../api/api";
import GradeBadge from "../components/GradeBadge";
import ExamTypeBadge from "../components/ExamTypeBadge";
import ProgressBar from "../components/ProgressBar";
import CircularGauge from "../components/CircularGauge";
import {
  calculatePercentage,
  formatDate,
  GRADE_SCALE,
  EXAM_TYPES,
  getTierColor,
  getExamTypeStyle,
} from "../utils/gradeUtils";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Title,
  Tooltip,
  Legend
);

const getDaysLeft = (dueDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dueDate);
  target.setHours(0, 0, 0, 0);
  const diff = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { label: "Overdue", cls: "bg-danger-subtle text-danger" };
  if (diff === 0) return { label: "Today", cls: "bg-warning-subtle text-warning" };
  if (diff === 1) return { label: "Tomorrow", cls: "bg-warning-subtle text-warning" };
  return { label: `${diff} days left`, cls: "bg-primary-subtle text-primary" };
};

export default function Dashboard({ setFlash, theme = "light" }) {
  const [data, setData] = useState(null);
  const [semester, setSemester] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskForm, setTaskForm] = useState({
    subject_id: "",
    title: "",
    exam_type: "Assignment",
    due_date: new Date().toISOString().split("T")[0],
    max_marks: 100,
  });

  const loadDashboard = useCallback(
    (selectedSem = "") => {
      setLoading(true);
      fetchDashboard(selectedSem)
        .then((res) => {
          setData(res);
          if (res.summary.subject_stats.length > 0 && !taskForm.subject_id) {
            setTaskForm((prev) => ({
              ...prev,
              subject_id: res.summary.subject_stats[0].subject._id,
            }));
          }
        })
        .catch((err) => {
          setFlash({
            type: "danger",
            message:
              err.response?.data?.message || "Failed to load dashboard data.",
          });
        })
        .finally(() => setLoading(false));
    },
    [setFlash, taskForm.subject_id]
  );

  useEffect(() => {
    loadDashboard(semester);
  }, [loadDashboard, semester]);

  const handleAddUpcoming = async (e) => {
    e.preventDefault();
    try {
      await createUpcoming(taskForm);
      setShowAddTask(false);
      setTaskForm((prev) => ({ ...prev, title: "" }));
      loadDashboard(semester);
    } catch (err) {
      setFlash({
        type: "danger",
        message: err.response?.data?.message || "Failed to add deadline.",
      });
    }
  };

  const handleToggleUpcoming = async (id) => {
    await toggleUpcoming(id);
    loadDashboard(semester);
  };

  const handleDeleteUpcoming = async (id) => {
    await deleteUpcoming(id);
    loadDashboard(semester);
  };

  if (loading && !data) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (!data) return null;
  const { summary, charts, semesters = [], upcoming = [] } = data;

  const textColor = theme === "dark" ? "#cbd5e1" : "#475569";
  const gridColor =
    theme === "dark" ? "rgba(148, 163, 184, 0.12)" : "rgba(148, 163, 184, 0.22)";

  const subjectChartData = {
    labels: charts.subjectLabels,
    datasets: [
      {
        label: "Percentage (%)",
        data: charts.subjectPercentages,
        backgroundColor: charts.subjectPercentages.map((pct) => getTierColor(pct)),
        borderRadius: 8,
      },
    ],
  };

  const examChartData = {
    labels: charts.examLabels,
    datasets: [
      {
        label: "Average (%)",
        data: charts.examPercentages,
        backgroundColor: charts.examLabels.map(
          (etype) => getExamTypeStyle(etype).chart
        ),
        borderRadius: 8,
      },
    ],
  };

  const trendChartData = {
    labels: charts.trendLabels,
    datasets: [
      {
        label: "Score (%)",
        data: charts.trendPercentages,
        borderColor: "#0ea5e9",
        backgroundColor: "rgba(14, 165, 233, 0.16)",
        fill: true,
        tension: 0.35,
        pointRadius: 5,
        pointBackgroundColor: "#0284c7",
      },
    ],
  };

  const gradeCounts = GRADE_SCALE.map((g) => ({
    grade: g.grade,
    color: g.color,
    count: summary.subject_stats.filter((s) => s.exam_count > 0 && s.grade === g.grade)
      .length,
  })).filter((item) => item.count > 0);

  const doughnutData = {
    labels: gradeCounts.map((g) => g.grade),
    datasets: [
      {
        data: gradeCounts.map((g) => g.count),
        backgroundColor: gradeCounts.map((g) => g.color),
        borderWidth: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: { color: textColor },
        grid: { color: gridColor },
      },
      x: {
        ticks: { color: textColor },
        grid: { display: false },
      },
    },
    plugins: { legend: { display: false } },
  };

  return (
    <>
      {/* Semester Filter Bar */}
      <div className="card p-3 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="text-muted small">
            Active View:{" "}
            <strong className="text-primary">
              {semester ? semester : "All Semesters (Cumulative)"}
            </strong>
          </div>
          <div className="d-flex align-items-center gap-2">
            <label
              htmlFor="dashboardSemester"
              className="form-label mb-0 small fw-semibold"
            >
              Filter Semester:
            </label>
            <select
              id="dashboardSemester"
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
        </div>
      </div>

      {/* At-Risk & Low Attendance Alerts */}
      {(summary.at_risk_subjects?.length > 0 ||
        summary.low_attendance_subjects?.length > 0) && (
        <div className="alert alert-warning mb-4" role="alert">
          <div className="fw-bold mb-1">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>Academic Attention Needed
          </div>
          {summary.at_risk_subjects.length > 0 && (
            <div className="small">
              <strong>Below 60% Score:</strong>{" "}
              {summary.at_risk_subjects.map((s, idx) => (
                <span key={s.subject._id}>
                  {idx > 0 && ", "}
                  <Link
                    to={`/subjects/${s.subject._id}`}
                    className="fw-semibold text-decoration-underline"
                  >
                    {s.subject.name} ({s.percentage}%)
                  </Link>
                </span>
              ))}
            </div>
          )}
          {summary.low_attendance_subjects.length > 0 && (
            <div className="small mt-1">
              <strong>Below 75% Attendance:</strong>{" "}
              {summary.low_attendance_subjects.map((s, idx) => (
                <span key={s.subject._id}>
                  {idx > 0 && ", "}
                  <Link
                    to={`/subjects/${s.subject._id}`}
                    className="fw-semibold text-decoration-underline"
                  >
                    {s.subject.name} ({s.attendance_pct}%)
                  </Link>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Neumorphic Gauges + KPI Cards */}
      <div className="row g-4 mb-4">
        <div className="col-md-6 col-xl-4">
          <div className="card stat-card card-accent-primary p-3">
            <div className="d-flex align-items-center gap-3">
              <CircularGauge
                value={summary.overall_percentage}
                max={100}
                label={`${summary.overall_percentage}%`}
                sublabel="Overall"
                color={getTierColor(summary.overall_percentage)}
              />
              <div>
                <div className="stat-label">Overall Grade</div>
                <div className="mt-1 mb-2">
                  <GradeBadge grade={summary.overall_grade} className="fs-5 px-3 py-1" />
                </div>
                <div className="small text-muted">
                  {summary.total_subjects} subjects &middot; {summary.total_exams} exams
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-xl-4">
          <div className="card stat-card card-accent-success p-3">
            <div className="d-flex align-items-center gap-3">
              <CircularGauge
                value={summary.gpa4}
                max={4}
                label={`${summary.gpa4}`}
                sublabel="of 4.0"
                color="#16A579"
              />
              <div>
                <div className="stat-label">
                  {semester ? "Semester GPA" : "Cumulative CGPA"}
                </div>
                <div className="stat-value fs-4 mt-1">
                  {summary.gpa10}{" "}
                  <span className="fs-6 fw-normal text-muted">/ 10.0</span>
                </div>
                <div className="small text-muted mt-1">
                  {summary.total_credits} total credits &middot; Avg {summary.average_marks}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-12 col-xl-4">
          <div className="card stat-card card-accent-warning p-3 d-flex flex-column justify-content-center">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="stat-label">Highest-Scoring Subject</div>
                {summary.highest_scoring_subject ? (
                  <>
                    <div className="stat-value fs-5 mt-2">
                      {summary.highest_scoring_subject.subject.name}
                    </div>
                    <div className="mt-1 d-flex align-items-center gap-2">
                      <span className="text-success fw-bold">
                        {summary.highest_scoring_subject.percentage}%
                      </span>
                      <GradeBadge grade={summary.highest_scoring_subject.grade} />
                    </div>
                  </>
                ) : (
                  <div className="stat-value fs-5 mt-2 text-muted">No Data Yet</div>
                )}
              </div>
              <div className="stat-icon text-success">
                <i className="bi bi-trophy-fill"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Exams & Deadlines Widget */}
      <div className="card mb-4">
        <div className="card-header py-3 d-flex justify-content-between align-items-center">
          <h2 className="h6 mb-0 fw-bold">
            <i className="bi bi-calendar-event text-primary me-2"></i>
            Upcoming Exams &amp; Deadlines
          </h2>
          {summary.subject_stats.length > 0 && (
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => setShowAddTask((prev) => !prev)}
            >
              <i className={`bi ${showAddTask ? "bi-x" : "bi-plus-lg"} me-1`}></i>
              {showAddTask ? "Close" : "Add Deadline"}
            </button>
          )}
        </div>
        <div className="card-body">
          {showAddTask && (
            <form onSubmit={handleAddUpcoming} className="neu-inset-box mb-3">
              <div className="row g-2 align-items-end">
                <div className="col-md-3">
                  <label className="form-label small">Subject</label>
                  <select
                    className="form-select form-select-sm"
                    value={taskForm.subject_id}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, subject_id: e.target.value })
                    }
                    required
                  >
                    {summary.subject_stats.map((s) => (
                      <option key={s.subject._id} value={s.subject._id}>
                        {s.subject.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Title</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g., Mid-Term Exam"
                    value={taskForm.title}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, title: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label small">Type</label>
                  <select
                    className="form-select form-select-sm"
                    value={taskForm.exam_type}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, exam_type: e.target.value })
                    }
                  >
                    {EXAM_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label small">Due Date</label>
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    value={taskForm.due_date}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, due_date: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-md-2">
                  <button type="submit" className="btn btn-primary btn-sm w-100">
                    Save
                  </button>
                </div>
              </div>
            </form>
          )}

          {upcoming.length > 0 ? (
            <div className="d-flex flex-column gap-2">
              {upcoming.map((task) => {
                const badge = getDaysLeft(task.due_date);
                return (
                  <div
                    key={task._id}
                    className="neu-inset-box py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2"
                  >
                    <div className="d-flex align-items-center gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-success py-0 px-2"
                        title="Mark Completed"
                        onClick={() => handleToggleUpcoming(task._id)}
                      >
                        <i className="bi bi-check2"></i>
                      </button>
                      <div>
                        <span className="fw-semibold">{task.title}</span>{" "}
                        <span className="small text-muted">
                          &middot; {task.subject_id?.name}
                        </span>
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <ExamTypeBadge examType={task.exam_type} />
                      <span className={`badge ${badge.cls}`}>{badge.label}</span>
                      <span className="small text-muted">
                        {formatDate(task.due_date)}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger py-0 px-1"
                        onClick={() => handleDeleteUpcoming(task._id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-muted small mb-0">
              No upcoming exams or assignment deadlines scheduled.
            </p>
          )}
        </div>
      </div>

      {/* Charts Row 1: Subject Bar & Grade Distribution */}
      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="card h-100">
            <div className="card-header py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-bold">Subject-Wise Performance (%)</h2>
              <Link to="/predictor" className="btn btn-sm btn-outline-primary">
                <i className="bi bi-bullseye me-1"></i> Grade Predictor
              </Link>
            </div>
            <div className="card-body">
              {charts.subjectLabels.length > 0 ? (
                <Bar data={subjectChartData} options={chartOptions} />
              ) : (
                <div className="text-center text-muted py-5">
                  <i className="bi bi-bar-chart fs-1 d-block mb-2"></i>
                  Add subjects and marks to view performance charts.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card h-100">
            <div className="card-header py-3">
              <h2 className="h6 mb-0 fw-bold">Grade Distribution</h2>
            </div>
            <div className="card-body d-flex align-items-center justify-content-center">
              {gradeCounts.length > 0 ? (
                <div style={{ maxWidth: "240px", width: "100%" }}>
                  <Doughnut
                    data={doughnutData}
                    options={{
                      cutout: "65%",
                      plugins: {
                        legend: {
                          position: "bottom",
                          labels: { color: textColor, boxWidth: 12 },
                        },
                      },
                    }}
                  />
                </div>
              ) : (
                <div className="text-center text-muted py-5">
                  <i className="bi bi-pie-chart fs-1 d-block mb-2"></i>
                  No graded subjects yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Score Progression & Exam-Type Comparison */}
      <div className="row g-4 mb-4">
        <div className="col-lg-7">
          <div className="card h-100">
            <div className="card-header py-3">
              <h2 className="h6 mb-0 fw-bold">Score Progression Over Time (%)</h2>
            </div>
            <div className="card-body">
              {charts.trendLabels && charts.trendLabels.length > 0 ? (
                <Line
                  data={trendChartData}
                  options={{
                    ...chartOptions,
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        callbacks: {
                          afterLabel: (ctx) =>
                            charts.trendTooltips?.[ctx.dataIndex] || "",
                        },
                      },
                    },
                  }}
                />
              ) : (
                <div className="text-center text-muted py-5">
                  Record exams with dates to track your progression over time.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card h-100">
            <div className="card-header py-3">
              <h2 className="h6 mb-0 fw-bold">Exam-Type Comparison</h2>
            </div>
            <div className="card-body">
              {charts.examLabels.length > 0 ? (
                <Bar data={examChartData} options={chartOptions} />
              ) : (
                <div className="text-center text-muted py-5">
                  No exam records available yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Highlights & Subject Breakdown */}
      <div className="row g-4 mb-4">
        <div className="col-lg-4">
          <div className="card h-100">
            <div className="card-header py-3">
              <h2 className="h6 mb-0 fw-bold">Performance Highlights</h2>
            </div>
            <div className="card-body d-flex flex-column gap-3">
              {summary.highest_mark_record ? (
                <>
                  <div className="neu-inset-box">
                    <div className="small text-success fw-bold text-uppercase">
                      <i className="bi bi-arrow-up-circle me-1"></i> Highest Exam Score
                    </div>
                    <div className="fw-bold fs-5 mt-1">
                      {summary.highest_mark_record.subject_id?.name}
                    </div>
                    <div className="small text-muted">
                      {summary.highest_mark_record.obtained_marks} /{" "}
                      {summary.highest_mark_record.maximum_marks} (
                      {calculatePercentage(
                        summary.highest_mark_record.obtained_marks,
                        summary.highest_mark_record.maximum_marks
                      )}
                      %) &middot; {summary.highest_mark_record.exam_type}
                    </div>
                  </div>

                  <div className="neu-inset-box">
                    <div className="small text-danger fw-bold text-uppercase">
                      <i className="bi bi-arrow-down-circle me-1"></i> Lowest Exam Score
                    </div>
                    <div className="fw-bold fs-5 mt-1">
                      {summary.lowest_mark_record.subject_id?.name}
                    </div>
                    <div className="small text-muted">
                      {summary.lowest_mark_record.obtained_marks} /{" "}
                      {summary.lowest_mark_record.maximum_marks} (
                      {calculatePercentage(
                        summary.lowest_mark_record.obtained_marks,
                        summary.lowest_mark_record.maximum_marks
                      )}
                      %) &middot; {summary.lowest_mark_record.exam_type}
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-muted mb-0">
                  Record marks to see your highest and lowest exam scores.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card h-100">
            <div className="card-header py-3 d-flex justify-content-between align-items-center">
              <h2 className="h6 mb-0 fw-bold">Subject-Wise Progress</h2>
              <Link to="/subjects" className="btn btn-sm btn-outline-primary">
                Manage Subjects
              </Link>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Credits</th>
                      <th>Score</th>
                      <th style={{ width: "28%" }}>Progress</th>
                      <th>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.subject_stats.length > 0 ? (
                      summary.subject_stats.map((item) => (
                        <tr key={item.subject._id}>
                          <td>
                            <Link
                              to={`/subjects/${item.subject._id}`}
                              className="fw-semibold text-decoration-none text-primary"
                            >
                              {item.subject.name}
                            </Link>
                            <div>
                              <small className="text-muted">
                                {item.subject.subject_code} &middot;{" "}
                                {item.subject.semester || "Semester 1"}
                              </small>
                            </div>
                          </td>
                          <td>{item.subject.credits || 3}</td>
                          <td>
                            {item.total_obtained} / {item.total_max}
                          </td>
                          <td>
                            <ProgressBar percentage={item.percentage} />
                          </td>
                          <td>
                            <GradeBadge grade={item.grade} />
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="text-center text-muted py-4">
                          No subjects registered yet.{" "}
                          <Link to="/subjects/add">Add your first subject</Link>.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Exam Records */}
      <div className="card">
        <div className="card-header py-3 d-flex justify-content-between align-items-center">
          <h2 className="h6 mb-0 fw-bold">Recent Exam Records</h2>
          <Link to="/marks" className="btn btn-sm btn-outline-primary">
            View All Marks
          </Link>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Subject</th>
                  <th>Exam Type</th>
                  <th>Marks</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {summary.recent_grades.length > 0 ? (
                  summary.recent_grades.map((g) => (
                    <tr key={g._id}>
                      <td>{formatDate(g.exam_date)}</td>
                      <td className="fw-semibold">{g.subject_id?.name}</td>
                      <td>
                        <ExamTypeBadge examType={g.exam_type} />
                      </td>
                      <td>
                        {g.obtained_marks} / {g.maximum_marks}
                      </td>
                      <td>{g.percentage}%</td>
                      <td>
                        <GradeBadge grade={g.grade} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      No exam marks recorded yet.{" "}
                      <Link to="/marks/add">Add marks</Link>.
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
