import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ message: "Not authorized" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("role isBanned");

    if (!user) {
      return res.status(401).json({ message: "Not authorized" });
    }
    if (user.isBanned) {
      return res.status(403).json({ message: "Account is banned" });
    }

    req.user = { ...decoded, role: user.role };
    next();
  } catch {
    return res.status(401).json({ message: "Token invalid" });
  }
};

export const auth = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized - No token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("role isBanned");

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (user.isBanned) {
      return res.status(403).json({ message: "Account is banned" });
    }

    req.user = { ...decoded, role: user.role };
    next();
  } catch (err) {
    console.error("Token verification error:", err.message);
    return res.status(401).json({ message: "Invalid token" });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "ADMIN" && req.user?.role !== "SUPER_ADMIN") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

export const requireSuperAdmin = (req, res, next) => {
  if (req.user?.role !== "SUPER_ADMIN") {
    return res.status(403).json({ message: "Super admin access required" });
  }
  next();
};
