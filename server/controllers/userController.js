
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User from "../models/User.js";
<<<<<<< HEAD
import Booking from "../models/Booking.js";
=======
>>>>>>> origin/main

// ==========================================
// HELPER: PUBLIC USER DATA
// Never return the password hash.
// ==========================================

const publicUser = (user) => ({
    id: user._id,
    fullName: user.fullName,
    phone: user.phone,
    alternatePhone: user.alternatePhone || "",
    email: user.email,
    dateOfBirth: user.dateOfBirth || null,
    profilePhoto: user.profilePhoto || "",
    addresses: user.addresses || [],
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
});


// ==========================================
// REGISTER CUSTOMER
// ==========================================

export const registerUser = async (req, res) => {
    try {
        const {
            fullName,
            phone,
            email,
            password
        } = req.body;

        if (
            !fullName?.trim() ||
            !phone ||
            !email?.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Full name, phone, email and password are required."
            });
        }

        if (fullName.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message:
                    "Full name must contain at least 3 characters."
            });
        }

        if (!/^[6-9]\d{9}$/.test(phone)) {
            return res.status(400).json({
                success: false,
                message:
                    "Enter a valid 10-digit Indian phone number."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message:
                    "Password must be at least 6 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            $or: [
                { email: normalizedEmail },
                { phone }
            ]
        });

        if (existingUser) {
            if (existingUser.email === normalizedEmail) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already registered."
                });
            }

            if (existingUser.phone === phone) {
                return res.status(409).json({
                    success: false,
                    message: "Phone number is already registered."
                });
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            fullName: fullName.trim(),
            phone,
            email: normalizedEmail,
            password: hashedPassword,
            role: "customer",
            status: "Active"
        });

        return res.status(201).json({
            success: true,
            message: "Customer registered successfully.",
            user: publicUser(user)
        });

    } catch (error) {
        console.error("Register user error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email or phone number is already registered."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to register customer."
        });
    }
};


// ==========================================
// CUSTOMER LOGIN
// ==========================================

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Authentication is not configured."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

<<<<<<< HEAD
        if (user.role !== "customer") {
            return res.status(403).json({
                success: false,
                message: "Customer login only."
            });
        }

=======
>>>>>>> origin/main
        if (user.status !== "Active") {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive."
            });
        }

        const token = jwt.sign(
            {
                userId: user._id.toString(),
                role: user.role,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Customer login successful.",
            token,
            user: publicUser(user)
        });

    } catch (error) {
        console.error("Login user error:", error);

        return res.status(500).json({
            success: false,
            message: "Customer login failed."
        });
    }
};


// ==========================================
// GET LOGGED-IN CUSTOMER PROFILE
// GET /api/users/me
// ==========================================

export const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.customer.userId);

        if (!user || user.role !== "customer") {
            return res.status(404).json({
                success: false,
                message: "Customer account not found."
            });
        }

        return res.status(200).json({
            success: true,
            user: publicUser(user)
        });

    } catch (error) {
        console.error("Get profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load your profile."
        });
    }
};


// ==========================================
// UPDATE CUSTOMER PROFILE
// PATCH /api/users/me
// ==========================================

export const updateMyProfile = async (req, res) => {
    try {
        const {
            fullName,
            email,
            phone,
            alternatePhone,
            dateOfBirth,
            profilePhoto
        } = req.body;

        const updates = {};

        // Full name
        if (fullName !== undefined) {
            if (
                typeof fullName !== "string" ||
                fullName.trim().length < 3 ||
                fullName.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Enter a valid full name."
                });
            }

            updates.fullName = fullName.trim();
        }

        // Email
        if (email !== undefined) {
            if (
                typeof email !== "string" ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Enter a valid email address."
                });
            }

            updates.email = email.trim().toLowerCase();
        }

        // Primary phone
        if (phone !== undefined) {
            if (
                typeof phone !== "string" ||
                !/^[6-9]\d{9}$/.test(phone)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Enter a valid 10-digit primary phone number."
                });
            }

            updates.phone = phone;
        }

        // Alternate phone
        if (alternatePhone !== undefined) {
            if (
                typeof alternatePhone !== "string" ||
                (
                    alternatePhone !== "" &&
                    !/^[6-9]\d{9}$/.test(alternatePhone)
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Enter a valid 10-digit alternate phone number."
                });
            }

            updates.alternatePhone = alternatePhone;
        }

        // Date of birth
        if (dateOfBirth !== undefined) {
            if (dateOfBirth === "") {
                updates.dateOfBirth = null;
            } else {
                const dob = new Date(dateOfBirth);

                if (
                    Number.isNaN(dob.getTime()) ||
                    dob > new Date()
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Enter a valid date of birth."
                    });
                }

                updates.dateOfBirth = dob;
            }
        }

        // Profile photo
        if (profilePhoto !== undefined) {
            if (profilePhoto === "") {
                updates.profilePhoto = "";
            } else {
                const validImage =
                    typeof profilePhoto === "string" &&
                    /^data:image\/(jpeg|jpg|png|webp);base64,/.test(
                        profilePhoto
                    );

                if (!validImage) {
                    return res.status(400).json({
                        success: false,
                        message: "Upload a valid JPG, PNG or WebP image."
                    });
                }

<<<<<<< HEAD
=======
                // Allow some room for Base64 encoding overhead.
>>>>>>> origin/main
                if (profilePhoto.length > 2_800_000) {
                    return res.status(400).json({
                        success: false,
                        message: "Profile photo must be smaller than 2 MB."
                    });
                }

                updates.profilePhoto = profilePhoto;
            }
        }

        const user = await User.findById(req.customer.userId);

        if (!user || user.role !== "customer") {
            return res.status(404).json({
                success: false,
                message: "Customer account not found."
            });
        }

        // Check email uniqueness.
        if (updates.email && updates.email !== user.email) {
            const existingEmail = await User.findOne({
                email: updates.email,
                _id: { $ne: user._id }
            });

            if (existingEmail) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already registered."
                });
            }
        }

        // Check primary phone uniqueness.
        if (updates.phone && updates.phone !== user.phone) {
            const existingPhone = await User.findOne({
                phone: updates.phone,
                _id: { $ne: user._id }
            });

            if (existingPhone) {
                return res.status(409).json({
                    success: false,
                    message: "Phone number is already registered."
                });
            }
        }

        Object.assign(user, updates);

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user: publicUser(user)
        });

    } catch (error) {
        console.error("Update profile error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "That email or phone number is already registered."
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "Some profile details are invalid."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update your profile."
        });
    }
};


// ==========================================
// CHANGE CUSTOMER PASSWORD
// PATCH /api/users/me/password
// ==========================================

export const changeMyPassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        if (
            !currentPassword ||
            !newPassword ||
            !confirmPassword
        ) {
            return res.status(400).json({
                success: false,
                message: "Complete all password fields."
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters."
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New passwords do not match."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "Choose a password different from your current one."
            });
        }

        const user = await User.findById(
            req.customer.userId
        ).select("+password");

        if (!user || user.role !== "customer") {
            return res.status(404).json({
                success: false,
                message: "Customer account not found."
            });
        }

        const passwordMatches = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!passwordMatches) {
            return res.status(400).json({
                success: false,
                message: "Your current password is incorrect."
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully."
        });

    } catch (error) {
        console.error("Change password error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to change password."
        });
    }
};


// ==========================================
// UPDATE CUSTOMER ADDRESS BOOK
// PUT /api/users/me/addresses
// ==========================================

export const updateMyAddresses = async (req, res) => {
    try {
        const { addresses } = req.body;

        if (!Array.isArray(addresses) || addresses.length > 30) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid list of up to 30 addresses."
            });
        }

        const user = await User.findById(req.customer.userId);

        if (!user || user.role !== "customer") {
            return res.status(404).json({
                success: false,
                message: "Customer account not found."
            });
        }

        // Validate each address before changing the database.
        for (const address of addresses) {
            if (
                !address.houseNumber?.trim() ||
                !address.street?.trim() ||
                !address.city?.trim() ||
                !address.state?.trim() ||
                !/^\d{6}$/.test(String(address.pinCode || "").trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Each address needs a house number, street, city, state and valid 6-digit PIN code."
                });
            }

            if (
                address.phone &&
                !/^[6-9]\d{9}$/.test(address.phone)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "An address contains an invalid phone number."
                });
            }
        }

        if (addresses.length > 0) {
            const defaultCount = addresses.filter(
                (address) => address.isDefault === true
            ).length;

            if (defaultCount !== 1) {
                return res.status(400).json({
                    success: false,
                    message: "Choose exactly one default address."
                });
            }
        }

        user.addresses = addresses.map((address) => ({
            ...(address._id &&
            mongoose.Types.ObjectId.isValid(address._id)
                ? { _id: address._id }
                : {}),

            label: ["Home", "Work", "Other"].includes(address.label)
                ? address.label
                : "Other",

            recipientName: String(address.recipientName || "").trim(),
            phone: String(address.phone || "").trim(),
            houseNumber: String(address.houseNumber || "").trim(),
            street: String(address.street || "").trim(),
            landmark: String(address.landmark || "").trim(),
            city: String(address.city || "").trim(),
            state: String(address.state || "").trim(),
            pinCode: String(address.pinCode || "").trim(),
            isDefault: Boolean(address.isDefault)
        }));

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Addresses saved successfully.",
            addresses: user.addresses
        });

    } catch (error) {
        console.error("Update addresses error:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: "One or more addresses are invalid."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to save addresses."
        });
    }
};
<<<<<<< HEAD


// ==========================================
// DELETE CUSTOMER ACCOUNT
// DELETE /api/users/me
// Requires verified deletion OTP token
// ==========================================

export const deleteMyAccount = async (req, res) => {
    try {
        const { deletionToken, confirmation } = req.body;

        // Step 1: Require explicit confirmation
        if (confirmation !== "DELETE MY ACCOUNT") {
            return res.status(400).json({
                success: false,
                message: "Please confirm account deletion."
            });
        }

        // Step 2: Require OTP verification token
        if (!deletionToken) {
            return res.status(401).json({
                success: false,
                message:
                    "Please verify your phone number before deleting your account."
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "Authentication is not configured."
            });
        }

        // Step 3: Verify deletion token
        let decoded;

        try {
            decoded = jwt.verify(
                deletionToken,
                process.env.JWT_SECRET
            );
        } catch (error) {
            return res.status(401).json({
                success: false,
                message:
                    "Deletion verification expired. Please verify again."
            });
        }

        // Step 4: Ensure token belongs to the logged-in customer
        if (
            decoded.purpose !== "delete-account" ||
            decoded.userId !== String(req.customer.userId)
        ) {
            return res.status(403).json({
                success: false,
                message: "Invalid account deletion authorization."
            });
        }

        // Step 5: Find the customer
        const user = await User.findById(req.customer.userId);

        if (!user || user.role !== "customer") {
            return res.status(404).json({
                success: false,
                message: "Customer account not found."
            });
        }

        // Step 6: Unlink customer from booking records.
        // Booking records are preserved for business records.
        await Booking.updateMany(
            { userId: user._id },
            {
                $set: {
                    userId: null
                }
            }
        );

        // Step 7: Delete customer account
        await User.deleteOne({
            _id: user._id,
            role: "customer"
        });

        return res.status(200).json({
            success: true,
            message: "Your HomGo account has been deleted successfully."
        });

    } catch (error) {
        console.error("Delete customer account error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete your account. Please try again."
        });
    }
};
=======
>>>>>>> origin/main
