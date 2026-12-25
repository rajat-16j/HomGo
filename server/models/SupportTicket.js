
import mongoose from "mongoose";

const supportReplySchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    sender: {
      type: String,
      enum: ["customer", "admin"],
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const supportTicketSchema = new mongoose.Schema(
  {
    ticketNumber: {
      type: String,
      unique: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: [
        "Booking",
        "Payment",
        "Cancellation",
        "Refund",
        "Inspection",
        "Painter",
        "Account",
        "Complaint",
        "Other",
      ],
      required: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 150,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      default: null,
    },
    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved", "Closed"],
      default: "Open",
      index: true,
    },
    replies: {
      type: [supportReplySchema],
      default: [],
    },
  },
  { timestamps: true }
);

supportTicketSchema.pre("validate", function () {
  if (!this.ticketNumber && this._id) {
    this.ticketNumber = `HG-${this._id
      .toString()
      .slice(-8)
      .toUpperCase()}`;
  }
});

export default mongoose.model("SupportTicket", supportTicketSchema);
