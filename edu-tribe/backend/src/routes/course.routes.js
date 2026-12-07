
import { Router } from "express";
import Course from "../models/Course.js";
import { protect, allowRoles } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

// GET ALL PUBLISHED COURSES
router.get("/", asyncHandler(async (req, res) => {
  const filter = { published: true };

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (req.query.search) {
    filter.$or = [
      { title: new RegExp(req.query.search, "i") },
      { subject: new RegExp(req.query.search, "i") }
    ];
  }

  const courses = await Course.find(filter)
    .populate("instructor", "name")
    .sort({ createdAt: -1 });

  res.json(courses);
}));

// ADD OR UPDATE COURSE CONTENT
// Only Admin and Teacher can update course content.
router.put(
  "/:id/content",
  protect,
  allowRoles("teacher", "admin"),
  asyncHandler(async (req, res) => {
    const { syllabus, materials, lessons } = req.body;

    const hasContent =
      syllabus !== undefined ||
      materials !== undefined ||
      lessons !== undefined;

    if (!hasContent) {
      return res.status(400).json({
        message: "Please provide syllabus, materials or lessons."
      });
    }

    if (
      (syllabus !== undefined && !Array.isArray(syllabus)) ||
      (materials !== undefined && !Array.isArray(materials)) ||
      (lessons !== undefined && !Array.isArray(lessons))
    ) {
      return res.status(400).json({
        message: "Syllabus, materials and lessons must be arrays."
      });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        message: "Course not found."
      });
    }

    // Teachers can update only their own courses.
    if (
      req.user.role === "teacher" &&
      String(course.instructor) !== String(req.user._id)
    ) {
      return res.status(403).json({
        message: "You can update only your own courses."
      });
    }

    if (syllabus !== undefined) {
      course.syllabus = syllabus;
    }

    if (materials !== undefined) {
      course.materials = materials;
    }

    if (lessons !== undefined) {
      course.lessons = lessons;
    }

    await course.save();

    res.json({
      message: "Course content updated successfully.",
      course
    });
  })
);

// ADMIN: Get all courses, including unpublished subjects.
router.get(
  "/admin/all",
  protect,
  allowRoles("admin"),
  asyncHandler(async (_req, res) => {
    const courses = await Course.find()
      .populate("instructor", "name")
      .sort({ createdAt: -1 });

    res.json(courses);
  })
);

// ADMIN / TEACHER: Update course and subject details.
router.put(
  "/:id",
  protect,
  allowRoles("teacher", "admin"),
  asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        message: "Course not found."
      });
    }

    if (
      req.user.role === "teacher" &&
      String(course.instructor) !== String(req.user._id)
    ) {
      return res.status(403).json({
        message: "You can update only your own courses."
      });
    }

    const editableFields = [
      "title",
      "description",
      "category",
      "educationLevel",
      "level",
      "board",
      "classLevel",
      "academicYear",
      "semester",
      "degree",
      "stream",
      "branch",
      "specialization",
      "examName",
      "subject",
      "subjectCode",
      "courseCode",
      "language",
      "published"
    ];

    for (const field of editableFields) {
      if (req.body[field] !== undefined) {
        course[field] = req.body[field];
      }
    }

    await course.save();

    res.json({
      message: "Course updated successfully.",
      course
    });
  })
);

// ADMIN / TEACHER: Delete a course or subject.
router.delete(
  "/:id",
  protect,
  allowRoles("teacher", "admin"),
  asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        message: "Course not found."
      });
    }

    if (
      req.user.role === "teacher" &&
      String(course.instructor) !== String(req.user._id)
    ) {
      return res.status(403).json({
        message: "You can delete only your own courses."
      });
    }

    await course.deleteOne();

    res.json({
      message: "Course deleted successfully."
    });
  })
);

// GET SINGLE COURSE WITH ALL CONTENT
router.get("/:id", asyncHandler(async (req, res) => {
  const course = await Course.findOne({
    _id: req.params.id,
    published: true
  }).populate("instructor", "name");

  if (!course) {
    return res.status(404).json({
      message: "Course not found."
    });
  }

  res.json(course);
}));

// CREATE COURSE
router.post(
  "/",
  protect,
  allowRoles("teacher", "admin"),
  asyncHandler(async (req, res) => {
    const course = await Course.create({
      ...req.body,
      instructor: req.user._id
    });

    res.status(201).json(course);
  })
);

export default router;
