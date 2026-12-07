
import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { askTutor } from "../services/ai.service.js";

const router = Router();

router.post(
  "/tutor",
  protect,
  asyncHandler(async (req, res) => {
    const { question, language, level } = req.body;

    if (!question?.trim()) {
      return res.status(400).json({ message: "Please enter a question." });
    }

    if (question.length > 5000) {
      return res.status(400).json({
        message: "Question is too long (maximum 5000 characters).",
      });
    }

    try {
      const result = await askTutor({ question, language, level });

      res.json({
        ...result,
        disclaimer:
          "AI answers may contain mistakes. Verify important information with your teacher or approved learning material.",
      });
    } catch (error) {
      console.error(
        "AI Tutor provider failures:",
        error.details || error.message
      );

      res.status(503).json({
        message: error.message,
        providerErrors: error.details,
      });
    }
  })
);

export default router;
