
import mongoose from "mongoose";

// Syllabus topics
const syllabusSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  topics: {
    type: [String],
    default: []
  }
});

// Study materials
const materialSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ["PDF", "Notes", "Book", "Website", "Document"],
    default: "PDF"
  },
  subject: {
    type: String,
    default: ""
  },
  chapter: {
    type: String,
    default: ""
  },
  language: {
    type: String,
    enum: ["en", "te", "both"],
    default: "both"
  },
  url: {
    type: String,
    default: ""
  },
  description: {
    type: String,
    default: ""
  }
});

// Video lessons
const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ""
  },
  chapter: {
    type: String,
    default: ""
  },
  videoUrl: {
    type: String,
    default: ""
  },
  order: {
    type: Number,
    default: 0
  }
});

// Main Course Schema
const courseSchema = new mongoose.Schema({

  // Basic information
  title: {
    type: String,
    required: true,
    trim: true
  },

  description: {
    type: String,
    default: ""
  },

  category: {
    type: String,
    default: "School Education"
  },

  // School / Intermediate / UG / PG / PhD
  educationLevel: {
    type: String,
    enum: [
      "School",
      "Intermediate",
      "UG",
      "PG",
      "PhD",
      "Competitive Exams",
      "Skill Development"
    ],
    default: "School"
  },

  // Existing difficulty level
  level: {
    type: String,
    default: "Beginner"
  },

  // Board and university information
  board: {
    type: String,
    default: ""
  },

  university: {
    type: String,
    default: ""
  },

  // Class and academic information
  classLevel: {
    type: String,
    default: ""
  },

  academicYear: {
    type: String,
    default: ""
  },

  semester: {
    type: String,
    default: ""
  },

  degree: {
    type: String,
    default: ""
  },

  stream: {
    type: String,
    default: ""
  },

  branch: {
    type: String,
    default: ""
  },

  specialization: {
    type: String,
    default: ""
  },

  // Competitive examination information
  examName: {
    type: String,
    default: ""
  },

  // Subject information
  subject: {
    type: String,
    default: ""
  },

  subjectCode: {
    type: String,
    default: ""
  },

  courseCode: {
    type: String,
    default: ""
  },

  language: {
    type: String,
    enum: ["en", "te", "both"],
    default: "both"
  },

  thumbnail: {
    type: String,
    default: ""
  },

  // Learning content
  syllabus: {
    type: [syllabusSchema],
    default: []
  },

  materials: {
    type: [materialSchema],
    default: []
  },

  lessons: {
    type: [lessonSchema],
    default: []
  },

  // Instructor
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  published: {
    type: Boolean,
    default: true
  }

}, { timestamps: true });

// Useful indexes for course filtering
courseSchema.index({
  educationLevel: 1,
  category: 1,
  subject: 1
});

courseSchema.index({
  board: 1,
  university: 1,
  classLevel: 1
});

export default mongoose.model("Course", courseSchema);
