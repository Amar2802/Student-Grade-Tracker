import { NavLink } from "react-router-dom";

export default function Sidebar({ isOpen, onClose }) {
  return (
    <aside id="sidebar" className={`sidebar ${isOpen ? "show" : ""}`}>
      <NavLink to="/" className="sidebar-brand" onClick={onClose}>
        <div className="brand-orb">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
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
        <span>GradePulse</span>
      </NavLink>

      <nav className="sidebar-nav nav flex-column">
        <NavLink
          to="/"
          end
          onClick={onClose}
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-speedometer2"></i>
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/subjects"
          onClick={onClose}
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-book"></i>
          <span>Subjects</span>
        </NavLink>

        <NavLink
          to="/marks"
          onClick={onClose}
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-journal-check"></i>
          <span>Marks &amp; Grades</span>
        </NavLink>

        <NavLink
          to="/predictor"
          onClick={onClose}
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-bullseye"></i>
          <span>Grade Predictor</span>
        </NavLink>

        <NavLink
          to="/report"
          onClick={onClose}
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          <i className="bi bi-file-earmark-bar-graph"></i>
          <span>Academic Report</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="neu-pill-badge">
          <i className="bi bi-database-check text-primary"></i>
          <span>GradePulse &middot; MongoDB</span>
        </div>
      </div>
    </aside>
  );
}
