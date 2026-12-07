import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Please log in to continue." });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select("-password");
    if (!user || !user.isActive) return res.status(401).json({ message: "Account is unavailable." });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired session. Please log in again." });
  }
}
export const allowRoles = (...roles) => (req, res, next) => {
  console.log("USER ROLE:", req.user?.role);
console.log("ALLOWED ROLES:", roles);
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: "You do not have permission for this action." });
  next();
};
