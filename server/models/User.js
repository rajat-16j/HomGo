
import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      enum: ["Home", "Work", "Other"],
      default: "Home",
    },
    recipientName: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    houseNumber: { type: String, trim: true, required: true },
    street: { type: String, trim: true, required: true },
    landmark: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, required: true },
    state: { type: String, trim: true, required: true },
    pinCode: {
      type: String,
      trim: true,
      required: true,
      match: /^\d{6}$/,
    },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      match: /^[6-9]\d{9}$/,
    },

    alternatePhone: {
      type: String,
      default: "",
      trim: true,
      validate: {
        validator: (value) => !value || /^[6-9]\d{9}$/.test(value),
        message: "Enter a valid 10-digit alternate phone number.",
      },
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    dateOfBirth: {
      type: Date,
      default: null,
    },

    // Stored as a validated image data URL for this implementation.
    profilePhoto: {
      type: String,
      default: "",
      maxlength: 3_000_000,
    },

    addresses: {
      type: [addressSchema],
      default: [],
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },

    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
