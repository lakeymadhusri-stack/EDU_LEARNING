
import { Router } from "express";
import mongoose from "mongoose";
import Course from "../models/Course.js";
import Quiz from "../models/Quiz.js";
import QuizAttempt from "../models/QuizAttempt.js";
import { protect, allowRoles } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

const feedbackFor = (percentage) => {
  if (percentage >= 80) return "Excellent work! Keep learning.";
  if (percentage >= 50) return "Good effort! Practise a little more.";
  return "Keep practising. Review the explanations and try again.";
};

// Student: get published subject-linked exams.
router.get(
  "/exams",
  protect,
  allowRoles("student"),
  asyncHandler(async (_req, res) => {
    const exams = await Quiz.find({
      kind: "exam",
      published: true
    })
      .populate("course", "title subject classLevel educationLevel")
      .sort({ createdAt: -1 })
      .lean();

    res.json(exams.map(({ questions, ...exam }) => ({
      ...exam,
      subject: exam.subject || exam.course?.subject || exam.course?.title || "",
      classLevel: exam.classLevel || exam.course?.classLevel || "",
      questionCount: questions.length
    })));
  })
);

// Student: previous exam marks and feedback.
router.get(
  "/my-attempts",
  protect,
  allowRoles("student"),
  asyncHandler(async (req, res) => {
    const attempts = await QuizAttempt.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(200)
      .populate({
        path: "quiz",
        match: { kind: "exam" },
        select: "title kind examName subject classLevel course",
        populate: {
          path: "course",
          select: "title subject classLevel"
        }
      })
      .lean();

    res.json(attempts.filter((attempt) => attempt.quiz).map((attempt) => ({
      attemptId: attempt._id,
      quizId: attempt.quiz._id,
      title: attempt.quiz.title,
      subject: attempt.quiz.subject || attempt.quiz.course?.subject || attempt.quiz.course?.title || "",
      classLevel: attempt.quiz.classLevel || attempt.quiz.course?.classLevel || "",
      score: attempt.score,
      total: attempt.total,
      percentage: attempt.total
        ? Math.round((attempt.score / attempt.total) * 100)
        : 0,
      feedback: attempt.feedback || "",
      createdAt: attempt.createdAt
    })));
  })
);

// Admin: exams available for management.
router.get(
  "/admin/all",
  protect,
  allowRoles("admin"),
  asyncHandler(async (_req, res) => {
    const exams = await Quiz.find({ kind: "exam" })
      .populate("course", "title subject classLevel")
      .sort({ createdAt: -1 })
      .lean();

    res.json(exams.map(({ questions, ...exam }) => ({
      ...exam,
      subject: exam.subject || exam.course?.subject || exam.course?.title || "",
      classLevel: exam.classLevel || exam.course?.classLevel || "",
      questionCount: questions.length
    })));
  })
);

// Admin: review submitted exam marks.
router.get(
  "/admin/attempts",
  protect,
  allowRoles("admin"),
  asyncHandler(async (req, res) => {
    const quizFilter = req.query.quizId
      ? { _id: req.query.quizId, kind: "exam" }
      : { kind: "exam" };
    const quizIds = await Quiz.find(quizFilter).distinct("_id");

    const attempts = await QuizAttempt.find({ quiz: { $in: quizIds } })
      .sort({ createdAt: -1 })
      .limit(500)
      .populate("user", "name email classLevel")
      .populate({
        path: "quiz",
        select: "title subject classLevel course",
        populate: {
          path: "course",
          select: "title subject classLevel"
        }
      })
      .lean();

    res.json(attempts.map((attempt) => ({
      attemptId: attempt._id,
      quizId: attempt.quiz?._id,
      studentName: attempt.user?.name || "Student",
      studentEmail: attempt.user?.email || "",
      studentClass: attempt.user?.classLevel || "",
      examTitle: attempt.quiz?.title || "Exam",
      subject: attempt.quiz?.subject || attempt.quiz?.course?.subject || attempt.quiz?.course?.title || "",
      score: attempt.score,
      total: attempt.total,
      percentage: attempt.total
        ? Math.round((attempt.score / attempt.total) * 100)
        : 0,
      feedback: attempt.feedback || "",
      createdAt: attempt.createdAt
    })));
  })
);

// Student: get published practice quizzes and exams for a course.
router.get(
  "/course/:courseId",
  asyncHandler(async (req, res) => {
    const quizzes = await Quiz.find({
      course: req.params.courseId,
      published: true,
      $or: [
        { kind: { $in: ["practice", "exam"] } },
        { kind: { $exists: false } }
      ]
    }).lean();

    res.json(
      quizzes.map(({ questions, ...quiz }) => ({
        ...quiz,
        questionCount: questions.length
      }))
    );
  })
);

// Get individual quiz questions
// Correct answers are hidden until the student submits.
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      published: true
    }).lean();

    if (!quiz) {
      return res.status(404).json({
        message: "Quiz not found."
      });
    }

    const safeQuestions = quiz.questions.map(question => ({
      _id: question._id,
      question: question.question,
      options: question.options
    }));

    res.json({
      _id: quiz._id,
      title: quiz.title,
      kind: quiz.kind || "practice",
      examName: quiz.examName,
      subject: quiz.subject,
      classLevel: quiz.classLevel,
      durationMinutes: quiz.durationMinutes,
      questions: safeQuestions
    });
  })
);

// Create quiz (Teacher/Admin)
router.post(
  "/",
  protect,
  allowRoles("teacher", "admin"),
  asyncHandler(async (req, res) => {
    const {
      course: courseId,
      title,
      kind = "practice",
      examName = "",
      durationMinutes = 15,
      questions = [],
      published = true
    } = req.body;

    if (
      typeof courseId !== "string" ||
      !mongoose.isValidObjectId(courseId) ||
      typeof title !== "string" ||
      !title.trim()
    ) {
      return res.status(400).json({
        message: "Course and exam title are required."
      });
    }

    if (!["practice", "exam"].includes(kind)) {
      return res.status(400).json({
        message: "Exam type is invalid."
      });
    }

    if (
      typeof examName !== "string" ||
      (req.body.subject !== undefined && typeof req.body.subject !== "string") ||
      (req.body.classLevel !== undefined && typeof req.body.classLevel !== "string") ||
      typeof published !== "boolean"
    ) {
      return res.status(400).json({
        message: "Exam details are invalid."
      });
    }

    if (
      !Array.isArray(questions) ||
      questions.length === 0 ||
      questions.length > 100
    ) {
      return res.status(400).json({
        message: "Add between 1 and 100 questions."
      });
    }

    const invalidQuestion = questions.find((question) =>
      !question ||
      typeof question.question !== "string" ||
      !question.question.trim() ||
      !Array.isArray(question.options) ||
      question.options.length < 2 ||
      question.options.some((option) => (
        typeof option !== "string" || !option.trim()
      )) ||
      (
        question.explanation !== undefined &&
        typeof question.explanation !== "string"
      ) ||
      !Number.isInteger(question.correctAnswer) ||
      question.correctAnswer < 0 ||
      question.correctAnswer >= question.options.length
    );

    if (invalidQuestion) {
      return res.status(400).json({
        message: "Each question needs at least two options and one valid correct answer."
      });
    }

    const duration = Number(durationMinutes);

    if (!Number.isInteger(duration) || duration < 1 || duration > 360) {
      return res.status(400).json({
        message: "Duration must be between 1 and 360 minutes."
      });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(400).json({
        message: "Select a valid course or subject."
      });
    }

    const quiz = await Quiz.create({
      course: course._id,
      title: title.trim(),
      kind,
      examName: examName.trim(),
      subject: req.body.subject?.trim() || course.subject || course.title,
      classLevel: req.body.classLevel?.trim() || course.classLevel,
      durationMinutes: duration,
      questions,
      published
    });

    res.status(201).json(quiz);
  })
);

// Submit quiz and calculate result
router.post(
  "/:id/submit",
  protect,
  allowRoles("student"),
  asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz || !quiz.published) {
      return res.status(404).json({
        message: "Quiz not found."
      });
    }

    if (
      !Array.isArray(req.body.answers) ||
      req.body.answers.length > quiz.questions.length
    ) {
      return res.status(400).json({
        message: "Submitted answers are invalid."
      });
    }

    const answers = quiz.questions.map((question, index) => {
      const answer = req.body.answers[index];

      if (answer === undefined || answer === -1) return -1;

      if (
        !Number.isInteger(answer) ||
        answer < 0 ||
        answer >= question.options.length
      ) {
        return null;
      }

      return answer;
    });

    if (answers.includes(null)) {
      return res.status(400).json({
        message: "One or more selected answers are invalid."
      });
    }

    const score = quiz.questions.reduce((total, question, index) => {
      return total + (
        answers[index] === question.correctAnswer ? 1 : 0
      );
    }, 0);

    const percentage = quiz.questions.length
      ? Math.round((score / quiz.questions.length) * 100)
      : 0;
    const feedback = feedbackFor(percentage);

    const attempt = await QuizAttempt.create({
      user: req.user._id,
      quiz: quiz._id,
      answers,
      score,
      total: quiz.questions.length,
      feedback
    });

    res.json({
      attemptId: attempt._id,
      score,
      total: quiz.questions.length,
      percentage,
      feedback,

      explanations: quiz.questions.map((question, index) => ({
        question: question.question,
        correctAnswer: question.options[question.correctAnswer],
        explanation: question.explanation,
        isCorrect: answers[index] === question.correctAnswer
      }))
    });
  })
);

export default router;
