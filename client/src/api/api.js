import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("gp-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth & Profile
export const loginUser = (payload) =>
  api.post("/auth/login", payload).then((res) => res.data);

export const registerUser = (payload) =>
  api.post("/auth/register", payload).then((res) => res.data);

export const fetchMe = () => api.get("/auth/me").then((res) => res.data);

export const updateProfile = (payload) =>
  api.put("/auth/profile", payload).then((res) => res.data);

// Dashboard, Report & Predictor
export const fetchDashboard = (semester = "") =>
  api
    .get("/dashboard", { params: semester ? { semester } : {} })
    .then((res) => res.data);

export const fetchReport = (semester = "") =>
  api
    .get("/report", { params: semester ? { semester } : {} })
    .then((res) => res.data);

export const predictGrade = (payload) =>
  api.post("/predict", payload).then((res) => res.data);

// Subjects & Attendance
export const fetchSubjects = (params = {}) =>
  api.get("/subjects", { params }).then((res) => res.data);

export const fetchSubjectDetail = (id) =>
  api.get(`/subjects/${id}`).then((res) => res.data);

export const createSubject = (payload) =>
  api.post("/subjects", payload).then((res) => res.data);

export const updateSubject = (id, payload) =>
  api.put(`/subjects/${id}`, payload).then((res) => res.data);

export const updateAttendance = (id, action) =>
  api.patch(`/subjects/${id}/attendance`, { action }).then((res) => res.data);

export const deleteSubject = (id) =>
  api.delete(`/subjects/${id}`).then((res) => res.data);

// Grades / Marks
export const fetchGrades = (params = {}) =>
  api.get("/grades", { params }).then((res) => res.data);

export const fetchGradeById = (id) =>
  api.get(`/grades/${id}`).then((res) => res.data);

export const createGrade = (payload) =>
  api.post("/grades", payload).then((res) => res.data);

export const bulkImportGrades = (records) =>
  api.post("/grades/bulk", { records }).then((res) => res.data);

export const updateGrade = (id, payload) =>
  api.put(`/grades/${id}`, payload).then((res) => res.data);

export const deleteGrade = (id) =>
  api.delete(`/grades/${id}`).then((res) => res.data);

// Upcoming Deadlines
export const fetchUpcoming = () => api.get("/upcoming").then((res) => res.data);

export const createUpcoming = (payload) =>
  api.post("/upcoming", payload).then((res) => res.data);

export const toggleUpcoming = (id) =>
  api.patch(`/upcoming/${id}/toggle`).then((res) => res.data);

export const deleteUpcoming = (id) =>
  api.delete(`/upcoming/${id}`).then((res) => res.data);

// Backup / Restore
export const exportBackup = () =>
  api.get("/backup/export").then((res) => res.data);

export const importBackup = (payload) =>
  api.post("/backup/import", payload).then((res) => res.data);
