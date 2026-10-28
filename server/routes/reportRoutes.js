
import express from "express";
import { getReports } from "../controllers/reportController.js";
import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", requireAdmin, getReports);

export default router;
