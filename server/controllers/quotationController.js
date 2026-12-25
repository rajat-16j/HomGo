
import mongoose from "mongoose";

import Quotation from "../models/Quotation.js";
import Booking from "../models/Booking.js";

const ALLOWED_STATUSES = [
  "Draft",
  "Sent",
  "Accepted",
  "Rejected",
];

// ==========================================
// NORMALIZE QUOTATION ITEMS
// ==========================================

const normalizeItems = (items = []) => {
  return items.map((item) => ({
    description: String(item.description || "").trim(),

    putty: String(item.putty || "").trim(),

    primer: String(item.primer || "").trim(),

    topCoat: String(item.topCoat || "").trim(),

    quantity: Number(item.quantity),

    unit: String(item.unit || "sq.ft").trim(),

    rate: Number(item.rate),

    amount:
      Number(item.quantity) *
      Number(item.rate),
  }));
};

// ==========================================
// VALIDATE QUOTATION ITEMS
// ==========================================

const validateItems = (items) => {
  return items.some(
    (item) =>
      !item.description ||
      !Number.isFinite(item.quantity) ||
      item.quantity <= 0 ||
      !Number.isFinite(item.rate) ||
      item.rate < 0
  );
};

// ==========================================
// CALCULATE QUOTATION TOTALS
// ==========================================

const calculateTotals = (
  items,
  discount = 0,
  taxRate = 0
) => {
  const subtotal = items.reduce(
    (sum, item) =>
      sum + Number(item.quantity) * Number(item.rate),
    0
  );

  const numericDiscount = Number(discount);
  const numericTaxRate = Number(taxRate);

  if (
    !Number.isFinite(numericDiscount) ||
    numericDiscount < 0 ||
    !Number.isFinite(numericTaxRate) ||
    numericTaxRate < 0 ||
    numericTaxRate > 100
  ) {
    throw new Error(
      "Please provide a valid discount and tax rate."
    );
  }

  const safeDiscount = Math.min(
    numericDiscount,
    subtotal
  );

  const taxableAmount = subtotal - safeDiscount;

  const taxAmount =
    (taxableAmount * numericTaxRate) / 100;

  return {
    items,
    subtotal,
    discount: safeDiscount,
    taxRate: numericTaxRate,
    taxAmount,
    totalAmount: taxableAmount + taxAmount,
  };
};

// ==========================================
// GENERATE QUOTATION NUMBER
// ==========================================

const generateQuotationNumber = () => {
  const year = new Date().getFullYear();

  const randomNumber = Math.floor(
    100000 + Math.random() * 900000
  );

  return `HMG-QT-${year}-${randomNumber}`;
};

// ==========================================
// CUSTOMER DETAILS FROM BOOKING
// ==========================================

const getCustomerSnapshot = (booking) => {
  return {
    name: booking.name,
    phone: booking.phone,
    email: booking.email || "",

    address: [
      booking.house,
      booking.area,
      booking.landmark,
      booking.city,
      booking.state,
      booking.pincode,
    ]
      .filter(Boolean)
      .join(", "),
  };
};

// ==========================================
// CREATE QUOTATION
// ==========================================

export const createQuotation = async (req, res) => {
  try {
    const {
      bookingId,
      contractorName = "HomGo Authorized Contractor",
      items,
      discount = 0,
      taxRate = 0,
      paymentSchedule = [],
      termsAndConditions = [],
      remarks = "",
      sitePhotos = [],
      validUntil = null,
      status = "Draft",
    } = req.body;

    if (
      !bookingId ||
      !mongoose.Types.ObjectId.isValid(bookingId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid booking ID is required.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "At least one quotation item is required.",
      });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation status.",
      });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const normalizedItems = normalizeItems(items);

    if (validateItems(normalizedItems)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid quotation items.",
      });
    }

    const totals = calculateTotals(
      normalizedItems,
      discount,
      taxRate
    );

    const quotation = await Quotation.create({
      quotationNumber: generateQuotationNumber(),

      bookingId,

      customer: getCustomerSnapshot(booking),

      contractorName: String(
        contractorName || ""
      ).trim(),

      ...totals,

      paymentSchedule: Array.isArray(paymentSchedule)
        ? paymentSchedule
        : [],

      termsAndConditions: Array.isArray(
        termsAndConditions
      )
        ? termsAndConditions
        : [],

      remarks: String(remarks || ""),

      sitePhotos: Array.isArray(sitePhotos)
        ? sitePhotos
        : [],

      validUntil: validUntil || null,

      status,

      createdBy: req.admin?.email || "Admin",
    });

    return res.status(201).json({
      success: true,
      message: "Quotation created successfully.",
      quotation,
    });
  } catch (error) {
    console.error("Create quotation error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message || "Failed to create quotation.",
    });
  }
};

// ==========================================
// GET ALL QUOTATIONS
// ==========================================

export const getQuotations = async (req, res) => {
  try {
    const quotations = await Quotation.find()
      .populate("bookingId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: quotations.length,
      quotations,
    });
  } catch (error) {
    console.error("Get quotations error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch quotations.",
    });
  }
};

// ==========================================
// GET SINGLE QUOTATION
// ==========================================

export const getQuotationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation ID.",
      });
    }

    const quotation = await Quotation.findById(id)
      .populate("bookingId");

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      quotation,
    });
  } catch (error) {
    console.error("Get quotation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch quotation.",
    });
  }
};

// ==========================================
// UPDATE QUOTATION
// ==========================================

export const updateQuotation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation ID.",
      });
    }

    const quotation = await Quotation.findById(id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found.",
      });
    }

    const allowedFields = [
      "contractorName",
      "items",
      "discount",
      "taxRate",
      "paymentSchedule",
      "termsAndConditions",
      "remarks",
      "sitePhotos",
      "validUntil",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      updates.status &&
      !ALLOWED_STATUSES.includes(updates.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation status.",
      });
    }

    const nextItems = normalizeItems(
      updates.items || quotation.items
    );

    if (
      nextItems.length === 0 ||
      validateItems(nextItems)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid quotation items.",
      });
    }

    const totals = calculateTotals(
      nextItems,
      updates.discount ?? quotation.discount,
      updates.taxRate ?? quotation.taxRate
    );

    if (updates.contractorName !== undefined) {
      updates.contractorName = String(
        updates.contractorName || ""
      ).trim();
    }

    Object.assign(
      quotation,
      updates,
      totals
    );

    await quotation.save();

    return res.status(200).json({
      success: true,
      message: "Quotation updated successfully.",
      quotation,
    });
  } catch (error) {
    console.error("Update quotation error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message || "Failed to update quotation.",
    });
  }
};

// ==========================================
// UPDATE QUOTATION STATUS
// ==========================================

export const updateQuotationStatus = async (
  req,
  res
) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation ID.",
      });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation status.",
      });
    }

    const quotation = await Quotation.findByIdAndUpdate(
      id,
      { status },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Quotation status updated successfully.",
      quotation,
    });
  } catch (error) {
    console.error(
      "Update quotation status error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update quotation status.",
    });
  }
};

// ==========================================
// DELETE QUOTATION
// ==========================================

export const deleteQuotation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation ID.",
      });
    }

    const quotation =
      await Quotation.findByIdAndDelete(id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Quotation deleted successfully.",
    });
  } catch (error) {
    console.error("Delete quotation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete quotation.",
    });
  }
};
