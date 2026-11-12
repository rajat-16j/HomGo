
import express from "express";
import { adminLogin } from "../controllers/adminController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public endpoint
router.post("/login", adminLogin);

// Protect admin-only endpoints registered below this line
router.use(requireAdmin);

export default router;
