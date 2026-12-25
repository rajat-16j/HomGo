
import express from "express";

import {
  createQuotation,
  getQuotations,
  getQuotationById,
  updateQuotation,
  updateQuotationStatus,
  deleteQuotation,
} from "../controllers/quotationController.js";

import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// All quotation routes require admin authentication
router.use(requireAdmin);

// Create quotation
router.post("/", createQuotation);

// Get all quotations
router.get("/", getQuotations);

// Get quotation by ID
router.get("/:id", getQuotationById);

// Update quotation
router.put("/:id", updateQuotation);

// Update quotation status
router.patch("/:id/status", updateQuotationStatus);

// Delete quotation
router.delete("/:id", deleteQuotation);

export default router;
