
import mongoose from "mongoose";
import Enquiry from "../models/Enquiry.js";

const ALLOWED_STATUSES = [
  "Pending",
  "Contacted",
  "Inspection Scheduled",
  "Quotation Sent",
  "Converted",
  "Cancelled",
];


export const createEnquiry = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      pincode,
      language,
      termsAccepted,
      service,
      property,
      date,
      requirement,
    } = req.body;

    // Identify which form submitted the enquiry
    const isHomepageEnquiry =
      pincode !== undefined ||
      language !== undefined ||
      termsAccepted !== undefined;

    // Common validation
    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name and phone number are required.",
      });
    }

    // Homepage form validation
    if (isHomepageEnquiry) {
      if (!/^\d{6}$/.test(String(pincode || "").trim())) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid 6-digit pincode.",
        });
      }

      if (!language || !String(language).trim()) {
        return res.status(400).json({
          success: false,
          message: "Please select your language.",
        });
      }

      if (termsAccepted !== true) {
        return res.status(400).json({
          success: false,
          message: "Please accept the Terms and Conditions.",
        });
      }
    }

    // Contact Us form validation
    if (!isHomepageEnquiry) {
      if (!service) {
        return res.status(400).json({
          success: false,
          message: "Please select your requirement.",
        });
      }
    }

    const enquiry = await Enquiry.create({
      name,
      phone,
      email: email || "",
      pincode: pincode || "",
      language: language || "",
      termsAccepted: termsAccepted === true,
      service: service || undefined,
      property: property || "",
      date: date || undefined,
      requirement: requirement || "",
    });

    return res.status(201).json({
      success: true,
      message: "Your enquiry has been submitted successfully.",
      enquiry,
    });

  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create enquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your enquiry right now.",
    });
  }
};


// ADMIN: Get all enquiries
export const getAllEnquiries = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      service = "",
      sort = "newest",
      page = "1",
      limit = "10",
    } = req.query;

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);

    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const filter = {};

    if (status && status !== "All Status") {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid enquiry status.",
        });
      }

      filter.status = status;
    }

    if (service && service !== "All Services") {
      filter.service = service;
    }

    const searchText = String(search).trim();

    if (searchText) {
      const escapedSearch = searchText.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { name: regex },
        { phone: regex },
        { pincode: regex },
        { email: regex },
        { language: regex },
        { service: regex },
        { requirement: regex },
      ];
    }

    const sortOption =
      sort === "oldest"
        ? { createdAt: 1 }
        : { createdAt: -1 };

    const [enquiries, total, statusCounts, totalEnquiries] =
      await Promise.all([
        Enquiry.find(filter)
          .sort(sortOption)
          .skip((pageNumber - 1) * pageSize)
          .limit(pageSize)
          .lean(),

        Enquiry.countDocuments(filter),

        Enquiry.aggregate([
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
            },
          },
        ]),

        Enquiry.countDocuments(),
      ]);

    const counts = Object.fromEntries(
      statusCounts.map((item) => [item._id, item.count])
    );

    return res.status(200).json({
      success: true,
      enquiries,

      pagination: {
        page: pageNumber,
        limit: pageSize,
        total,
        pages: Math.ceil(total / pageSize),
      },

      stats: {
        total: totalEnquiries,
        pending: counts.Pending || 0,
        contacted: counts.Contacted || 0,
        converted: counts.Converted || 0,
      },
    });
  } catch (error) {
    console.error("Get enquiries error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch enquiries.",
    });
  }
};

// ADMIN: Get one enquiry
export const getEnquiryById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      enquiry,
    });
  } catch (error) {
    console.error("Get enquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch enquiry.",
    });
  }
};

// ADMIN: Update enquiry status
export const updateEnquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry status.",
      });
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry status updated successfully.",
      enquiry,
    });
  } catch (error) {
    console.error("Update enquiry status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update enquiry status.",
    });
  }
};

// ADMIN: Delete enquiry
export const deleteEnquiry = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry deleted successfully.",
    });
  } catch (error) {
    console.error("Delete enquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete enquiry.",
    });
  }
};
