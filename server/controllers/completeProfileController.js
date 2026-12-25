
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// COMPLETE NEW CUSTOMER PROFILE
export const completeCustomerProfile = async (req, res) => {
  try {
    const { fullName, email } = req.body;

    // Get the temporary verification token
    const profileToken = req.headers.authorization?.split(" ")[1];

    if (!profileToken) {
      return res.status(401).json({
        success: false,
        message: "Verification token is required.",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Authentication is not configured.",
      });
    }

    // Validate the temporary token
    let decoded;

    try {
      decoded = jwt.verify(profileToken, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Verification expired. Please login again.",
      });
    }

    // Ensure this token is specifically for profile completion
    if (decoded.purpose !== "complete-customer-profile" || !decoded.phone) {
      return res.status(401).json({
        success: false,
        message: "Invalid profile verification token.",
      });
    }

    // Validate name
    if (
      typeof fullName !== "string" ||
      fullName.trim().length < 3 ||
      fullName.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Full name must contain 3 to 100 characters.",
      });
    }

    // Validate optional email
    const normalizedEmail =
      typeof email === "string" && email.trim()
        ? email.trim().toLowerCase()
        : undefined;

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address.",
      });
    }

    // Prevent duplicate customer creation
    const existingPhone = await User.findOne({ phone: decoded.phone });

    if (existingPhone) {
      return res.status(409).json({
        success: false,
        message: "An account already exists for this phone number. Please login.",
      });
    }

    // Check email uniqueness when email is provided
    if (normalizedEmail) {
      const existingEmail = await User.findOne({ email: normalizedEmail });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "This email address is already registered.",
        });
      }
    }

    // Create the new customer
    const userData = {
      fullName: fullName.trim(),
      phone: decoded.phone,
      role: "customer",
      status: "Active",
    };

    if (normalizedEmail) {
      userData.email = normalizedEmail;
    }

    const user = await User.create(userData);

    // Generate the customer authentication token
    const token = jwt.sign(
      {
        userId: user._id.toString(),
        role: user.role,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    // Public user data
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

    return res.status(201).json({
      success: true,
      message: "Profile completed successfully.",
      token,
      user: publicUser,
    });

  } catch (error) {
    console.error("Complete profile error:", error);

    // Handle MongoDB duplicate key error
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This phone number or email is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to complete profile.",
    });
  }
};
