
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const allowedClassLevels = [
  ...Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`),
  "Intermediate MPC",
  "Intermediate BiPC",
  "Intermediate MEC",
  "Intermediate CEC",
  "Intermediate HEC",
  "Degree",
  "PG",
  "Research / PhD",
  "APPSC Group 1",
  "APPSC Group 2",
  "Police SI",
  "Police Constable",
  "Excise SI",
  "UPSC",
  "SSC",
  "Banking",
  "Railways",
  "Programming",
  "Web Development",
  "Artificial Intelligence",
  "English Communication",
  "Other"
];

const tokenFor = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

const safeUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  preferredLanguage: u.preferredLanguage,
  classLevel: u.classLevel
});

// Public registration: student accounts only
export const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    preferredLanguage,
    classLevel
  } = req.body;

  if (!name || !email || !password || !classLevel) {
    return res.status(400).json({
      message: "Name, email, password and class are required."
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password must contain at least 8 characters."
    });
  }

  if (!allowedClassLevels.includes(classLevel)) {
    return res.status(400).json({
      message: "Please select a valid class or learning level."
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (await User.findOne({ email: normalizedEmail })) {
    return res.status(409).json({
      message: "An account with this email already exists."
    });
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 12),
    preferredLanguage: preferredLanguage === "te" ? "te" : "en",
    classLevel,
    role: "student"
  });

  res.status(201).json({
    token: tokenFor(user),
    user: safeUser(user)
  });
});

// Login: selected role must match actual database role
export const login = asyncHandler(async (req, res) => {
  const { email, password, accountType } = req.body;

  if (!["student", "admin"].includes(accountType)) {
    return res.status(400).json({
      message: "Please select a valid account type."
    });
  }

  const user = await User.findOne({
    email: (email || "").trim().toLowerCase()
  }).select("+password");

  if (
    !user ||
    !user.isActive ||
    !(await bcrypt.compare(password || "", user.password))
  ) {
    return res.status(401).json({
      message: "Email or password is incorrect."
    });
  }

  if (user.role !== accountType) {
    return res.status(403).json({
      message:
        accountType === "admin"
          ? "This account is not authorised for Admin Login."
          : "Please use Admin Login for this account."
    });
  }

  res.json({
    token: tokenFor(user),
    user: safeUser(user)
  });
});

export const me = asyncHandler(async (req, res) => {
  res.json({
    user: safeUser(req.user)
  });
});
