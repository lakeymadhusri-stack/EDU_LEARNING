import { Router } from "express";
import mongoose from "mongoose";
import ApiHealthLog from "../models/ApiHealthLog.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.get("/health", (_req, res) => res.json({ status: mongoose.connection.readyState === 1 ? "ok" : "degraded", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected", timestamp: new Date().toISOString() }));
router.get("/providers", asyncHandler(async (_req, res) => {
  const configured = [
    { name: "Gemini", configured: Boolean(process.env.GEMINI_API_KEY) },
    { name: "Groq", configured: Boolean(process.env.GROQ_API_KEY) },
    { name: "OpenRouter", configured: Boolean(process.env.OPENROUTER_API_KEY) }
  ];
  const recent = await ApiHealthLog.find().sort({ createdAt: -1 }).limit(15).select("provider status latencyMs createdAt");
  res.json({ providers: configured, recent });
}));
export default router;
