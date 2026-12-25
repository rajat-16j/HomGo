
import express from "express";

import {
  createEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiryStatus,
  deleteEnquiry,
} from "../controllers/enquiryController.js";

import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public website form
router.post("/", createEnquiry);

// Admin-only endpoints
router.get("/", requireAdmin, getAllEnquiries);
router.get("/:id", requireAdmin, getEnquiryById);
router.patch("/:id/status", requireAdmin, updateEnquiryStatus);
router.delete("/:id", requireAdmin, deleteEnquiry);

export default router;
