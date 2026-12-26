
import express from "express";

import {
  registerUser,
  loginUser,
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
  updateMyAddresses,
<<<<<<< HEAD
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

=======
} from "../controllers/userController.js";

import { getAllUsers } from "../controllers/adminUsersController.js";
>>>>>>> origin/main
import {
  requireCustomer,
  requireAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

<<<<<<< HEAD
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
=======
router.post("/register", registerUser);
router.post("/login", loginUser);

// Admin: list registered customer accounts
router.get("/admin/all", requireAdmin, getAllUsers);

// Customer's own profile and account management
>>>>>>> origin/main
router.get("/me", requireCustomer, getMyProfile);
router.patch("/me", requireCustomer, updateMyProfile);
router.patch("/me/password", requireCustomer, changeMyPassword);
router.put("/me/addresses", requireCustomer, updateMyAddresses);

<<<<<<< HEAD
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

=======
>>>>>>> origin/main
export default router;
