
import express from "express";

import {
    getServices,
    createService,
    getServiceById,
    updateService,
    deleteService
} from "../controllers/servicesController.js";

import { requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// PUBLIC SERVICE ROUTES
// ==========================================

// GET ALL SERVICES
// GET /api/services
router.get("/", getServices);

// GET SERVICE BY ID
// GET /api/services/:id
router.get("/:id", getServiceById);

// ==========================================
// ADMIN-ONLY SERVICE MANAGEMENT
// ==========================================

// CREATE SERVICE
// POST /api/services
router.post("/", requireAdmin, createService);

// UPDATE SERVICE
// PUT /api/services/:id
router.put("/:id", requireAdmin, updateService);

// DELETE SERVICE
// DELETE /api/services/:id
router.delete("/:id", requireAdmin, deleteService);

export default router;
