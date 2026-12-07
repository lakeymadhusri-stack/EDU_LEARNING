import { Router } from "express";
import Lesson from "../models/Lesson.js";
import { protect, allowRoles } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.get("/course/:courseId", asyncHandler(async (req, res) => res.json(await Lesson.find({ course: req.params.courseId, isPublished: true }).sort({ order: 1 }))));
router.post("/", protect, allowRoles("teacher", "admin"), asyncHandler(async (req, res) => res.status(201).json(await Lesson.create(req.body))));
export default router;
