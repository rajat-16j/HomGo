
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

import Booking from "../models/Booking.js";
import Service from "../models/Service.js";
import Painter from "../models/Painter.js";
import createNotification from "../utils/createNotification.js";

// ==========================================
// GET ALL BOOKINGS
// ==========================================

export const getBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("serviceId")
            .populate("painterId")
            .populate("userId", "fullName phone email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });
    } catch (error) {
        console.error("Get bookings error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch bookings",
            error: error.message
        });
    }
};

// ==========================================
// GET LOGGED-IN CUSTOMER'S BOOKINGS
// ==========================================

export const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            userId: req.customer.userId
        })
            .populate("serviceId")
            .populate("painterId")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });
    } catch (error) {
        console.error("Get customer bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your bookings."
        });
    }
};

// ==========================================
// GET BOOKING BY ID
// ==========================================

export const getBookingById = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate("serviceId")
            .populate("painterId")
            .populate("userId", "fullName phone email");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        res.status(200).json({
            success: true,
            booking
        });
    } catch (error) {
        console.error("Get booking error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch booking",
            error: error.message
        });
    }
};

// ==========================================
// CREATE BOOKING
// ==========================================

export const createBooking = async (req, res) => {
    try {
        const { serviceId, service } = req.body;

        // GET CUSTOMER ID FROM JWT
        let userId = null;
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith("Bearer ")) {
            const token = authHeader.split(" ")[1];

            try {
                const decoded = jwt.verify(
                    token,
                    process.env.JWT_SECRET
                );

                if (
                    decoded &&
                    decoded.userId &&
                    mongoose.Types.ObjectId.isValid(decoded.userId)
                ) {
                    userId = decoded.userId;
                }
            } catch (tokenError) {
                console.log(
                    "Booking JWT verification skipped:",
                    tokenError.message
                );
            }
        }

        // CHECK SERVICE ID
        if (!serviceId) {
            return res.status(400).json({
                success: false,
                message: "Service ID is required"
            });
        }

        // VALIDATE SERVICE ID
        if (!mongoose.Types.ObjectId.isValid(serviceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid service ID"
            });
        }

        // CHECK SERVICE EXISTS
        const existingService = await Service.findById(serviceId);

        if (!existingService) {
            return res.status(404).json({
                success: false,
                message: "Selected service not found"
            });
        }

        // GENERATE BOOKING ID
        const bookingId =
            "HMG" +
            new Date().getFullYear() +
            Math.floor(10000 + Math.random() * 90000);

        // CREATE BOOKING
        const booking = await Booking.create({
            ...req.body,
            bookingId,
            userId,
            service: service || existingService.name,
            serviceId,
            painterId: null
        });

        // POPULATE SERVICE + PAINTER + CUSTOMER
        const populatedBooking = await Booking.findById(booking._id)
            .populate("serviceId")
            .populate("painterId")
            .populate("userId", "fullName phone email");

        // NOTIFY CUSTOMER
        await createNotification({
            userId: booking.userId,
            type: "booking_created",
            category: "Bookings",
            title: "Booking received",
            message: `Your booking ${booking.bookingId} for ${booking.service} has been received successfully.`,
            bookingId: booking._id,
            link: "/customer/bookings",
            metadata: {
                bookingReference: booking.bookingId,
                service: booking.service
            }
        });

        return res.status(201).json({
            success: true,
            message: "Booking created successfully",
            booking: populatedBooking
        });
    } catch (error) {
        console.error("Create booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create booking",
            error: error.message
        });
    }
};

// ==========================================
// UPDATE BOOKING
// ==========================================

export const updateBooking = async (req, res) => {
    try {
        const previousBooking = await Booking.findById(req.params.id);

        if (!previousBooking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        )
            .populate("serviceId")
            .populate("painterId")
            .populate("userId", "fullName phone email");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // NOTIFY CUSTOMER IF INSPECTION DATE OR TIME CHANGED
        const dateChanged =
            req.body.date !== undefined &&
            String(previousBooking.date ?? "") !==
                String(booking.date ?? "");

        const timeChanged =
            req.body.time !== undefined &&
            String(previousBooking.time ?? "") !==
                String(booking.time ?? "");

        if (booking.userId && (dateChanged || timeChanged)) {
            await createNotification({
                userId: booking.userId._id || booking.userId,
                type: "inspection_scheduled",
                category: "Inspections",
                title: "Inspection schedule updated",
                message: `The inspection schedule for booking ${booking.bookingId} has been updated to ${booking.date || "an unspecified date"} at ${booking.time || "an unspecified time"}.`,
                bookingId: booking._id,
                link: "/customer/inspections",
                metadata: {
                    bookingReference: booking.bookingId,
                    date: booking.date,
                    time: booking.time
                }
            });
        }

        return res.status(200).json({
            success: true,
            message: "Booking updated successfully",
            booking
        });
    } catch (error) {
        console.error("Update booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update booking",
            error: error.message
        });
    }
};

// ==========================================
// UPDATE BOOKING STATUS
// ==========================================

export const updateBookingStatus = async (req, res) => {
    try {
        const { bookingStatus } = req.body;

        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Assigned",
            "Completed",
            "Cancelled"
        ];

        // CHECK STATUS IS PROVIDED
        if (!bookingStatus) {
            return res.status(400).json({
                success: false,
                message: "Booking status is required"
            });
        }

        // VALIDATE STATUS
        if (!allowedStatuses.includes(bookingStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking status"
            });
        }

        // FIND EXISTING BOOKING
        const existingBooking = await Booking.findById(req.params.id);

        if (!existingBooking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // PREVENT ASSIGNED STATUS WITHOUT A PAINTER
        if (
            bookingStatus === "Assigned" &&
            !existingBooking.painterId
        ) {
            return res.status(400).json({
                success: false,
                message: "Please assign a painter before marking this booking as Assigned"
            });
        }

        const previousStatus = existingBooking.bookingStatus;

        // UPDATE BOOKING STATUS
        existingBooking.bookingStatus = bookingStatus;
        await existingBooking.save();

        // SEND NOTIFICATION ONLY WHEN STATUS CHANGES
        if (
            previousStatus !== bookingStatus &&
            existingBooking.userId
        ) {
            const notificationDetails = {
                Confirmed: {
                    type: "booking_confirmed",
                    category: "Bookings",
                    title: "Booking confirmed",
                    message: `Your booking ${existingBooking.bookingId} has been confirmed.`
                },
                Cancelled: {
                    type: "booking_cancelled",
                    category: "Bookings",
                    title: "Booking cancelled",
                    message: `Your booking ${existingBooking.bookingId} has been cancelled.`
                },
                Completed: {
                    type: "service_completed",
                    category: "Bookings",
                    title: "Service completed",
                    message: `Your booking ${existingBooking.bookingId} has been marked as completed.`
                },
                Assigned: {
                    type: "booking_updated",
                    category: "Bookings",
                    title: "Booking updated",
                    message: `Your booking ${existingBooking.bookingId} has been updated to Assigned.`
                }
            };

            const details = notificationDetails[bookingStatus];

            if (details) {
                await createNotification({
                    userId: existingBooking.userId,
                    ...details,
                    bookingId: existingBooking._id,
                    link: "/customer/bookings",
                    metadata: {
                        bookingReference: existingBooking.bookingId,
                        previousStatus,
                        bookingStatus
                    }
                });
            }
        }

        // POPULATE RELATED DATA
        const booking = await Booking.findById(existingBooking._id)
            .populate("serviceId")
            .populate("painterId")
            .populate("userId", "fullName phone email");

        return res.status(200).json({
            success: true,
            message: "Booking status updated successfully",
            booking
        });
    } catch (error) {
        console.error("Update booking status error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update booking status"
        });
    }
};

// ==========================================
// ASSIGN / CHANGE PAINTER
// ==========================================

export const assignPainter = async (req, res) => {
    try {
        const { painterId } = req.body;

        // REMOVE PAINTER ASSIGNMENT
        if (painterId === null || painterId === "") {
            const booking = await Booking.findById(req.params.id);

            if (!booking) {
                return res.status(404).json({
                    success: false,
                    message: "Booking not found"
                });
            }

            const removedPainterId = booking.painterId;

            booking.painterId = null;

            if (booking.bookingStatus === "Assigned") {
                booking.bookingStatus = "Confirmed";
            }

            await booking.save();

            const updatedBooking = await Booking.findById(booking._id)
                .populate("serviceId")
                .populate("painterId")
                .populate("userId", "fullName phone email");

            // NOTIFY CUSTOMER ABOUT PAINTER REMOVAL
            if (updatedBooking.userId && removedPainterId) {
                await createNotification({
                    userId: updatedBooking.userId._id ||
                        updatedBooking.userId,
                    type: "painter_changed",
                    category: "Painters",
                    title: "Painter assignment updated",
                    message: `The painter assigned to booking ${updatedBooking.bookingId} has been removed. A new assignment may follow.`,
                    bookingId: updatedBooking._id,
                    link: "/customer/painters",
                    metadata: {
                        bookingReference: updatedBooking.bookingId
                    }
                });
            }

            return res.status(200).json({
                success: true,
                message: "Painter removed successfully",
                booking: updatedBooking
            });
        }

        // CHECK PAINTER ID
        if (!painterId) {
            return res.status(400).json({
                success: false,
                message: "Painter ID is required"
            });
        }

        // VALIDATE PAINTER ID
        if (!mongoose.Types.ObjectId.isValid(painterId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid painter ID"
            });
        }

        // FIND BOOKING
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        const previousPainterId = booking.painterId
            ? booking.painterId.toString()
            : null;

        // CHECK IF SAME PAINTER
        if (
            booking.painterId &&
            booking.painterId.toString() === painterId
        ) {
            const populatedBooking = await Booking.findById(booking._id)
                .populate("serviceId")
                .populate("painterId")
                .populate("userId", "fullName phone email");

            return res.status(200).json({
                success: true,
                message: "This painter is already assigned to this booking",
                booking: populatedBooking
            });
        }

        // FIND NEW PAINTER
        const newPainter = await Painter.findById(painterId);

        if (!newPainter) {
            return res.status(404).json({
                success: false,
                message: "Painter not found"
            });
        }

        // CHECK PAINTER STATUS
        if (newPainter.status !== "Active") {
            return res.status(400).json({
                success: false,
                message: "Painter is inactive"
            });
        }

        // CALCULATE ACTIVE JOBS
        const activeJobs = await Booking.countDocuments({
            painterId: newPainter._id,
            bookingStatus: {
                $nin: ["Completed", "Cancelled"]
            }
        });

        // CHECK 5-JOB CAPACITY
        if (activeJobs >= 5) {
            return res.status(400).json({
                success: false,
                message: "Painter already has 5 active jobs"
            });
        }

        // ASSIGN PAINTER
        const updatedBooking = await Booking.findByIdAndUpdate(
            req.params.id,
            {
                $set: {
                    painterId: newPainter._id,
                    bookingStatus: "Assigned"
                }
            },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("serviceId")
            .populate("painterId")
            .populate("userId", "fullName phone email");

        if (!updatedBooking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // NOTIFY CUSTOMER ABOUT PAINTER ASSIGNMENT
        if (updatedBooking.userId) {
            const painterChanged = Boolean(previousPainterId);

            await createNotification({
                userId: updatedBooking.userId._id ||
                    updatedBooking.userId,
                type: painterChanged
                    ? "painter_changed"
                    : "painter_assigned",
                category: "Painters",
                title: painterChanged
                    ? "Painter assignment updated"
                    : "Painter assigned",
                message: `${newPainter.name} has been assigned to your booking ${updatedBooking.bookingId}.`,
                bookingId: updatedBooking._id,
                link: "/customer/painters",
                metadata: {
                    bookingReference: updatedBooking.bookingId,
                    painterId: newPainter._id,
                    painterName: newPainter.name
                }
            });
        }

        return res.status(200).json({
            success: true,
            message: "Painter assigned successfully",
            booking: updatedBooking
        });
    } catch (error) {
        console.error("Assign painter error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to assign painter",
            error: error.message
        });
    }
};

 // ==========================================
 // DELETE BOOKING
 // ==========================================

export const deleteBooking = async (req, res) => {
    try {
        const booking = await Booking.findByIdAndDelete(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Booking deleted successfully"
        });
    } catch (error) {
        console.error("Delete booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete booking"
        });
    }
};
