
import Painter from "../models/Painter.js";
import Booking from "../models/Booking.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ==========================================
// HELPER: COUNT ACTIVE JOBS
// ==========================================

const getActiveJobs = async (painterId) => {
    return Booking.countDocuments({
        painterId,
        bookingStatus: {
            $nin: ["Completed", "Cancelled"],
        },
    });
};

// ==========================================
// HELPER: FORMAT PAINTER RESPONSE
// ==========================================

const formatPainter = (painter, activeJobs = 0) => {
    const data = painter.toObject
        ? painter.toObject()
        : { ...painter };

    // Never expose password hashes.
    delete data.password;

    return {
        ...data,
        activeJobs,
        maxJobs: 5,
        availableSlots: Math.max(5 - activeJobs, 0),
        isAvailable:
            data.status === "Active" &&
            data.approvalStatus !== "Rejected" &&
            activeJobs < 5,
    };
};

// ==========================================
// HELPER: EMAIL NORMALIZATION
// ==========================================

const normalizeEmail = (email) =>
    typeof email === "string" ? email.trim().toLowerCase() : "";

// ==========================================
// GET ALL PAINTERS
// ==========================================

export const getPainters = async (req, res) => {
    try {
        const painters = await Painter.find().sort({ createdAt: -1 });

        const paintersWithJobs = await Promise.all(
            painters.map(async (painter) => {
                const activeJobs = await getActiveJobs(painter._id);
                return formatPainter(painter, activeJobs);
            })
        );

        return res.status(200).json({
            success: true,
            count: paintersWithJobs.length,
            painters: paintersWithJobs,
        });
    } catch (error) {
        console.error("Get painters error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch painters",
        });
    }
};

// ==========================================
// GET PAINTER BY ID
// ==========================================

export const getPainterById = async (req, res) => {
    try {
        const painter = await Painter.findById(req.params.id);

        if (!painter) {
            return res.status(404).json({
                success: false,
                message: "Painter not found",
            });
        }

        const activeJobs = await getActiveJobs(painter._id);

        return res.status(200).json({
            success: true,
            painter: formatPainter(painter, activeJobs),
        });
    } catch (error) {
        console.error("Get painter error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid painter ID",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to fetch painter",
        });
    }
};

// ==========================================
// ADMIN: CREATE PAINTER
// Existing fields still work.
// Email and password enable painter login.
// ==========================================

export const createPainter = async (req, res) => {
    try {
        const {
            name,
            phone,
            email,
            password,
            address,
            specialization,
            availability,
            status,
        } = req.body;

        if (!name?.trim() || !phone?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name and phone are required",
            });
        }

        const normalizedEmail = normalizeEmail(email);

        if ((normalizedEmail && !password) || (!normalizedEmail && password)) {
            return res.status(400).json({
                success: false,
                message: "Provide both email and password to enable painter login",
            });
        }

        if (normalizedEmail) {
            const existingPainter = await Painter.findOne({
                email: normalizedEmail,
            });

            if (existingPainter) {
                return res.status(409).json({
                    success: false,
                    message: "A painter with this email already exists",
                });
            }

            const existingUser = await (await import("../models/User.js"))
                .default.findOne({ email: normalizedEmail });

            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: "This email is already registered",
                });
            }
        }

        const painterData = {
            name: name.trim(),
            phone: phone.trim(),
            address: address?.trim() || "",
            status: status || "Active",
            approvalStatus: "Approved",
        };

        if (normalizedEmail) {
            if (typeof password !== "string" || password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: "Password must be at least 6 characters long",
                });
            }

            painterData.email = normalizedEmail;
            painterData.password = await bcrypt.hash(password, 12);
        }

        if (specialization !== undefined) {
            painterData.specialization = specialization;
        }

        if (availability !== undefined) {
            painterData.availability = availability;
        }

        const painter = await Painter.create(painterData);

        return res.status(201).json({
            success: true,
            message: normalizedEmail
                ? "Painter account created successfully"
                : "Painter created successfully. Add login credentials to enable sign-in.",
            painter: formatPainter(painter, 0),
        });
    } catch (error) {
        console.error("Create painter error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email or another unique field is already in use",
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create painter",
        });
    }
};

// ==========================================
// ADMIN: UPDATE PAINTER
// ==========================================

export const updatePainter = async (req, res) => {
    try {
        const painter = await Painter.findById(req.params.id);

        if (!painter) {
            return res.status(404).json({
                success: false,
                message: "Painter not found",
            });
        }

        const {
            name,
            phone,
            email,
            password,
            address,
            specialization,
            availability,
            status,
        } = req.body;

        if (name !== undefined) {
            if (typeof name !== "string" || name.trim().length < 3) {
                return res.status(400).json({
                    success: false,
                    message: "Name must contain at least 3 characters",
                });
            }
            painter.name = name.trim();
        }

        if (phone !== undefined) {
            if (typeof phone !== "string" || !/^[6-9]\d{9}$/.test(phone.trim())) {
                return res.status(400).json({
                    success: false,
                    message: "Enter a valid 10-digit Indian phone number",
                });
            }
            painter.phone = phone.trim();
        }

        if (email !== undefined) {
            const normalizedEmail = normalizeEmail(email);

            if (normalizedEmail) {
                const existingPainter = await Painter.findOne({
                    email: normalizedEmail,
                    _id: { $ne: painter._id },
                });

                if (existingPainter) {
                    return res.status(409).json({
                        success: false,
                        message: "A painter with this email already exists",
                    });
                }

                const User = (await import("../models/User.js")).default;
                const existingUser = await User.findOne({
                    email: normalizedEmail,
                });

                if (existingUser) {
                    return res.status(409).json({
                        success: false,
                        message: "This email is already registered",
                    });
                }

                painter.email = normalizedEmail;
            } else {
                painter.email = undefined;
            }
        }

        if (password !== undefined && password !== "") {
            if (typeof password !== "string" || password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: "Password must be at least 6 characters long",
                });
            }

            painter.password = await bcrypt.hash(password, 12);
        }

        if (address !== undefined) {
            painter.address = String(address).trim();
        }

        if (specialization !== undefined) {
            painter.specialization = specialization;
        }

        if (availability !== undefined) {
            painter.availability = availability;
        }

        if (status !== undefined) {
            if (!["Active", "Inactive"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Status must be Active or Inactive",
                });
            }
            painter.status = status;
        }

        await painter.save();

        const activeJobs = await getActiveJobs(painter._id);

        return res.status(200).json({
            success: true,
            message: "Painter updated successfully",
            painter: formatPainter(painter, activeJobs),
        });
    } catch (error) {
        console.error("Update painter error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email or another unique field is already in use",
            });
        }

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid painter ID",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update painter",
        });
    }
};

// ==========================================
// ADMIN: DELETE PAINTER
// ==========================================

export const deletePainter = async (req, res) => {
    try {
        const painter = await Painter.findById(req.params.id);

        if (!painter) {
            return res.status(404).json({
                success: false,
                message: "Painter not found",
            });
        }

        const activeJobs = await getActiveJobs(painter._id);

        if (activeJobs > 0) {
            return res.status(400).json({
                success: false,
                message:
                    "Painter cannot be removed while active jobs are assigned",
            });
        }

        await Painter.findByIdAndDelete(painter._id);

        return res.status(200).json({
            success: true,
            message: "Painter deleted successfully",
        });
    } catch (error) {
        console.error("Delete painter error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete painter",
        });
    }
};

// ==========================================
// PAINTER: SELF-REGISTRATION
// New accounts must be approved by admin.
// ==========================================

export const registerPainter = async (req, res) => {
    try {
        const { name, phone, email, password, address, specialization } =
            req.body;

        const normalizedEmail = normalizeEmail(email);

        if (
            !name?.trim() ||
            !phone?.trim() ||
            !normalizedEmail ||
            !password ||
            !address?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, phone, email, password, and address are required",
            });
        }

        if (name.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "Name must contain at least 3 characters",
            });
        }

        if (!/^[6-9]\d{9}$/.test(phone.trim())) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit Indian phone number",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long",
            });
        }

        const User = (await import("../models/User.js")).default;

        const [existingPainter, existingUser] = await Promise.all([
            Painter.findOne({ email: normalizedEmail }),
            User.findOne({ email: normalizedEmail }),
        ]);

        if (existingPainter || existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered",
            });
        }

        const existingPhone = await Painter.findOne({
            phone: phone.trim(),
        });

        if (existingPhone) {
            return res.status(409).json({
                success: false,
                message: "This phone number is already registered to a painter",
            });
        }

        const painter = await Painter.create({
            name: name.trim(),
            phone: phone.trim(),
            email: normalizedEmail,
            password: await bcrypt.hash(password, 12),
            address: address.trim(),
            specialization: specialization || "",
            status: "Active",
            approvalStatus: "Pending",
        });

        return res.status(201).json({
            success: true,
            message:
                "Registration submitted. You can log in after admin approval.",
            painter: formatPainter(painter, 0),
        });
    } catch (error) {
        console.error("Painter registration error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered",
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Painter registration failed",
        });
    }
};

// ==========================================
// PAINTER: LOGIN
// ==========================================

export const painterLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const painter = await Painter.findOne({
            email: normalizedEmail,
        }).select("+password");

        if (!painter || !painter.password) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            painter.password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        if (painter.approvalStatus !== "Approved") {
            return res.status(403).json({
                success: false,
                message:
                    painter.approvalStatus === "Rejected"
                        ? "Your painter registration was rejected. Contact the admin."
                        : "Your account is awaiting admin approval.",
                approvalStatus: painter.approvalStatus,
            });
        }

        if (painter.status !== "Active") {
            return res.status(403).json({
                success: false,
                message: "Your painter account is inactive",
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured");
            return res.status(500).json({
                success: false,
                message: "Authentication is not configured",
            });
        }

        const token = jwt.sign(
            {
                painterId: painter._id.toString(),
                role: "painter",
                email: painter.email,
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
        );

        return res.status(200).json({
            success: true,
            message: "Painter login successful",
            token,
            painter: {
                id: painter._id,
                name: painter.name,
                phone: painter.phone,
                email: painter.email,
                address: painter.address,
                role: "painter",
                status: painter.status,
                approvalStatus: painter.approvalStatus,
            },
        });
    } catch (error) {
        console.error("Painter login error:", error);

        return res.status(500).json({
            success: false,
            message: "Painter login failed",
        });
    }
};

// ==========================================
// ADMIN: APPROVE OR REJECT PAINTER
// ==========================================

export const updatePainterApproval = async (req, res) => {
    try {
        const { approvalStatus } = req.body;

        if (!["Approved", "Rejected", "Pending"].includes(approvalStatus)) {
            return res.status(400).json({
                success: false,
                message:
                    "Approval status must be Approved, Rejected, or Pending",
            });
        }

        const painter = await Painter.findByIdAndUpdate(
            req.params.id,
            { approvalStatus },
            { new: true, runValidators: true }
        );

        if (!painter) {
            return res.status(404).json({
                success: false,
                message: "Painter not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: `Painter ${approvalStatus.toLowerCase()} successfully`,
            painter: formatPainter(
                painter,
                await getActiveJobs(painter._id)
            ),
        });
    } catch (error) {
        console.error("Painter approval error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid painter ID",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update painter approval",
        });
    }
};

// ==========================================
// PAINTER: GET MY ASSIGNED BOOKINGS
// Requires a verified painter token.
// ==========================================

export const getMyAssignedBookings = async (req, res) => {
    try {
        const painterId = req.painter?.painterId || req.painter?._id;

        if (!painterId) {
            return res.status(401).json({
                success: false,
                message: "Painter authentication required",
            });
        }

        const bookings = await Booking.find({ painterId })
            .populate("serviceId")
            .populate("userId", "fullName phone email")
            .populate("painterId", "name phone email address")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings,
        });
    } catch (error) {
        console.error("Get assigned bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch assigned bookings",
        });
    }
};
