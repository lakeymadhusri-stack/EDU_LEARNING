import mongoose from "mongoose";
const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String }],
  correctAnswer: { type: Number, required: true },
  explanation: { type: String, default: "" }
}, { _id: false });
const quizSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  kind: { type: String, enum: ["practice", "exam"], default: "practice" },
  examName: { type: String, default: "", trim: true, maxlength: 120 },
  subject: { type: String, default: "", trim: true, maxlength: 120 },
  classLevel: { type: String, default: "", trim: true, maxlength: 80 },
  questions: [questionSchema],
  durationMinutes: { type: Number, default: 15, min: 1, max: 360 },
  published: { type: Boolean, default: true }
}, { timestamps: true });

quizSchema.index({ kind: 1, published: 1, course: 1 });

export default mongoose.model("Quiz", quizSchema);
