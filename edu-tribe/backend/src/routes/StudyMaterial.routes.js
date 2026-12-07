
import express from "express";

import { protect, allowRoles } from "../middleware/auth.middleware.js";
import { uploadStudyMaterial } from "../middleware/upload.middleware.js";

import {
  createStudyMaterial,
  createStudyMaterialLink,
  getStudyMaterials,
  getAllStudyMaterialsAdmin,
  updateStudyMaterial,
  deleteStudyMaterial,
  downloadStudyMaterial
} from "../controllers/StudyMaterial.Controller.js";

const router = express.Router();

// STUDENT: Get published materials assigned to their class
router.get("/", protect, getStudyMaterials);

// ADMIN: Get all materials, including unpublished ones
router.get(
  "/admin",
  protect,
  allowRoles("admin"),
  getAllStudyMaterialsAdmin
);

// ADMIN: Upload a PDF
router.post(
  "/",
  protect,
  allowRoles("admin"),
  uploadStudyMaterial.single("file"),
  createStudyMaterial
);

// ADMIN: Add an external resource link
router.post(
  "/links",
  protect,
  allowRoles("admin"),
  createStudyMaterialLink
);

// ADMIN: Edit material details / publish status
router.patch(
  "/:id",
  protect,
  allowRoles("admin"),
  updateStudyMaterial
);

// ADMIN: Delete a material
router.delete(
  "/:id",
  protect,
  allowRoles("admin"),
  deleteStudyMaterial
);

// LOGGED-IN USER: Download PDF
router.get(
  "/:id/download",
  protect,
  downloadStudyMaterial
);

export default router;
