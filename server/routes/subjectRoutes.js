const express = require("express");
const Subject = require("../models/Subject");
const { Grade } = require("../models/Grade");
const { buildSubjectStats } = require("../utils/gradeCalculator");

const router = express.Router();

// GET /api/subjects?search=...&semester=...
router.get("/", async (req, res, next) => {
  try {
    const search = (req.query.search || "").trim();
    const semester = (req.query.semester || "").trim();
    const filter = {};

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
    const grades = await Grade.find({ subject_id: { $in: subjectIds } }).lean();

    const stats = buildSubjectStats(subjects, grades);
    res.json(stats);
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

    const existing = await Subject.findOne({ subject_code });
    if (existing) {
      return res.status(409).json({
        message: `Subject code '${subject_code}' already exists.`,
      });
    }

    const subject = await Subject.create({
      name,
      subject_code,
      max_marks,
      semester,
      credits,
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
      subject_code,
      _id: { $ne: req.params.id },
    });
    if (duplicate) {
      return res.status(409).json({
        message: `Another subject already uses code '${subject_code}'.`,
      });
    }

    const updated = await Subject.findByIdAndUpdate(
      req.params.id,
      { name, subject_code, max_marks, semester, credits },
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

// DELETE /api/subjects/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: "Subject not found." });
    }

    await Grade.deleteMany({ subject_id: subject._id });
    await subject.deleteOne();

    res.json({
      message: `Subject '${subject.name}' and its associated marks were deleted.`,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
