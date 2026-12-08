
import fs from "fs";
import path from "path";

import StudyMaterial from "../models/StudyMaterial.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  isMaterialAllowedForClass,
  isMaterialAllowedForSubject
} from "../utils/studyMaterialFilters.js";

// Validate external URLs
const isValidHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

// ADMIN: Upload PDF study material
export const createStudyMaterial = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    classLevel,
    subject,
    chapter,
    source
  } = req.body;

  if (!title || !category || !req.file) {
    return res.status(400).json({
      message: "Title, category and PDF file are required."
    });
  }

  const material = await StudyMaterial.create({
    title: title.trim(),
    description: description || "",
    category,
    classLevel: classLevel || "",
    subject: subject || "",
    chapter: chapter || "",
    resourceType: "pdf",
    source: source || "",
    fileName: req.file.filename,
    fileUrl: `/uploads/study-materials/${req.file.filename}`,
    fileSize: req.file.size,
    uploadedBy: req.user._id,
    isPublished: true
  });

  res.status(201).json({
    message: "Study material uploaded successfully.",
    material
  });
});

// ADMIN: Add external study material link
export const createStudyMaterialLink = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    classLevel,
    subject,
    chapter,
    resourceUrl,
    source
  } = req.body;

  if (!title || !category || !resourceUrl) {
    return res.status(400).json({
      message: "Title, category and resource URL are required."
    });
  }

  if (!isValidHttpUrl(resourceUrl)) {
    return res.status(400).json({
      message: "Please provide a valid HTTP or HTTPS URL."
    });
  }

  const material = await StudyMaterial.create({
    title: title.trim(),
    description: description || "",
    category,
    classLevel: classLevel || "",
    subject: subject || "",
    chapter: chapter || "",
    resourceType: "link",
    resourceUrl: resourceUrl.trim(),
    source: source || "",
    uploadedBy: req.user._id,
    isPublished: true
  });

  res.status(201).json({
    message: "Study material link added successfully.",
    material
  });
});

// STUDENT: Get published materials for the selected class.
export const getStudyMaterials = asyncHandler(async (req, res) => {
  const requestedClass =
    typeof req.query.classLevel === "string" && req.query.classLevel.trim()
      ? req.query.classLevel.trim()
      : req.user.classLevel || "";

  const allMaterials = await StudyMaterial.find({
    isPublished: true
  })
    .populate("uploadedBy", "name")
    .sort({
      classLevel: 1,
      subject: 1,
      chapter: 1,
      category: 1,
      createdAt: -1
    });

  const materials = allMaterials.filter((material) =>
    isMaterialAllowedForClass(material, requestedClass)
  );

  res.json({
    count: materials.length,
    classLevel: requestedClass,
    materials
  });
});

// ADMIN: Get all materials, including unpublished ones
export const getAllStudyMaterialsAdmin = asyncHandler(async (req, res) => {
  const materials = await StudyMaterial.find()
    .populate("uploadedBy", "name")
    .sort({
      classLevel: 1,
      subject: 1,
      chapter: 1,
      createdAt: -1
    });

  res.json({
    count: materials.length,
    materials
  });
});

// ADMIN: Update material details or publish status
export const updateStudyMaterial = asyncHandler(async (req, res) => {
  const material = await StudyMaterial.findById(req.params.id);

  if (!material) {
    return res.status(404).json({
      message: "Study material not found."
    });
  }

  const allowedFields = [
    "title",
    "description",
    "category",
    "classLevel",
    "subject",
    "chapter",
    "resourceType",
    "resourceUrl",
    "source",
    "isPublished"
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      material[field] = req.body[field];
    }
  }

  if (material.resourceType === "link") {
    if (
      !material.resourceUrl ||
      !isValidHttpUrl(material.resourceUrl)
    ) {
      return res.status(400).json({
        message: "A valid HTTP or HTTPS URL is required for link resources."
      });
    }
  }

  if (!material.title || !material.category) {
    return res.status(400).json({
      message: "Title and category are required."
    });
  }

  await material.save();

  res.json({
    message: "Study material updated successfully.",
    material
  });
});

// ADMIN: Delete material
export const deleteStudyMaterial = asyncHandler(async (req, res) => {
  const material = await StudyMaterial.findById(req.params.id);

  if (!material) {
    return res.status(404).json({
      message: "Study material not found."
    });
  }

  await material.deleteOne();

  res.json({
    message: "Study material deleted successfully."
  });
});

// LOGGED-IN USER: Download PDF material
export const downloadStudyMaterial = asyncHandler(async (req, res) => {
  const material = await StudyMaterial.findById(req.params.id);

  if (!material) {
    return res.status(404).json({
      message: "Study material not found."
    });
  }

  const isAdmin = req.user.role === "admin";

  if (!material.isPublished && !isAdmin) {
    return res.status(404).json({
      message: "Study material not found."
    });
  }

  // Students can download only materials assigned to their class
  if (!isAdmin) {
    const selectedClass =
      typeof req.query.classLevel === "string" && req.query.classLevel.trim()
        ? req.query.classLevel.trim()
        : req.user.classLevel || "";

    if (!isMaterialAllowedForClass(material, selectedClass)) {
      return res.status(403).json({
        message: "This study material is not assigned to the selected class."
      });
    }

    if (
      typeof req.query.subject === "string" &&
      req.query.subject.trim() &&
      !isMaterialAllowedForSubject(material, req.query.subject)
    ) {
      return res.status(403).json({
        message: "This study material is not assigned to the selected subject."
      });
    }
  }

  // External links should be opened directly
  if (material.resourceType === "link") {
    return res.status(400).json({
      message: "This is an external link. Open the resource URL instead.",
      resourceUrl: material.resourceUrl
    });
  }

  if (!material.fileName) {
    return res.status(404).json({
      message: "PDF file information is missing."
    });
  }

  const fileName = path.basename(material.fileName);
  const filePath = path.resolve("uploads/study-materials", fileName);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      message: "PDF file is missing from server storage."
    });
  }

  return res.download(filePath, fileName);
});
