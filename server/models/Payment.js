
import mongoose from "mongoose";
import crypto from "crypto";

const paymentSchema = new mongoose.Schema(
  {
    paymentId: {
      type: String,
      unique: true,
      index: true,
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    bookingId: {
      type: String,
      trim: true,
      default: "",
    },

    // Amount is stored in paise. ₹100 = 10000 paise.
    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },

    method: {
      type: String,
      enum: ["UPI", "Cash", "Bank Transfer"],
      required: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
      required: true,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    paidAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Generate a unique reference for each payment record.
paymentSchema.pre("validate", async function () {
  if (!this.paymentId) {
    this.paymentId = `PAY-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
  }
});

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
