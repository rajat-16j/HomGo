
import mongoose from "mongoose";

const painterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },

    // Login credentials — optional for existing records
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      select: false,
    },

    // Painter's address
    address: {
      type: String,
      trim: true,
      default: "",
    },

    // Preserve existing painter details
    specialization: {
      type: mongoose.Schema.Types.Mixed,
      default: "",
    },

    availability: {
      type: mongoose.Schema.Types.Mixed,
      default: true,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    approvalStatus: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

// Email uniqueness is intentionally not declared twice.
// Add a unique sparse index after checking existing email values
// and indexes in MongoDB.

const Painter = mongoose.model("Painter", painterSchema);

export default Painter;
