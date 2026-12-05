const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
      maxlength: 100,
    },
    subject_code: {
      type: String,
      required: [true, "Subject code is required"],
      unique: true,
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
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Subject", subjectSchema);
