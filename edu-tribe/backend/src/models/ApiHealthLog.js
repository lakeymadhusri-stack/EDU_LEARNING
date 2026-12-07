import mongoose from "mongoose";
const schema = new mongoose.Schema({
  provider: { type: String, required: true },
  status: { type: String, enum: ["success", "failure"], required: true },
  latencyMs: Number,
  message: String
}, { timestamps: true });
export default mongoose.model("ApiHealthLog", schema);
