
import express from "express";
import {
  getAllPayments,
  createManualPayment,
  updateManualPaymentStatus,
} from "../controllers/paymentController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all payment records
router.get("/admin", requireAdmin, getAllPayments);

// Create a manual payment record
router.post("/admin/manual", requireAdmin, createManualPayment);

// Update a payment's status
router.patch("/admin/:id/status", requireAdmin, updateManualPaymentStatus);

export default router;
