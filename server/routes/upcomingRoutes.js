const express = require("express");
const UpcomingTask = require("../models/UpcomingTask");
const Subject = require("../models/Subject");
const { EXAM_TYPES } = require("../models/Grade");

const router = express.Router();

// GET /api/upcoming
router.get("/", async (req, res, next) => {
  try {
    const tasks = await UpcomingTask.find({ user_id: req.user._id })
      .populate("subject_id", "name subject_code max_marks")
      .sort({ completed: 1, due_date: 1 })
      .lean();
    res.json(tasks);
  } catch (error) {
    next(error);
  }
});

// POST /api/upcoming
router.post("/", async (req, res, next) => {
  try {
    const { subject_id, title, exam_type, due_date, max_marks } = req.body;
    if (!subject_id || !title || !due_date) {
      return res.status(400).json({
        message: "Subject, title, and due date are required.",
      });
    }

    const subject = await Subject.findOne({
      _id: subject_id,
      user_id: req.user._id,
    });
    if (!subject) {
      return res.status(404).json({ message: "Subject not found." });
    }

    const task = await UpcomingTask.create({
      user_id: req.user._id,
      subject_id: subject._id,
      title: title.trim(),
      exam_type: EXAM_TYPES.includes(exam_type) ? exam_type : "Assignment",
      due_date: new Date(due_date),
      max_marks: Number(max_marks) > 0 ? Number(max_marks) : subject.max_marks,
    });

    const populated = await UpcomingTask.findById(task._id)
      .populate("subject_id", "name subject_code max_marks")
      .lean();

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/upcoming/:id/toggle
router.patch("/:id/toggle", async (req, res, next) => {
  try {
    const task = await UpcomingTask.findOne({
      _id: req.params.id,
      user_id: req.user._id,
    });
    if (!task) {
      return res.status(404).json({ message: "Upcoming item not found." });
    }

    task.completed = !task.completed;
    await task.save();
    res.json(task);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/upcoming/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await UpcomingTask.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: "Upcoming item not found." });
    }
    res.json({ message: "Deadline removed." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
