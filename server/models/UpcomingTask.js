const mongoose = require("mongoose");
const { EXAM_TYPES } = require("./Grade");

const upcomingTaskSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    subject_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject is required"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 120,
    },
    exam_type: {
      type: String,
      required: true,
      enum: EXAM_TYPES,
      default: "Assignment",
    },
    due_date: {
      type: Date,
      required: [true, "Due date is required"],
    },
    max_marks: {
      type: Number,
      min: 1,
      default: 100,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("UpcomingTask", upcomingTaskSchema);
