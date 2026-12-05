const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
      maxlength: 100,
    },
    subject_code: {
      type: String,
      required: [true, "Subject code is required"],
      trim: true,
      uppercase: true,
      maxlength: 20,
    },
    max_marks: {
      type: Number,
      required: [true, "Maximum marks is required"],
      min: [1, "Maximum marks must be greater than 0"],
      default: 100,
    },
    semester: {
      type: String,
      trim: true,
      default: "Semester 1",
      maxlength: 40,
    },
    credits: {
      type: Number,
      min: [1, "Credits must be at least 1"],
      max: [20, "Credits cannot exceed 20"],
      default: 3,
    },
    // Weighted syllabus grading (optional)
    use_weighted: {
      type: Boolean,
      default: false,
    },
    weights: {
      Internal: { type: Number, min: 0, max: 100, default: 20 },
      "Mid-Term": { type: Number, min: 0, max: 100, default: 30 },
      Final: { type: Number, min: 0, max: 100, default: 40 },
      Assignment: { type: Number, min: 0, max: 100, default: 10 },
    },
    // Attendance tracking
    attended_classes: {
      type: Number,
      min: 0,
      default: 0,
    },
    total_classes: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

subjectSchema.index({ user_id: 1, subject_code: 1 }, { unique: true });

module.exports = mongoose.model("Subject", subjectSchema);
