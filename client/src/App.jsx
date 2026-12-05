import { useState, useCallback, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import FlashAlert from "./components/FlashAlert";
import Dashboard from "./pages/Dashboard";
import Subjects from "./pages/Subjects";
import AddSubject from "./pages/AddSubject";
import Marks from "./pages/Marks";
import AddMarks from "./pages/AddMarks";
import EditMarks from "./pages/EditMarks";
import Predictor from "./pages/Predictor";
import Report from "./pages/Report";

const PAGE_TITLES = {
  "/": { title: "Academic Dashboard", subtitle: "Overview, GPA & analytics" },
  "/subjects": { title: "Subject Management", subtitle: "Courses, semesters & credits" },
  "/subjects/add": { title: "Add New Subject", subtitle: "Register a course" },
  "/marks": { title: "Marks & Grades", subtitle: "Exam records & filters" },
  "/marks/add": { title: "Add Exam Marks", subtitle: "Record a new assessment" },
  "/predictor": { title: "Target Grade Predictor", subtitle: "Calculate required exam scores" },
  "/report": { title: "Academic Report", subtitle: "Printable transcript & summary" },
};

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [flash, setFlashState] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem("neu-theme") || "light");
  const location = useLocation();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("neu-theme", theme);
  }, [theme]);

  const setFlash = useCallback((nextFlash) => {
    setFlashState(nextFlash);
  }, []);

  const meta = location.pathname.startsWith("/marks/edit/")
    ? { title: "Edit Exam Marks", subtitle: "Update recorded score" }
    : PAGE_TITLES[location.pathname] || {
        title: "GradePulse",
        subtitle: "Academic Performance Tracker",
      };

  return (
    <div className="app-wrapper">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-content">
        <header className="topbar">
          <div className="d-flex align-items-center gap-3">
            <button
              className="btn btn-outline-secondary btn-sm d-lg-none"
              type="button"
              aria-label="Toggle navigation"
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              <i className="bi bi-list fs-5"></i>
            </button>
            <div>
              <h1 className="h5 mb-0 fw-bold">{meta.title}</h1>
              <div className="text-muted" style={{ fontSize: "0.78rem" }}>
                {meta.subtitle}
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              title={`Switch to ${theme === "light" ? "Dark" : "Light"} Neumorphism`}
              onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
            >
              <i className={`bi ${theme === "light" ? "bi-moon-stars" : "bi-sun"}`}></i>
            </button>
            <Link to="/subjects/add" className="btn btn-outline-primary btn-sm d-none d-sm-inline-flex align-items-center gap-1">
              <i className="bi bi-plus-lg"></i> Subject
            </Link>
            <Link to="/marks/add" className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1">
              <i className="bi bi-plus-lg"></i> Add Marks
            </Link>
          </div>
        </header>

        <main className="page-container">
          <FlashAlert flash={flash} onClose={() => setFlashState(null)} />

          <Routes>
            <Route path="/" element={<Dashboard setFlash={setFlash} theme={theme} />} />
            <Route path="/subjects" element={<Subjects setFlash={setFlash} />} />
            <Route path="/subjects/add" element={<AddSubject setFlash={setFlash} />} />
            <Route path="/marks" element={<Marks setFlash={setFlash} />} />
            <Route path="/marks/add" element={<AddMarks setFlash={setFlash} />} />
            <Route path="/marks/edit/:id" element={<EditMarks setFlash={setFlash} />} />
            <Route path="/predictor" element={<Predictor setFlash={setFlash} />} />
            <Route path="/report" element={<Report setFlash={setFlash} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
