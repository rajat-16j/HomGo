
import express from "express";

import {
  registerUser,
  loginUser,
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
  updateMyAddresses,
} from "../controllers/userController.js";

import { getAllUsers } from "../controllers/adminUsersController.js";
import {
  requireCustomer,
  requireAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

// Admin: list registered customer accounts
router.get("/admin/all", requireAdmin, getAllUsers);

// Customer's own profile and account management
router.get("/me", requireCustomer, getMyProfile);
router.patch("/me", requireCustomer, updateMyProfile);
router.patch("/me/password", requireCustomer, changeMyPassword);
router.put("/me/addresses", requireCustomer, updateMyAddresses);

export default router;
