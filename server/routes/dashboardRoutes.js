const express = require("express");
const Subject = require("../models/Subject");
const { Grade } = require("../models/Grade");
const UpcomingTask = require("../models/UpcomingTask");
const {
  buildDashboardSummary,
  calculatePercentage,
  calculateGrade,
  getGradeBadgeClass,
  predictRequiredMarks,
} = require("../utils/gradeCalculator");

const router = express.Router();

const enrichGrade = (g) => {
  const pct = calculatePercentage(g.obtained_marks, g.maximum_marks);
  const letter = calculateGrade(pct);
  return {
    ...g,
    percentage: pct,
    grade: letter,
    badge_class: getGradeBadgeClass(letter),
  };
};

// GET /api/dashboard?semester=...
router.get("/dashboard", async (req, res, next) => {
  try {
    const semesterFilter = (req.query.semester || "").trim();
    const allSubjects = await Subject.find({ user_id: req.user._id })
      .sort({ name: 1 })
      .lean();
    const semesters = [
      ...new Set(allSubjects.map((s) => s.semester || "Semester 1")),
    ].sort();

    const subjects = semesterFilter
      ? allSubjects.filter((s) => (s.semester || "Semester 1") === semesterFilter)
      : allSubjects;
    const subjectIds = subjects.map((s) => s._id);

    const [grades, upcomingTasks] = await Promise.all([
      Grade.find({ user_id: req.user._id, subject_id: { $in: subjectIds } })
        .populate("subject_id", "name subject_code max_marks semester credits")
        .sort({ exam_date: -1, created_at: -1 })
        .lean(),
      UpcomingTask.find({ user_id: req.user._id, completed: false })
        .populate("subject_id", "name subject_code max_marks")
        .sort({ due_date: 1 })
        .limit(5)
        .lean(),
    ]);

    const enrichedGrades = grades.map(enrichGrade);
    const summary = buildDashboardSummary(subjects, enrichedGrades);

    const chart_subject_labels = summary.subject_stats
      .filter((s) => s.exam_count > 0)
      .map((s) => s.subject.name);
    const chart_subject_percentages = summary.subject_stats
      .filter((s) => s.exam_count > 0)
      .map((s) => s.percentage);

    const chart_exam_labels = summary.exam_type_stats.map((e) => e.exam_type);
    const chart_exam_percentages = summary.exam_type_stats.map((e) => e.percentage);

    res.json({
      summary,
      semesters,
      upcoming: upcomingTasks,
      charts: {
        subjectLabels: chart_subject_labels,
        subjectPercentages: chart_subject_percentages,
        examLabels: chart_exam_labels,
        examPercentages: chart_exam_percentages,
        trendLabels: summary.trend_points.map((p) => p.date),
        trendPercentages: summary.trend_points.map((p) => p.percentage),
        trendTooltips: summary.trend_points.map((p) => p.label),
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/report?semester=...
router.get("/report", async (req, res, next) => {
  try {
    const semesterFilter = (req.query.semester || "").trim();
    const allSubjects = await Subject.find({ user_id: req.user._id })
      .sort({ name: 1 })
      .lean();
    const semesters = [
      ...new Set(allSubjects.map((s) => s.semester || "Semester 1")),
    ].sort();

    const subjects = semesterFilter
      ? allSubjects.filter((s) => (s.semester || "Semester 1") === semesterFilter)
      : allSubjects;
    const subjectIds = subjects.map((s) => s._id);

    const grades = await Grade.find({
      user_id: req.user._id,
      subject_id: { $in: subjectIds },
    })
      .populate("subject_id", "name subject_code max_marks semester credits")
      .sort({ exam_date: -1 })
      .lean();

    const enrichedGrades = grades.map(enrichGrade);
    enrichedGrades.sort((a, b) => {
      const nameA = a.subject_id?.name || "";
      const nameB = b.subject_id?.name || "";
      if (nameA !== nameB) return nameA.localeCompare(nameB);
      return new Date(b.exam_date) - new Date(a.exam_date);
    });

    const summary = buildDashboardSummary(subjects, enrichedGrades);

    res.json({
      student: {
        name: req.user.name,
        email: req.user.email,
        roll_number: req.user.roll_number || "",
        university: req.user.university || "",
        degree: req.user.degree || "",
      },
      summary,
      semesters,
      all_grades: enrichedGrades,
      generated_on: new Date().toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/predict
router.post("/predict", async (req, res, next) => {
  try {
    const { subject_id, upcoming_max_marks } = req.body;
    const upcomingMax = Number(upcoming_max_marks);

    if (!subject_id) {
      return res.status(400).json({ message: "Please select a subject." });
    }
    if (Number.isNaN(upcomingMax) || upcomingMax <= 0) {
      return res
        .status(400)
        .json({ message: "Upcoming maximum marks must be greater than 0." });
    }

    const subject = await Subject.findOne({
      _id: subject_id,
      user_id: req.user._id,
    }).lean();
    if (!subject) {
      return res.status(404).json({ message: "Subject not found." });
    }

    const grades = await Grade.find({
      user_id: req.user._id,
      subject_id: subject._id,
    }).lean();
    const currentObtained = grades.reduce((sum, g) => sum + g.obtained_marks, 0);
    const currentMax = grades.reduce((sum, g) => sum + g.maximum_marks, 0);
    const currentPercentage = calculatePercentage(currentObtained, currentMax);

    const predictions = predictRequiredMarks(
      currentObtained,
      currentMax,
      upcomingMax
    );

    res.json({
      subject,
      current_obtained: Number(currentObtained.toFixed(2)),
      current_max: Number(currentMax.toFixed(2)),
      current_percentage: currentPercentage,
      current_grade: grades.length > 0 ? calculateGrade(currentPercentage) : "N/A",
      upcoming_max_marks: upcomingMax,
      predictions,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
