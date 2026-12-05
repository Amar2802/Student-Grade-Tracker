const express = require("express");
const Subject = require("../models/Subject");
const { Grade, EXAM_TYPES } = require("../models/Grade");
const {
  calculatePercentage,
  calculateGrade,
  getGradeBadgeClass,
  getProgressBarClass,
} = require("../utils/gradeCalculator");

const router = express.Router();

const formatGradeResponse = (g) => {
  const pct = calculatePercentage(g.obtained_marks, g.maximum_marks);
  const letter = calculateGrade(pct);
  return {
    ...g,
    percentage: pct,
    grade: letter,
    badge_class: getGradeBadgeClass(letter),
    progress_class: getProgressBarClass(pct),
  };
};

const validateMarksPayload = async (body) => {
  const { subject_id, exam_type, obtained_marks, maximum_marks, exam_date, remarks } = body;

  if (!subject_id) {
    return { error: "Please select a valid subject." };
  }

  const subject = await Subject.findById(subject_id);
  if (!subject) {
    return { error: "Selected subject does not exist." };
  }

  if (!EXAM_TYPES.includes(exam_type)) {
    return { error: "Please select a valid exam type." };
  }

  const obtained = Number(obtained_marks);
  const maximum = Number(maximum_marks);

  if (Number.isNaN(obtained) || Number.isNaN(maximum)) {
    return { error: "Obtained marks and maximum marks must be valid numbers." };
  }

  if (maximum <= 0) {
    return { error: "Maximum marks must be greater than 0." };
  }

  if (obtained < 0) {
    return { error: "Obtained marks cannot be negative." };
  }

  if (obtained > maximum) {
    return { error: "Obtained marks cannot exceed maximum marks." };
  }

  const parsedDate = new Date(exam_date);
  if (!exam_date || Number.isNaN(parsedDate.getTime())) {
    return { error: "Please enter a valid exam date." };
  }

  return {
    data: {
      subject_id: subject._id,
      exam_type,
      obtained_marks: Number(obtained.toFixed(2)),
      maximum_marks: Number(maximum.toFixed(2)),
      exam_date: parsedDate,
      remarks: (remarks || "").trim(),
    },
  };
};

// GET /api/grades?subject_id=...&exam_type=...&sort=...
router.get("/", async (req, res, next) => {
  try {
    const { subject_id, exam_type, sort = "date_desc" } = req.query;
    const filter = {};

    if (subject_id) {
      filter.subject_id = subject_id;
    }

    if (exam_type && EXAM_TYPES.includes(exam_type)) {
      filter.exam_type = exam_type;
    }

    let sortObj = { exam_date: -1, created_at: -1 };
    if (sort === "date_asc") sortObj = { exam_date: 1, created_at: 1 };
    else if (sort === "marks_desc") sortObj = { obtained_marks: -1 };
    else if (sort === "marks_asc") sortObj = { obtained_marks: 1 };

    const grades = await Grade.find(filter)
      .populate("subject_id", "name subject_code max_marks")
      .sort(sortObj)
      .lean();

    const formatted = grades.map(formatGradeResponse);

    if (sort === "pct_desc") {
      formatted.sort((a, b) => b.percentage - a.percentage);
    }

    res.json(formatted);
  } catch (error) {
    next(error);
  }
});

// GET /api/grades/:id
router.get("/:id", async (req, res, next) => {
  try {
    const grade = await Grade.findById(req.params.id)
      .populate("subject_id", "name subject_code max_marks")
      .lean();

    if (!grade) {
      return res.status(404).json({ message: "Marks record not found." });
    }

    res.json(formatGradeResponse(grade));
  } catch (error) {
    next(error);
  }
});

// POST /api/grades
router.post("/", async (req, res, next) => {
  try {
    const { error, data } = await validateMarksPayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const created = await Grade.create(data);
    const populated = await Grade.findById(created._id)
      .populate("subject_id", "name subject_code max_marks")
      .lean();

    res.status(201).json(formatGradeResponse(populated));
  } catch (error) {
    next(error);
  }
});

// PUT /api/grades/:id
router.put("/:id", async (req, res, next) => {
  try {
    const existing = await Grade.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Marks record not found." });
    }

    const { error, data } = await validateMarksPayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const updated = await Grade.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    })
      .populate("subject_id", "name subject_code max_marks")
      .lean();

    res.json(formatGradeResponse(updated));
  } catch (error) {
    next(error);
  }
});

// DELETE /api/grades/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await Grade.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Marks record not found." });
    }

    res.json({ message: "Marks record deleted successfully." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
