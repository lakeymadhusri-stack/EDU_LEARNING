import mongoose from "mongoose";
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
  answers: [{ type: Number }],
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  feedback: { type: String, default: "" }
}, { timestamps: true });

schema.index({ user: 1, quiz: 1, createdAt: -1 });

export default mongoose.model("QuizAttempt", schema);
