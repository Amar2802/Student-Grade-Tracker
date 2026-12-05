const express = require("express");
const Subject = require("../models/Subject");
const { Grade, EXAM_TYPES } = require("../models/Grade");
const UpcomingTask = require("../models/UpcomingTask");
const {
  buildSubjectStats,
  calculatePercentage,
  calculateGrade,
  getGradeBadgeClass,
  getProgressBarClass,
  predictRequiredMarks,
} = require("../utils/gradeCalculator");

const router = express.Router();

// GET /api/subjects?search=...&semester=...
router.get("/", async (req, res, next) => {
  try {
    const search = (req.query.search || "").trim();
    const semester = (req.query.semester || "").trim();
    const filter = { user_id: req.user._id };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { subject_code: { $regex: search, $options: "i" } },
      ];
    }

    if (semester) {
      filter.semester = semester;
    }

    const subjects = await Subject.find(filter).sort({ name: 1 }).lean();
    const subjectIds = subjects.map((s) => s._id);
    const grades = await Grade.find({
      user_id: req.user._id,
      subject_id: { $in: subjectIds },
    }).lean();

    const stats = buildSubjectStats(subjects, grades);
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

// GET /api/subjects/:id (Subject Detail View)
router.get("/:id", async (req, res, next) => {
  try {
    const subject = await Subject.findOne({
      _id: req.params.id,
      user_id: req.user._id,
    }).lean();

    if (!subject) {
      return res.status(404).json({ message: "Subject not found." });
    }

    const grades = await Grade.find({
      user_id: req.user._id,
      subject_id: subject._id,
    })
      .sort({ exam_date: -1, created_at: -1 })
      .lean();

    const enrichedGrades = grades.map((g) => {
      const pct = calculatePercentage(g.obtained_marks, g.maximum_marks);
      const letter = calculateGrade(pct);
      return {
        ...g,
        percentage: pct,
        grade: letter,
        badge_class: getGradeBadgeClass(letter),
        progress_class: getProgressBarClass(pct),
      };
    });

    const [stat] = buildSubjectStats([subject], grades);

    // Category breakdown
    const categories = EXAM_TYPES.map((etype) => {
      const catGrades = enrichedGrades.filter((g) => g.exam_type === etype);
      const catObt = catGrades.reduce((s, g) => s + g.obtained_marks, 0);
      const catMax = catGrades.reduce((s, g) => s + g.maximum_marks, 0);
      const pct = calculatePercentage(catObt, catMax);
      return {
        exam_type: etype,
        weight: subject.weights?.[etype] ?? 0,
        count: catGrades.length,
        obtained: Number(catObt.toFixed(2)),
        maximum: Number(catMax.toFixed(2)),
        percentage: pct,
        grade: catGrades.length > 0 ? calculateGrade(pct) : "N/A",
      };
    });

    const predictions = predictRequiredMarks(
      stat.total_obtained,
      stat.total_max,
      subject.max_marks || 100
    );

    res.json({
      stat,
      grades: enrichedGrades,
      categories,
      predictions,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/subjects
router.post("/", async (req, res, next) => {
  try {
    const name = (req.body.name || "").trim();
    const subject_code = (req.body.subject_code || "").trim().toUpperCase();
    const max_marks = Number(req.body.max_marks);
    const semester = (req.body.semester || "Semester 1").trim() || "Semester 1";
    const credits = req.body.credits !== undefined ? Number(req.body.credits) : 3;
    const use_weighted = Boolean(req.body.use_weighted);
    const weights = req.body.weights || undefined;
    const attended_classes = Math.max(0, Number(req.body.attended_classes || 0));
    const total_classes = Math.max(
      attended_classes,
      Number(req.body.total_classes || 0)
    );

    if (!name || !subject_code || !Number.isInteger(max_marks) || max_marks <= 0) {
      return res.status(400).json({
        message: "Valid subject name, code, and positive integer max_marks are required.",
      });
    }

    if (Number.isNaN(credits) || credits < 1 || credits > 20) {
      return res.status(400).json({
        message: "Credits must be a number between 1 and 20.",
      });
    }

    const existing = await Subject.findOne({
      user_id: req.user._id,
      subject_code,
    });
    if (existing) {
      return res.status(409).json({
        message: `Subject code '${subject_code}' already exists.`,
      });
    }

    const subject = await Subject.create({
      user_id: req.user._id,
      name,
      subject_code,
      max_marks,
      semester,
      credits,
      use_weighted,
      weights,
      attended_classes,
      total_classes,
    });
    res.status(201).json(subject);
  } catch (error) {
    next(error);
  }
});

// PUT /api/subjects/:id
router.put("/:id", async (req, res, next) => {
  try {
    const name = (req.body.name || "").trim();
    const subject_code = (req.body.subject_code || "").trim().toUpperCase();
    const max_marks = Number(req.body.max_marks);
    const semester = (req.body.semester || "Semester 1").trim() || "Semester 1";
    const credits = req.body.credits !== undefined ? Number(req.body.credits) : 3;

    if (!name || !subject_code || !Number.isInteger(max_marks) || max_marks <= 0) {
      return res.status(400).json({
        message: "Valid subject name, code, and positive integer max_marks are required.",
      });
    }

    if (Number.isNaN(credits) || credits < 1 || credits > 20) {
      return res.status(400).json({
        message: "Credits must be a number between 1 and 20.",
      });
    }

    const duplicate = await Subject.findOne({
      user_id: req.user._id,
      subject_code,
      _id: { $ne: req.params.id },
    });
    if (duplicate) {
      return res.status(409).json({
        message: `Another subject already uses code '${subject_code}'.`,
      });
    }

    const updateFields = { name, subject_code, max_marks, semester, credits };
    if (req.body.use_weighted !== undefined) {
      updateFields.use_weighted = Boolean(req.body.use_weighted);
    }
    if (req.body.weights) {
      updateFields.weights = req.body.weights;
    }
    if (req.body.attended_classes !== undefined) {
      updateFields.attended_classes = Math.max(0, Number(req.body.attended_classes));
    }
    if (req.body.total_classes !== undefined) {
      updateFields.total_classes = Math.max(
        updateFields.attended_classes || 0,
        Number(req.body.total_classes)
      );
    }

    const updated = await Subject.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user._id },
      updateFields,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Subject not found." });
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/subjects/:id/attendance
router.patch("/:id/attendance", async (req, res, next) => {
  try {
    const { action } = req.body; // "attend" | "miss" | "reset"
    const subject = await Subject.findOne({
      _id: req.params.id,
      user_id: req.user._id,
    });
    if (!subject) {
      return res.status(404).json({ message: "Subject not found." });
    }

    if (action === "attend") {
      subject.attended_classes = (subject.attended_classes || 0) + 1;
      subject.total_classes = (subject.total_classes || 0) + 1;
    } else if (action === "miss") {
      subject.total_classes = (subject.total_classes || 0) + 1;
    } else if (action === "reset") {
      subject.attended_classes = 0;
      subject.total_classes = 0;
    } else {
      return res.status(400).json({ message: "Invalid attendance action." });
    }

    await subject.save();
    res.json(subject);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/subjects/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const subject = await Subject.findOne({
      _id: req.params.id,
      user_id: req.user._id,
    });
    if (!subject) {
      return res.status(404).json({ message: "Subject not found." });
    }

    await Grade.deleteMany({ user_id: req.user._id, subject_id: subject._id });
    await UpcomingTask.deleteMany({ user_id: req.user._id, subject_id: subject._id });
    await subject.deleteOne();

    res.json({
      message: `Subject '${subject.name}' and its associated marks were deleted.`,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
