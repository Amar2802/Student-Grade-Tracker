import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

// Dashboard, Report & Predictor
export const fetchDashboard = (semester = "") =>
  api.get("/dashboard", { params: semester ? { semester } : {} }).then((res) => res.data);

export const fetchReport = (semester = "") =>
  api.get("/report", { params: semester ? { semester } : {} }).then((res) => res.data);

export const predictGrade = (payload) =>
  api.post("/predict", payload).then((res) => res.data);

// Subjects
export const fetchSubjects = (params = {}) =>
  api.get("/subjects", { params }).then((res) => res.data);

export const createSubject = (payload) =>
  api.post("/subjects", payload).then((res) => res.data);

export const updateSubject = (id, payload) =>
  api.put(`/subjects/${id}`, payload).then((res) => res.data);

export const deleteSubject = (id) =>
  api.delete(`/subjects/${id}`).then((res) => res.data);

// Grades / Marks
export const fetchGrades = (params = {}) =>
  api.get("/grades", { params }).then((res) => res.data);

export const fetchGradeById = (id) =>
  api.get(`/grades/${id}`).then((res) => res.data);

export const createGrade = (payload) =>
  api.post("/grades", payload).then((res) => res.data);

export const updateGrade = (id, payload) =>
  api.put(`/grades/${id}`, payload).then((res) => res.data);

export const deleteGrade = (id) =>
  api.delete(`/grades/${id}`).then((res) => res.data);
