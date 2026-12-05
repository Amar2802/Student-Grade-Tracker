const express = require("express");
const Subject = require("../models/Subject");
const { Grade, EXAM_TYPES } = require("../models/Grade");
const UpcomingTask = require("../models/UpcomingTask");

const router = express.Router();

// GET /api/backup/export
router.get("/export", async (req, res, next) => {
  try {
    const [subjects, grades, upcoming] = await Promise.all([
      Subject.find({ user_id: req.user._id }).lean(),
      Grade.find({ user_id: req.user._id }).lean(),
      UpcomingTask.find({ user_id: req.user._id }).lean(),
    ]);

    const subjectMap = new Map(subjects.map((s) => [String(s._id), s.subject_code]));

    res.json({
      exported_at: new Date().toISOString(),
      app: "GradePulse",
      subjects: subjects.map((s) => ({
        name: s.name,
        subject_code: s.subject_code,
        max_marks: s.max_marks,
        semester: s.semester,
        credits: s.credits,
        use_weighted: s.use_weighted,
        weights: s.weights,
        attended_classes: s.attended_classes,
        total_classes: s.total_classes,
      })),
      grades: grades.map((g) => ({
        subject_code: subjectMap.get(String(g.subject_id)) || "",
        exam_type: g.exam_type,
        obtained_marks: g.obtained_marks,
        maximum_marks: g.maximum_marks,
        exam_date: g.exam_date,
        remarks: g.remarks,
      })),
      upcoming: upcoming.map((u) => ({
        subject_code: subjectMap.get(String(u.subject_id)) || "",
        title: u.title,
        exam_type: u.exam_type,
        due_date: u.due_date,
        max_marks: u.max_marks,
        completed: u.completed,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/backup/import
router.post("/import", async (req, res, next) => {
  try {
    const { subjects = [], grades = [], upcoming = [] } = req.body;
    if (!Array.isArray(subjects) || !Array.isArray(grades)) {
      return res.status(400).json({ message: "Invalid backup JSON format." });
    }

    let importedSubjects = 0;
    let importedGrades = 0;

    // Upsert subjects by (user_id, subject_code)
    const codeToId = new Map();
    const existingSubjects = await Subject.find({ user_id: req.user._id }).lean();
    for (const es of existingSubjects) {
      codeToId.set(es.subject_code, es._id);
    }

    for (const s of subjects) {
      const code = (s.subject_code || "").trim().toUpperCase();
      if (!code || !s.name) continue;
      if (!codeToId.has(code)) {
        const created = await Subject.create({
          user_id: req.user._id,
          name: s.name.trim(),
          subject_code: code,
          max_marks: Number(s.max_marks) > 0 ? Number(s.max_marks) : 100,
          semester: s.semester || "Semester 1",
          credits: Number(s.credits) || 3,
          use_weighted: Boolean(s.use_weighted),
          weights: s.weights || undefined,
          attended_classes: Number(s.attended_classes) || 0,
          total_classes: Number(s.total_classes) || 0,
        });
        codeToId.set(code, created._id);
        importedSubjects++;
      }
    }

    for (const g of grades) {
      const code = (g.subject_code || "").trim().toUpperCase();
      const subjectId = codeToId.get(code);
      const obtained = Number(g.obtained_marks);
      const maximum = Number(g.maximum_marks);
      if (
        !subjectId ||
        !EXAM_TYPES.includes(g.exam_type) ||
        Number.isNaN(obtained) ||
        Number.isNaN(maximum) ||
        maximum <= 0 ||
        obtained < 0 ||
        obtained > maximum
      ) {
        continue;
      }
      await Grade.create({
        user_id: req.user._id,
        subject_id: subjectId,
        exam_type: g.exam_type,
        obtained_marks: obtained,
        maximum_marks: maximum,
        exam_date: new Date(g.exam_date || Date.now()),
        remarks: (g.remarks || "").trim(),
      });
      importedGrades++;
    }

    for (const u of upcoming) {
      const code = (u.subject_code || "").trim().toUpperCase();
      const subjectId = codeToId.get(code);
      if (!subjectId || !u.title || !u.due_date) continue;
      await UpcomingTask.create({
        user_id: req.user._id,
        subject_id: subjectId,
        title: u.title.trim(),
        exam_type: EXAM_TYPES.includes(u.exam_type) ? u.exam_type : "Assignment",
        due_date: new Date(u.due_date),
        max_marks: Number(u.max_marks) || 100,
        completed: Boolean(u.completed),
      });
    }

    res.json({
      message: `Backup restored: ${importedSubjects} new subjects and ${importedGrades} marks records imported.`,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
