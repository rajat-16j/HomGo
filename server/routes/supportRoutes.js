
import express from "express";

import {
  createSupportTicket,
  getMySupportTickets,
  getMySupportTicketById,
  getAllSupportTickets,
  updateSupportTicketStatus,
  replyToSupportTicket,
} from "../controllers/supportController.js";

import {
  requireAdmin,
  requireCustomer,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer routes
router.post("/tickets", requireCustomer, createSupportTicket);
router.get("/tickets/my", requireCustomer, getMySupportTickets);
router.get("/tickets/my/:id", requireCustomer, getMySupportTicketById);

// Admin routes
router.get("/tickets", requireAdmin, getAllSupportTickets);
router.patch(
  "/tickets/:id/status",
  requireAdmin,
  updateSupportTicketStatus
);
router.post(
  "/tickets/:id/replies",
  requireAdmin,
  replyToSupportTicket
);

export default router;
