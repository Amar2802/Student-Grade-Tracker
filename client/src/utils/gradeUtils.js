export const EXAM_TYPES = ["Internal", "Mid-Term", "Final", "Assignment"];

export const EXAM_TYPE_COLORS = {
  Internal: { bg: "rgba(57, 120, 232, 0.14)", text: "#3978E8", chart: "#3978E8" },
  "Mid-Term": { bg: "rgba(233, 162, 59, 0.16)", text: "#E9A23B", chart: "#E9A23B" },
  Final: { bg: "rgba(146, 117, 232, 0.16)", text: "#9275E8", chart: "#9275E8" },
  Assignment: { bg: "rgba(22, 165, 121, 0.14)", text: "#16A579", chart: "#16A579" },
};

export const GRADE_SCALE = [
  { min: 90, grade: "A+", gpa4: 4.0, gpa10: 10.0, badgeClass: "grade-a-plus", color: "#16A579" },
  { min: 80, grade: "A", gpa4: 3.7, gpa10: 9.0, badgeClass: "grade-a", color: "#0284C7" },
  { min: 70, grade: "B", gpa4: 3.0, gpa10: 8.0, badgeClass: "grade-b", color: "#2563EB" },
  { min: 60, grade: "C", gpa4: 2.5, gpa10: 7.0, badgeClass: "grade-c", color: "#E9A23B" },
  { min: 50, grade: "D", gpa4: 2.0, gpa10: 6.0, badgeClass: "grade-d", color: "#64748B" },
  { min: 40, grade: "E", gpa4: 1.0, gpa10: 5.0, badgeClass: "grade-e", color: "#F97316" },
  { min: 0, grade: "F", gpa4: 0.0, gpa10: 0.0, badgeClass: "grade-f", color: "#E45D69" },
];

const SEMESTER_PALETTE = [
  { bg: "rgba(2, 132, 199, 0.14)", text: "#0284C7" },
  { bg: "rgba(22, 165, 121, 0.14)", text: "#16A579" },
  { bg: "rgba(236, 72, 153, 0.14)", text: "#DB2777" },
  { bg: "rgba(20, 184, 166, 0.14)", text: "#0D9488" },
  { bg: "rgba(233, 162, 59, 0.14)", text: "#D97706" },
];

export const calculatePercentage = (obtained, maximum) => {
  if (!maximum || maximum <= 0) return 0;
  return Number(((obtained / maximum) * 100).toFixed(2));
};

export const calculateGrade = (percentage) => {
  for (const item of GRADE_SCALE) {
    if (percentage >= item.min) return item.grade;
  }
  return "F";
};

export const getGradeBadgeClass = (grade) => {
  const found = GRADE_SCALE.find((item) => item.grade === grade);
  return found ? found.badgeClass : "bg-secondary-subtle text-secondary";
};

export const getTierColor = (percentage) => {
  for (const item of GRADE_SCALE) {
    if (percentage >= item.min) return item.color;
  }
  return "#ef4444";
};

export const getProgressBarClass = (percentage) => {
  if (percentage >= 90) return "tier-emerald";
  if (percentage >= 80) return "tier-ocean";
  if (percentage >= 70) return "tier-cyan";
  if (percentage >= 60) return "tier-amber";
  if (percentage >= 40) return "tier-orange";
  return "tier-rose";
};

export const getExamTypeStyle = (examType) => {
  return (
    EXAM_TYPE_COLORS[examType] || {
      bg: "rgba(100, 116, 139, 0.16)",
      text: "#475569",
      chart: "#64748b",
    }
  );
};

export const getSemesterStyle = (semester = "Semester 1") => {
  let hash = 0;
  for (let i = 0; i < semester.length; i++) {
    hash = semester.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % SEMESTER_PALETTE.length;
  return SEMESTER_PALETTE[idx];
};

export const formatDate = (dateStr) => {
  if (!dateStr) return "";
  return new Date(dateStr).toISOString().split("T")[0];
};

export const exportToCSV = (filename, headers, rows) => {
  const escape = (val) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escape).join(","),
    ...rows.map((row) => row.map(escape).join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
