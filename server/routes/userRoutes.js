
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

// Registration and Password Login
router.post("/register", registerUser);
router.post("/login", loginUser);

// OTP Login
router.post("/send-otp", sendLoginOTP);
router.post("/verify-otp", verifyLoginOTP);

// Complete Customer Profile
router.post("/complete-profile", completeCustomerProfile);

// Admin
router.get("/admin/all", requireAdmin, getAllUsers);

// Customer Profile
router.get("/me", requireCustomer, getMyProfile);
router.patch("/me", requireCustomer, updateMyProfile);
router.patch("/me/password", requireCustomer, changeMyPassword);
router.put("/me/addresses", requireCustomer, updateMyAddresses);

// Account Deletion OTP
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

// Delete Customer Account
router.delete("/me", requireCustomer, deleteMyAccount);

export default router;
