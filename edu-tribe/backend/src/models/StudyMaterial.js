
import mongoose from "mongoose";

const studyMaterialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },

    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000
    },

    category: {
      type: String,
      required: true,
      enum: [
        "School",
        "Intermediate",
        "Higher Education",
        "Competitive Exams",
        "Skills"
      ]
    },

    classLevel: {
      type: String,
      default: "",
      trim: true
    },

    subject: {
      type: String,
      default: "",
      trim: true
    },

    chapter: {
      type: String,
      default: "",
      trim: true
    },

    resourceType: {
      type: String,
      enum: ["pdf", "link"],
      default: "pdf"
    },

    resourceUrl: {
      type: String,
      default: "",
      trim: true
    },

    source: {
      type: String,
      default: "",
      trim: true
    },

    // Existing PDF upload fields.
    // Optional so external links can also be saved.
    fileName: {
      type: String,
      default: ""
    },

    fileUrl: {
      type: String,
      default: ""
    },

    fileSize: {
      type: Number,
      default: 0
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    isPublished: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

studyMaterialSchema.index({
  category: 1,
  classLevel: 1,
  subject: 1,
  chapter: 1,
  isPublished: 1
});

export default mongoose.model("StudyMaterial", studyMaterialSchema);
