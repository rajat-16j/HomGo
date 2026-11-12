
import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required."],
      trim: true,
      match: [/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."],
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      maxlength: 254,
      validate: {
        validator: (value) =>
          !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: "Enter a valid email address.",
      },
    },

    service: {
      type: String,
      required: [true, "Please select your requirement."],
      enum: [
        "Interior Painting",
        "Exterior Painting",
        "Texture Painting",
        "Waterproofing",
        "Wall Putty & POP",
        "Wood & Metal Coating",
        "False Ceiling Painting",
      ],
    },

    requirement: {
      type: String,
      trim: true,
      default: "",
      maxlength: 3000,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Contacted",
        "Inspection Scheduled",
        "Quotation Sent",
        "Converted",
        "Cancelled",
      ],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Enquiry", enquirySchema);
