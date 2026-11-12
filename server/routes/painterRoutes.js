
import express from "express";

import {
  getPainters,
  getPainterById,
  createPainter,
  updatePainter,
  deletePainter,
  registerPainter,
  painterLogin,
  updatePainterApproval,
  getMyAssignedBookings,
} from "../controllers/painterController.js";

import { requireAdmin } from "../middleware/authMiddleware.js";
import { requirePainter } from "../middleware/painterAuthMiddleware.js";

const router = express.Router();

// Painter authentication
router.post("/register", registerPainter);
router.post("/login", painterLogin);

// Painter protected routes
router.get("/my-bookings", requirePainter, getMyAssignedBookings);

// Public listing (used by booking forms if needed)
router.get("/", getPainters);

// Admin-only management
router.post("/", requireAdmin, createPainter);
router.patch("/:id/approval", requireAdmin, updatePainterApproval);
router.put("/:id", requireAdmin, updatePainter);
router.delete("/:id", requireAdmin, deletePainter);

// Keep the parameter route after specific routes
router.get("/:id", getPainterById);

export default router;
