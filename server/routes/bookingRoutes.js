
import express from "express";

import {
    getBookings,
    getBookingById,
    getMyBookings,
    createBooking,
    updateBooking,
    updateBookingStatus,
    assignPainter,
    deleteBooking
} from "../controllers/bookingController.js";

import {
    requireAdmin,
    requireCustomer
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer route — must be before /:id
router.get("/my-bookings", requireCustomer, getMyBookings);

// Admin routes
router.get("/", requireAdmin, getBookings);
router.get("/:id", requireAdmin, getBookingById);
router.put("/:id", requireAdmin, updateBooking);
router.patch("/:id/status", requireAdmin, updateBookingStatus);
router.patch("/:id/painter", requireAdmin, assignPainter);
router.delete("/:id", requireAdmin, deleteBooking);

// Public booking creation — existing behavior preserved
router.post("/", createBooking);

export default router;
