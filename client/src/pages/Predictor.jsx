import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchSubjects, predictGrade } from "../api/api";
import GradeBadge from "../components/GradeBadge";

export default function Predictor({ setFlash }) {
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState("");
  const [upcomingMax, setUpcomingMax] = useState(100);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);

  useEffect(() => {
    fetchSubjects()
      .then((res) => {
        const list = res.map((s) => s.subject);
        setSubjects(list);
        if (list.length > 0) {
          setSubjectId(list[0]._id);
          setUpcomingMax(list[0].max_marks || 100);
        }
      })
      .catch(() => {
        setFlash({ type: "danger", message: "Failed to load subjects." });
      })
      .finally(() => setLoading(false));
  }, [setFlash]);

  const handleCalculate = async (e) => {
    e.preventDefault();
    setCalculating(true);
    try {
      const res = await predictGrade({
        subject_id: subjectId,
        upcoming_max_marks: Number(upcomingMax),
      });
      setResult(res);
    } catch (err) {
      setFlash({
        type: "danger",
        message: err.response?.data?.message || "Failed to calculate prediction.",
      });
    } finally {
      setCalculating(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (subjects.length === 0) {
    return (
      <div className="card p-4 text-center">
        <p className="text-muted mb-3">
          Add at least one subject to use the Target Grade Predictor.
        </p>
        <div>
          <Link to="/subjects/add" className="btn btn-primary">
            Add Subject
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="row g-4">
      <div className="col-lg-5">
        <div className="card">
          <div className="card-header bg-white py-3">
            <h2 className="h6 mb-0 fw-semibold">
              What Do I Need on My Next Exam?
            </h2>
          </div>
          <div className="card-body">
            <form onSubmit={handleCalculate}>
              <div className="mb-3">
                <label className="form-label">Select Subject</label>
                <select
                  className="form-select"
                  value={subjectId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSubjectId(id);
                    const found = subjects.find((s) => s._id === id);
                    if (found) setUpcomingMax(found.max_marks || 100);
                  }}
                  required
                >
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.subject_code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="form-label">
                  Upcoming Exam Maximum Marks
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  className="form-control"
                  value={upcomingMax}
                  onChange={(e) => setUpcomingMax(e.target.value)}
                  required
                />
                <div className="form-text">
                  Enter the total marks of your upcoming test, midterm, or final
                  exam.
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={calculating}
              >
                <i className="bi bi-calculator me-1"></i>
                {calculating ? "Calculating..." : "Calculate Required Marks"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="col-lg-7">
        <div className="card h-100">
          <div className="card-header bg-white py-3">
            <h2 className="h6 mb-0 fw-semibold">Prediction Breakdown</h2>
          </div>
          <div className="card-body">
            {result ? (
              <>
                <div className="neu-inset-box mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <div>
                    <div className="small text-muted">Current Standing</div>
                    <div className="fw-bold">
                      {result.subject.name} ({result.subject.subject_code})
                    </div>
                    <div className="small">
                      Scored {result.current_obtained} / {result.current_max}{" "}
                      ({result.current_percentage}%)
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="small text-muted">Current Grade</div>
                    <GradeBadge
                      grade={result.current_grade}
                      className="fs-6 px-3 py-1"
                    />
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead>
                      <tr>
                        <th>Target Grade</th>
                        <th>Threshold</th>
                        <th>Marks Needed</th>
                        <th>Score % Needed</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.predictions.map((p) => (
                        <tr key={p.target_grade}>
                          <td>
                            <GradeBadge grade={p.target_grade} />
                          </td>
                          <td>{p.min_percentage}%+</td>
                          <td className="fw-semibold">
                            {p.status === "Already Secured"
                              ? "0"
                              : `${p.needed_marks} / ${result.upcoming_max_marks}`}
                          </td>
                          <td>
                            {p.status === "Already Secured"
                              ? "0%"
                              : `${p.needed_percentage}%`}
                          </td>
                          <td>
                            {p.status === "Already Secured" && (
                              <span className="badge bg-success-subtle text-success">
                                Already Secured
                              </span>
                            )}
                            {p.status === "Achievable" && (
                              <span className="badge bg-primary-subtle text-primary">
                                Achievable
                              </span>
                            )}
                            {p.status === "Not Reachable" && (
                              <span className="badge bg-danger-subtle text-danger">
                                Not Reachable (&gt;100%)
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="text-center text-muted py-5">
                <i className="bi bi-bullseye fs-1 d-block mb-2"></i>
                Select a subject and upcoming exam marks to see what you need
                for each grade.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
