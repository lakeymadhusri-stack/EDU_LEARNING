import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["student", "teacher", "parent", "admin", "reviewer", "academy", "mentor"], default: "student" },
  preferredLanguage: { type: String, enum: ["en", "te"], default: "en" },
  classLevel: { type: String, default: "" },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model("User", userSchema);
