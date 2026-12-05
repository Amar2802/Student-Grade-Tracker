import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid login credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3">
      <div className="card p-4" style={{ maxWidth: "430px", width: "100%" }}>
        <div className="text-center mb-4">
          <div className="brand-orb mx-auto mb-3" style={{ width: 52, height: 52 }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 14H7.5L10.5 6L14.5 18L17.5 10.5L19.5 14H21"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="19" cy="5.5" r="1.8" fill="currentColor" />
            </svg>
          </div>
          <h1 className="h4 fw-bold text-gradient-primary mb-1">
            Welcome to GradePulse
          </h1>
          <p className="text-muted small mb-0">
            Sign in to manage your subjects, marks, and GPA
          </p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="student@university.edu"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 py-2"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="text-center mt-4 small text-muted">
          New to GradePulse?{" "}
          <Link to="/register" className="fw-semibold text-primary">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
