
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Temporary OTP storage for development.
// Use Redis or a database-backed OTP store in production.
const otpStore = new Map();

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Separate OTP keys for login and account deletion
const getOTPKey = (purpose, phone, userId = "") => {
  return `${purpose}:${phone}:${userId}`;
};

// Store OTP for 5 minutes
const saveOTP = (key, otp) => {
  otpStore.set(key, {
    otp,
    expiresAt: Date.now() + 5 * 60 * 1000,
    attempts: 0,
  });
};

// Validate an OTP
const validateOTP = (key, submittedOTP) => {
  const storedOTP = otpStore.get(key);

  if (!storedOTP) {
    return {
      valid: false,
      status: 400,
      message: "OTP not found. Please request a new OTP.",
    };
  }

  if (Date.now() > storedOTP.expiresAt) {
    otpStore.delete(key);

    return {
      valid: false,
      status: 400,
      message: "OTP expired. Please request a new OTP.",
    };
  }

  if (storedOTP.attempts >= 5) {
    otpStore.delete(key);

    return {
      valid: false,
      status: 429,
      message: "Too many attempts. Please request a new OTP.",
    };
  }

  if (storedOTP.otp !== String(submittedOTP).trim()) {
    storedOTP.attempts += 1;

    return {
      valid: false,
      status: 400,
      message: "Invalid OTP.",
    };
  }

  return { valid: true };
};

// SEND LOGIN OTP
export const sendLoginOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!/^[6-9]\d{9}$/.test(phone || "")) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number.",
      });
    }

    const existingUser = await User.findOne({ phone });

    if (existingUser && existingUser.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "OTP login is available for customer accounts only.",
      });
    }

    if (existingUser && existingUser.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    const otp = generateOTP();
    const key = getOTPKey("login", phone);

    saveOTP(key, otp);

    // DEVELOPMENT ONLY
    if (process.env.NODE_ENV !== "production") {
      console.log(`Login OTP for ${phone}: ${otp}`);
    }

    return res.status(200).json({
      success: true,
      message: "OTP generated successfully.",
      ...(process.env.NODE_ENV !== "production" && {
        testOTP: otp,
      }),
    });
  } catch (error) {
    console.error("Send login OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate OTP.",
    });
  }
};

// VERIFY LOGIN OTP
export const verifyLoginOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!/^[6-9]\d{9}$/.test(phone || "") || !otp) {
      return res.status(400).json({
        success: false,
        message: "Phone number and OTP are required.",
      });
    }

    const key = getOTPKey("login", phone);
    const result = validateOTP(key, otp);

    if (!result.valid) {
      return res.status(result.status).json({
        success: false,
        message: result.message,
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Authentication is not configured.",
      });
    }

    const user = await User.findOne({ phone });

    // EXISTING CUSTOMER
    if (user) {
      if (user.role !== "customer") {
        otpStore.delete(key);

        return res.status(403).json({
          success: false,
          message: "OTP login is available for customer accounts only.",
        });
      }

      if (user.status !== "Active") {
        otpStore.delete(key);

        return res.status(403).json({
          success: false,
          message: "Your account is inactive.",
        });
      }

      const token = jwt.sign(
        {
          userId: user._id.toString(),
          role: user.role,
          email: user.email,
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      otpStore.delete(key);

      const publicUser = {
        id: user._id,
        fullName: user.fullName,
        phone: user.phone,
        alternatePhone: user.alternatePhone || "",
        email: user.email || "",
        dateOfBirth: user.dateOfBirth || null,
        profilePhoto: user.profilePhoto || "",
        addresses: user.addresses || [],
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };

      return res.status(200).json({
        success: true,
        isNewUser: false,
        message: "OTP login successful.",
        token,
        user: publicUser,
      });
    }

    // NEW CUSTOMER: Do not create account yet.
    const profileToken = jwt.sign(
      {
        phone,
        purpose: "complete-customer-profile",
      },
      process.env.JWT_SECRET,
      { expiresIn: "10m" }
    );

    otpStore.delete(key);

    return res.status(200).json({
      success: true,
      isNewUser: true,
      message: "Phone verified. Please complete your profile.",
      profileToken,
      phone,
    });
  } catch (error) {
    console.error("Verify login OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed.",
    });
  }
};

// SEND ACCOUNT DELETION OTP
export const sendDeleteAccountOTP = async (req, res) => {
  try {
    const user = await User.findById(req.customer.userId).select(
      "_id phone role status"
    );

    if (!user || user.role !== "customer") {
      return res.status(404).json({
        success: false,
        message: "Customer account not found.",
      });
    }

    if (user.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    const otp = generateOTP();
    const key = getOTPKey(
      "delete-account",
      user.phone,
      user._id.toString()
    );

    saveOTP(key, otp);

    // DEVELOPMENT ONLY
    if (process.env.NODE_ENV !== "production") {
      console.log(`Account deletion OTP for ${user.phone}: ${otp}`);
    }

    // TODO: Send OTP to user's registered phone using your SMS provider.

    return res.status(200).json({
      success: true,
      message: "Account deletion OTP generated successfully.",
      phone: user.phone,
      ...(process.env.NODE_ENV !== "production" && {
        testOTP: otp,
      }),
    });
  } catch (error) {
    console.error("Send deletion OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send account deletion OTP.",
    });
  }
};

// VERIFY ACCOUNT DELETION OTP
export const verifyDeleteAccountOTP = async (req, res) => {
  try {
    const { otp } = req.body;

    if (!otp) {
      return res.status(400).json({
        success: false,
        message: "Please enter the OTP.",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Authentication is not configured.",
      });
    }

    const user = await User.findById(req.customer.userId).select(
      "_id phone role status"
    );

    if (!user || user.role !== "customer" || user.status !== "Active") {
      return res.status(404).json({
        success: false,
        message: "Active customer account not found.",
      });
    }

    const key = getOTPKey(
      "delete-account",
      user.phone,
      user._id.toString()
    );

    const result = validateOTP(key, otp);

    if (!result.valid) {
      return res.status(result.status).json({
        success: false,
        message: result.message,
      });
    }

    // Consume OTP so it cannot be reused
    otpStore.delete(key);

    // Short-lived token proving recent OTP verification
    const deletionToken = jwt.sign(
      {
        userId: user._id.toString(),
        purpose: "delete-account",
      },
      process.env.JWT_SECRET,
      { expiresIn: "5m" }
    );

    return res.status(200).json({
      success: true,
      message: "OTP verified. You can now confirm account deletion.",
      deletionToken,
    });
  } catch (error) {
    console.error("Verify deletion OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Account deletion OTP verification failed.",
    });
  }
};
