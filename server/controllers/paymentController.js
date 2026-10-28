
import mongoose from "mongoose";
import Payment from "../models/Payment.js";
import User from "../models/User.js";

// GET ALL PAYMENT RECORDS
export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payment records",
    });
  }
};

// CREATE MANUAL PAYMENT RECORD
export const createManualPayment = async (req, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerId,
      bookingId,
      amount,
      method,
      status,
      notes,
    } = req.body;

    if (!customerName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required",
      });
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid payment amount",
      });
    }

    if (!["UPI", "Cash", "Bank Transfer"].includes(method)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    if (!["Pending", "Paid"].includes(status || "Pending")) {
      return res.status(400).json({
        success: false,
        message: "Status must be Pending or Paid when creating a record",
      });
    }

    let validCustomerId;

    if (customerId) {
      if (!mongoose.isValidObjectId(customerId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid customer ID",
        });
      }

      const customer = await User.findById(customerId);

      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }

      validCustomerId = customer._id;
    }

    const payment = await Payment.create({
      customerName: customerName.trim(),
      customerEmail: customerEmail?.trim() || "",
      ...(validCustomerId ? { customerId: validCustomerId } : {}),
      bookingId: bookingId?.trim() || "",
      // Store amounts in paise.
      amount: Math.round(numericAmount * 100),
      currency: "INR",
      method,
      status: status || "Pending",
      notes: notes?.trim() || "",
      ...(status === "Paid" ? { paidAt: new Date() } : {}),
    });

    return res.status(201).json({
      success: true,
      message: "Payment record created successfully",
      payment,
    });
  } catch (error) {
    console.error("Create payment error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create payment record",
    });
  }
};

// UPDATE PAYMENT STATUS
export const updateManualPaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID",
      });
    }

    if (!["Pending", "Paid", "Failed", "Refunded"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const payment = await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found",
      });
    }

    payment.status = status;
    payment.paidAt = status === "Paid" ? payment.paidAt || new Date() : null;

    await payment.save();

    return res.status(200).json({
      success: true,
      message: "Payment status updated successfully",
      payment,
    });
  } catch (error) {
    console.error("Update payment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update payment status",
    });
  }
};
