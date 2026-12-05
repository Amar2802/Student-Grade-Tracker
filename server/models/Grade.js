const mongoose = require("mongoose");

const EXAM_TYPES = ["Internal", "Mid-Term", "Final", "Assignment"];

const gradeSchema = new mongoose.Schema(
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
    exam_type: {
      type: String,
      required: [true, "Exam type is required"],
      enum: {
        values: EXAM_TYPES,
        message: "Exam type must be Internal, Mid-Term, Final, or Assignment",
      },
    },
    obtained_marks: {
      type: Number,
      required: [true, "Obtained marks is required"],
      min: [0, "Obtained marks cannot be negative"],
    },
    maximum_marks: {
      type: Number,
      required: [true, "Maximum marks is required"],
      min: [1, "Maximum marks must be greater than 0"],
    },
    exam_date: {
      type: Date,
      required: [true, "Exam date is required"],
    },
    remarks: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

module.exports = {
  Grade: mongoose.model("Grade", gradeSchema),
  EXAM_TYPES,
};
