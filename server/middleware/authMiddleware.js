
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

// ==========================================
// ADMIN AUTHENTICATION
// ==========================================

export const requireAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: "JWT secret is not configured.",
    });
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authorization token is required.",
    });
  }

  try {
    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (String(decoded.role || "").toLowerCase() !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access only.",
      });
    }

    req.admin = decoded;
    return next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

// ==========================================
// CUSTOMER AUTHENTICATION
// ==========================================

export const requireCustomer = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: "JWT secret is not configured.",
    });
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authorization token is required.",
    });
  }

  try {
    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (
      !decoded.userId ||
      !mongoose.Types.ObjectId.isValid(decoded.userId) ||
      String(decoded.role || "").toLowerCase() !== "customer"
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid customer authorization.",
      });
    }

    // Verify that the customer account still exists
    const user = await User.findById(decoded.userId).select(
      "_id role status"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Customer account no longer exists. Please log in again.",
      });
    }

    if (
      String(user.role || "").toLowerCase() !== "customer" ||
      user.status !== "Active"
    ) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive or access is not permitted.",
      });
    }

    req.customer = decoded;
    return next();

  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token.",
      });
    }

    console.error("Customer authentication error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication failed. Please try again.",
    });
  }
};
