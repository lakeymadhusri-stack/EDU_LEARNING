import { Router } from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Quiz from "../models/Quiz.js";
import StudyMaterial from "../models/StudyMaterial.js";
import Lesson from "../models/Lesson.js";
import { protect, allowRoles } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/students",
  protect,
  allowRoles("admin"),
  asyncHandler(async (_req, res) => {
    const students = await User.find({ role: "student" })
      .select("name email classLevel isActive createdAt")
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    res.json(students);
  })
);

router.patch(
  "/students/:studentId/status",
  protect,
  allowRoles("admin"),
  asyncHandler(async (req, res) => {
    if (
      !mongoose.isValidObjectId(req.params.studentId) ||
      typeof req.body.isActive !== "boolean"
    ) {
      return res.status(400).json({ message: "Student status is invalid." });
    }

    const student = await User.findOneAndUpdate(
      { _id: req.params.studentId, role: "student" },
      { $set: { isActive: req.body.isActive } },
      { new: true, runValidators: true }
    ).select("name email classLevel isActive createdAt");

    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    res.json(student);
  })
);

router.get(
  "/lessons",
  protect,
  allowRoles("admin"),
  asyncHandler(async (_req, res) => {
    const lessons = await Lesson.find()
      .populate("course", "title")
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    res.json(lessons);
  })
);

router.get(
  "/stats",
  protect,
  allowRoles("admin"),
  asyncHandler(async (_req, res) => {
    const [students, courses, quizzes, studyMaterials] = await Promise.all([
      User.countDocuments({ role: "student" }),
      Course.countDocuments(),
      Quiz.countDocuments(),
      StudyMaterial.countDocuments()
    ]);

    res.json({ students, courses, quizzes, studyMaterials });
  })
);

export default router;
