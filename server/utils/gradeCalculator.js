const { EXAM_TYPES } = require("../models/Grade");

// Configurable grading scale ordered from highest threshold to lowest
const GRADE_SCALE = [
  { min: 90, grade: "A+", gpa4: 4.0, gpa10: 10.0, badgeClass: "bg-success" },
  { min: 80, grade: "A", gpa4: 3.7, gpa10: 9.0, badgeClass: "bg-primary" },
  { min: 70, grade: "B", gpa4: 3.0, gpa10: 8.0, badgeClass: "bg-info text-dark" },
  { min: 60, grade: "C", gpa4: 2.5, gpa10: 7.0, badgeClass: "bg-warning text-dark" },
  { min: 50, grade: "D", gpa4: 2.0, gpa10: 6.0, badgeClass: "bg-secondary" },
  { min: 40, grade: "E", gpa4: 1.0, gpa10: 5.0, badgeClass: "bg-orange" },
  { min: 0, grade: "F", gpa4: 0.0, gpa10: 0.0, badgeClass: "bg-danger" },
];

const calculatePercentage = (obtained, maximum) => {
  if (!maximum || maximum <= 0) return 0;
  return Number(((obtained / maximum) * 100).toFixed(2));
};

const calculateGrade = (percentage) => {
  for (const item of GRADE_SCALE) {
    if (percentage >= item.min) {
      return item.grade;
    }
  }
  return "F";
};

const getGradePoints = (gradeLetter) => {
  const found = GRADE_SCALE.find((item) => item.grade === gradeLetter);
  return found ? { gpa4: found.gpa4, gpa10: found.gpa10 } : { gpa4: 0, gpa10: 0 };
};

const getGradeBadgeClass = (gradeLetter) => {
  const found = GRADE_SCALE.find((item) => item.grade === gradeLetter);
  return found ? found.badgeClass : "bg-light text-dark border";
};

const getProgressBarClass = (percentage) => {
  if (percentage >= 80) return "bg-success";
  if (percentage >= 60) return "bg-info";
  if (percentage >= 40) return "bg-warning";
  return "bg-danger";
};

const buildSubjectStats = (subjects, grades) => {
  return subjects.map((subject) => {
    const subjectGrades = grades.filter(
      (g) => String(g.subject_id?._id || g.subject_id) === String(subject._id)
    );

    if (subjectGrades.length > 0) {
      const totalObtained = subjectGrades.reduce((sum, g) => sum + g.obtained_marks, 0);
      const totalMax = subjectGrades.reduce((sum, g) => sum + g.maximum_marks, 0);
      const percentage = calculatePercentage(totalObtained, totalMax);
      const grade = calculateGrade(percentage);
      const points = getGradePoints(grade);
      const percentages = subjectGrades.map((g) =>
        calculatePercentage(g.obtained_marks, g.maximum_marks)
      );

      return {
        subject,
        exam_count: subjectGrades.length,
        total_obtained: Number(totalObtained.toFixed(2)),
        total_max: Number(totalMax.toFixed(2)),
        percentage,
        grade,
        gpa4: points.gpa4,
        gpa10: points.gpa10,
        badge_class: getGradeBadgeClass(grade),
        progress_class: getProgressBarClass(percentage),
        highest_pct: Math.max(...percentages),
        lowest_pct: Math.min(...percentages),
      };
    }

    return {
      subject,
      exam_count: 0,
      total_obtained: 0,
      total_max: 0,
      percentage: 0,
      grade: "N/A",
      gpa4: 0,
      gpa10: 0,
      badge_class: "bg-light text-dark border",
      progress_class: "bg-danger",
      highest_pct: 0,
      lowest_pct: 0,
    };
  });
};

const calculateCreditWeightedGPA = (subjectStats) => {
  const graded = subjectStats.filter((s) => s.exam_count > 0);
  if (graded.length === 0) {
    return { gpa4: 0, gpa10: 0, total_credits: 0 };
  }

  let totalCredits = 0;
  let weighted4 = 0;
  let weighted10 = 0;

  for (const s of graded) {
    const credits = Number(s.subject.credits) || 3;
    totalCredits += credits;
    weighted4 += s.gpa4 * credits;
    weighted10 += s.gpa10 * credits;
  }

  return {
    gpa4: Number((weighted4 / totalCredits).toFixed(2)),
    gpa10: Number((weighted10 / totalCredits).toFixed(2)),
    total_credits: totalCredits,
  };
};

const buildDashboardSummary = (subjects, grades) => {
  const total_subjects = subjects.length;
  const total_exams = grades.length;

  let overall_percentage = 0;
  let overall_grade = "N/A";
  let average_marks = 0;
  let highest_mark_record = null;
  let lowest_mark_record = null;

  if (total_exams > 0) {
    const totalObtained = grades.reduce((sum, g) => sum + g.obtained_marks, 0);
    const totalMax = grades.reduce((sum, g) => sum + g.maximum_marks, 0);
    overall_percentage = calculatePercentage(totalObtained, totalMax);
    overall_grade = calculateGrade(overall_percentage);
    average_marks = Number((totalObtained / total_exams).toFixed(2));

    const sortedByPct = [...grades].sort(
      (a, b) =>
        calculatePercentage(b.obtained_marks, b.maximum_marks) -
        calculatePercentage(a.obtained_marks, a.maximum_marks)
    );
    highest_mark_record = sortedByPct[0];
    lowest_mark_record = sortedByPct[sortedByPct.length - 1];
  }

  const subject_stats = buildSubjectStats(subjects, grades);
  const gpa = calculateCreditWeightedGPA(subject_stats);
  const gradedSubjects = subject_stats.filter((s) => s.exam_count > 0);
  const highest_scoring_subject =
    gradedSubjects.length > 0
      ? gradedSubjects.reduce((best, cur) => (cur.percentage > best.percentage ? cur : best))
      : null;

  const exam_type_stats = [];
  for (const etype of EXAM_TYPES) {
    const typeGrades = grades.filter((g) => g.exam_type === etype);
    if (typeGrades.length > 0) {
      const tObtained = typeGrades.reduce((sum, g) => sum + g.obtained_marks, 0);
      const tMax = typeGrades.reduce((sum, g) => sum + g.maximum_marks, 0);
      const tPct = calculatePercentage(tObtained, tMax);
      const tGrade = calculateGrade(tPct);
      exam_type_stats.push({
        exam_type: etype,
        count: typeGrades.length,
        percentage: tPct,
        grade: tGrade,
        badge_class: getGradeBadgeClass(tGrade),
        progress_class: getProgressBarClass(tPct),
      });
    }
  }

  // Chronological trend points for Line chart
  const chronological = [...grades].sort(
    (a, b) => new Date(a.exam_date) - new Date(b.exam_date)
  );
  const trend_points = chronological.map((g) => ({
    date: new Date(g.exam_date).toISOString().split("T")[0],
    label: `${g.subject_id?.subject_code || ""} (${g.exam_type})`,
    percentage: calculatePercentage(g.obtained_marks, g.maximum_marks),
  }));

  return {
    total_subjects,
    total_exams,
    overall_percentage,
    overall_grade,
    overall_badge_class:
      overall_grade !== "N/A"
        ? getGradeBadgeClass(overall_grade)
        : "bg-light text-dark border",
    gpa4: gpa.gpa4,
    gpa10: gpa.gpa10,
    total_credits: gpa.total_credits,
    average_marks,
    highest_scoring_subject,
    highest_mark_record,
    lowest_mark_record,
    subject_stats,
    exam_type_stats,
    trend_points,
    recent_grades: grades.slice(0, 5),
    grade_scale: GRADE_SCALE,
  };
};

/**
 * Predict required marks on an upcoming exam to reach each grade threshold.
 */
const predictRequiredMarks = (currentObtained, currentMax, upcomingMax) => {
  if (!upcomingMax || upcomingMax <= 0) {
    throw new Error("Upcoming exam maximum marks must be greater than 0.");
  }

  const newTotalMax = currentMax + upcomingMax;

  return GRADE_SCALE.filter((item) => item.min > 0).map((item) => {
    const requiredTotal = (item.min / 100) * newTotalMax;
    const neededMarks = Number((requiredTotal - currentObtained).toFixed(2));
    const neededPct = calculatePercentage(Math.max(0, neededMarks), upcomingMax);

    let status = "Achievable";
    if (neededMarks <= 0) {
      status = "Already Secured";
    } else if (neededMarks > upcomingMax) {
      status = "Not Reachable";
    }

    return {
      target_grade: item.grade,
      min_percentage: item.min,
      badge_class: item.badgeClass,
      needed_marks: Math.max(0, neededMarks),
      raw_needed_marks: neededMarks,
      needed_percentage: neededPct,
      status,
    };
  });
};

module.exports = {
  GRADE_SCALE,
  calculatePercentage,
  calculateGrade,
  getGradePoints,
  getGradeBadgeClass,
  getProgressBarClass,
  buildSubjectStats,
  calculateCreditWeightedGPA,
  buildDashboardSummary,
  predictRequiredMarks,
};
