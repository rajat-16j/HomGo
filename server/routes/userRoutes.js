
import express from "express";

import {
  registerUser,
  loginUser,
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
  updateMyAddresses,
  deleteMyAccount,
} from "../controllers/userController.js";

import {
  sendLoginOTP,
  verifyLoginOTP,
  sendDeleteAccountOTP,
  verifyDeleteAccountOTP,
} from "../controllers/otpController.js";

import {
  completeCustomerProfile,
} from "../controllers/completeProfileController.js";

import { getAllUsers } from "../controllers/adminUsersController.js";

import {
  requireCustomer,
  requireAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// REGISTRATION AND LOGIN
// ==========================================

router.post("/register", registerUser);
router.post("/login", loginUser);

// ==========================================
// OTP LOGIN
// ==========================================

router.post("/send-otp", sendLoginOTP);
router.post("/verify-otp", verifyLoginOTP);

// ==========================================
// COMPLETE CUSTOMER PROFILE
// ==========================================

router.post("/complete-profile", completeCustomerProfile);

// ==========================================
// ADMIN ROUTES
// ==========================================

router.get("/admin/all", requireAdmin, getAllUsers);

// ==========================================
// CUSTOMER PROFILE
// ==========================================

router.get("/me", requireCustomer, getMyProfile);
router.patch("/me", requireCustomer, updateMyProfile);
router.patch("/me/password", requireCustomer, changeMyPassword);
router.put("/me/addresses", requireCustomer, updateMyAddresses);

// ==========================================
// ACCOUNT DELETION OTP
// ==========================================

router.post(
  "/me/delete/send-otp",
  requireCustomer,
  sendDeleteAccountOTP
);

router.post(
  "/me/delete/verify-otp",
  requireCustomer,
  verifyDeleteAccountOTP
);

// ==========================================
// DELETE CUSTOMER ACCOUNT
// ==========================================

router.delete("/me", requireCustomer, deleteMyAccount);

export default router;
