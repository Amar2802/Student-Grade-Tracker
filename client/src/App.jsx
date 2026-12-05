import { useState, useCallback, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import FlashAlert from "./components/FlashAlert";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Subjects from "./pages/Subjects";
import AddSubject from "./pages/AddSubject";
import SubjectDetail from "./pages/SubjectDetail";
import Marks from "./pages/Marks";
import AddMarks from "./pages/AddMarks";
import EditMarks from "./pages/EditMarks";
import Predictor from "./pages/Predictor";
import Report from "./pages/Report";
import ProfileBackup from "./pages/ProfileBackup";

const PAGE_TITLES = {
  "/": { title: "Academic Dashboard", subtitle: "Overview, GPA & analytics" },
  "/subjects": { title: "Subject Management", subtitle: "Courses, semesters & attendance" },
  "/subjects/add": { title: "Add New Subject", subtitle: "Register a course" },
  "/marks": { title: "Marks & Grades", subtitle: "Exam records, CSV import & filters" },
  "/marks/add": { title: "Add Exam Marks", subtitle: "Record a new assessment" },
  "/predictor": { title: "Target Grade Predictor", subtitle: "Calculate required exam scores" },
  "/report": { title: "Academic Report", subtitle: "Printable transcript & summary" },
  "/profile": { title: "Profile & Backup", subtitle: "Student details & JSON backup" },
};

function ProtectedLayout({ theme, setTheme }) {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [flash, setFlashState] = useState(null);
  const location = useLocation();

  const setFlash = useCallback((nextFlash) => {
    setFlashState(nextFlash);
  }, []);

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  let meta = PAGE_TITLES[location.pathname] || {
    title: "GradePulse",
    subtitle: "Academic Performance Tracker",
  };
  if (location.pathname.startsWith("/marks/edit/")) {
    meta = { title: "Edit Exam Marks", subtitle: "Update recorded score" };
  } else if (
    location.pathname.startsWith("/subjects/") &&
    location.pathname !== "/subjects/add"
  ) {
    meta = {
      title: "Subject Details",
      subtitle: "Rubric breakdown, attendance & history",
    };
  }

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
              onClick={() =>
                setTheme((prev) => (prev === "light" ? "dark" : "light"))
              }
            >
              <i
                className={`bi ${theme === "light" ? "bi-moon-stars" : "bi-sun"}`}
              ></i>
            </button>
            <Link
              to="/subjects/add"
              className="btn btn-outline-primary btn-sm d-none d-sm-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-plus-lg"></i> Subject
            </Link>
            <Link
              to="/marks/add"
              className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-plus-lg"></i> Add Marks
            </Link>
          </div>
        </header>

        <main className="page-container">
          <FlashAlert flash={flash} onClose={() => setFlashState(null)} />

          <Routes>
            <Route path="/" element={<Dashboard setFlash={setFlash} theme={theme} />} />
            <Route path="/subjects" element={<Subjects setFlash={setFlash} />} />
            <Route
              path="/subjects/add"
              element={<AddSubject setFlash={setFlash} />}
            />
            <Route
              path="/subjects/:id"
              element={<SubjectDetail setFlash={setFlash} />}
            />
            <Route path="/marks" element={<Marks setFlash={setFlash} />} />
            <Route path="/marks/add" element={<AddMarks setFlash={setFlash} />} />
            <Route
              path="/marks/edit/:id"
              element={<EditMarks setFlash={setFlash} />}
            />
            <Route path="/predictor" element={<Predictor setFlash={setFlash} />} />
            <Route path="/report" element={<Report setFlash={setFlash} />} />
            <Route
              path="/profile"
              element={<ProfileBackup setFlash={setFlash} />}
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("neu-theme") || "light"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("neu-theme", theme);
  }, [theme]);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/*"
            element={<ProtectedLayout theme={theme} setTheme={setTheme} />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
