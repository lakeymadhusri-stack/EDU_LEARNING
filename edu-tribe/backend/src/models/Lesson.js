import mongoose from "mongoose";
const lessonSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  content: { type: String, default: "" },
  resourceUrl: { type: String, default: "" },
  type: { type: String, enum: ["text", "video", "pdf", "audio"], default: "text" },
  order: { type: Number, default: 1 },
  isPublished: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model("Lesson", lessonSchema);
