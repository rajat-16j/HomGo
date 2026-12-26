
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
<<<<<<< HEAD
import User from "../models/User.js";
=======
>>>>>>> origin/main

// Admin authentication
export const requireAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
<<<<<<< HEAD
      message: "JWT secret is not configured.",
=======
      message: "Authentication is not configured.",
>>>>>>> origin/main
    });
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
<<<<<<< HEAD
      message: "Authorization token is required.",
    });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (String(decoded.role || "").toLowerCase() !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access only.",
=======
      message: "Admin authentication required.",
    });
  }

  const token = authHeader.slice(7).trim();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (
      String(decoded.role || "").toLowerCase() !== "admin" ||
      !decoded.email
    ) {
      return res.status(403).json({
        success: false,
        message: "Admin access required.",
>>>>>>> origin/main
      });
    }

    req.admin = decoded;
<<<<<<< HEAD
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
=======
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired admin token.",
>>>>>>> origin/main
    });
  }
};

// Customer authentication
<<<<<<< HEAD
export const requireCustomer = async (req, res, next) => {
=======
export const requireCustomer = (req, res, next) => {
>>>>>>> origin/main
  const authHeader = req.headers.authorization;

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
<<<<<<< HEAD
      message: "JWT secret is not configured.",
=======
      message: "Authentication is not configured.",
>>>>>>> origin/main
    });
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
<<<<<<< HEAD
      message: "Authorization token is required.",
    });
  }

  try {
    const token = authHeader.split(" ")[1];
=======
      message: "Please log in to view your bookings.",
    });
  }

  const token = authHeader.slice(7).trim();

  try {
>>>>>>> origin/main
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (
      !decoded.userId ||
      !mongoose.Types.ObjectId.isValid(decoded.userId) ||
      String(decoded.role || "").toLowerCase() !== "customer"
    ) {
      return res.status(403).json({
        success: false,
<<<<<<< HEAD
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

    if (user.role !== "customer" || user.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive or access is not permitted.",
=======
        message: "Customer access required.",
>>>>>>> origin/main
      });
    }

    req.customer = decoded;
<<<<<<< HEAD
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token.",
      });
    }

    console.error("Customer authentication error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication failed. Please try again.",
=======
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Your session is invalid or expired. Please log in again.",
>>>>>>> origin/main
    });
  }
};
