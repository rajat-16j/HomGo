
import mongoose from "mongoose";
import SupportTicket from "../models/SupportTicket.js";

const validStatuses = [
  "Open",
  "In Progress",
  "Resolved",
  "Closed",
];

const validCategories = [
  "Booking",
  "Payment",
  "Cancellation",
  "Refund",
  "Inspection",
  "Painter",
  "Account",
  "Complaint",
  "Other",
];

const customerFields =
  "name fullName firstName lastName email phone mobile";

// Populate customer details consistently for admin responses.
async function populateCustomer(ticket) {
  if (!ticket) return null;

  await ticket.populate({
    path: "customer",
    select: customerFields,
  });

  return ticket;
}

// Normalize common customer field names for the frontend.
function formatCustomer(customer) {
  if (!customer) {
    return {
      name: "Customer record unavailable",
      email: "",
      phone: "",
    };
  }

  const name =
    customer.name ||
    customer.fullName ||
    [customer.firstName, customer.lastName]
      .filter(Boolean)
      .join(" ");

  return {
    _id: customer._id,
    name: name || "Customer",
    email: customer.email || "",
    phone: customer.phone || customer.mobile || "",
  };
}

function formatAdminTicket(ticket) {
  if (!ticket) return null;

  const plainTicket =
    typeof ticket.toObject === "function"
      ? ticket.toObject()
      : ticket;

  return {
    ...plainTicket,
    customer: formatCustomer(plainTicket.customer),
  };
}

// CUSTOMER: Create a ticket
export const createSupportTicket = async (req, res) => {
  try {
    const { category, subject, description, bookingId } = req.body;

    if (
      !validCategories.includes(category) ||
      typeof subject !== "string" ||
      typeof description !== "string" ||
      subject.trim().length < 3 ||
      subject.trim().length > 150 ||
      description.trim().length < 10 ||
      description.trim().length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide a valid category, subject, and problem description.",
      });
    }

    let validBookingId = null;

    if (bookingId) {
      if (!mongoose.Types.ObjectId.isValid(bookingId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking reference.",
        });
      }

      const Booking = mongoose.model("Booking");

      const booking = await Booking.findOne({
        _id: bookingId,
        user: req.customer.userId,
      }).select("_id");

      if (!booking) {
        return res.status(400).json({
          success: false,
          message: "Booking not found for your account.",
        });
      }

      validBookingId = booking._id;
    }

    const ticket = new SupportTicket({
      customer: req.customer.userId,
      category,
      subject: subject.trim(),
      description: description.trim(),
      bookingId: validBookingId,
    });

    await ticket.save();

    return res.status(201).json({
      success: true,
      message: "Your support ticket has been submitted.",
      ticket,
    });
  } catch (error) {
    console.error("Create support ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your ticket right now.",
    });
  }
};

// CUSTOMER: View only their own tickets
export const getMySupportTickets = async (req, res) => {
  try {
    const tickets = await SupportTicket.find({
      customer: req.customer.userId,
    }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      tickets,
    });
  } catch (error) {
    console.error("Get customer tickets error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load your support tickets.",
    });
  }
};

// CUSTOMER: View one of their own tickets
export const getMySupportTicketById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID.",
      });
    }

    const ticket = await SupportTicket.findOne({
      _id: req.params.id,
      customer: req.customer.userId,
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found.",
      });
    }

    return res.json({
      success: true,
      ticket,
    });
  } catch (error) {
    console.error("Get customer ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load this support ticket.",
    });
  }
};

// ADMIN: View all tickets with customer details
export const getAllSupportTickets = async (req, res) => {
  try {
    const tickets = await SupportTicket.find()
      .populate({
        path: "customer",
        select: customerFields,
      })
      .sort({ createdAt: -1 })
      .lean();

    const formattedTickets = tickets.map((ticket) => ({
      ...ticket,
      customer: formatCustomer(ticket.customer),
    }));

    return res.json({
      success: true,
      tickets: formattedTickets,
    });
  } catch (error) {
    console.error("Get all support tickets error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load support tickets.",
    });
  }
};

// ADMIN: Update ticket status
export const updateSupportTicketStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket status.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID.",
      });
    }

    const ticket = await SupportTicket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found.",
      });
    }

    ticket.status = status;
    await ticket.save();

    await populateCustomer(ticket);

    return res.json({
      success: true,
      message: "Ticket status updated.",
      ticket: formatAdminTicket(ticket),
    });
  } catch (error) {
    console.error("Update support ticket status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update ticket status.",
    });
  }
};

// ADMIN: Reply to a ticket
export const replyToSupportTicket = async (req, res) => {
  try {
    const message =
      typeof req.body.message === "string"
        ? req.body.message.trim()
        : "";

    if (!message || message.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Reply must contain 1–5000 characters.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID.",
      });
    }

    const ticket = await SupportTicket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found.",
      });
    }

    ticket.replies.push({
      message,
      sender: "admin",
    });

    if (ticket.status === "Open") {
      ticket.status = "In Progress";
    }

    await ticket.save();

    await populateCustomer(ticket);

    return res.json({
      success: true,
      message: "Reply added successfully.",
      ticket: formatAdminTicket(ticket),
    });
  } catch (error) {
    console.error("Reply to support ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send reply.",
    });
  }
};
