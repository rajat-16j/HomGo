import Service from "../models/Service.js";

// ==========================================
// GET ALL SERVICES
// GET /api/services
// ==========================================

export const getServices = async (req, res) => {
    try {
        const services = await Service.find();

        res.status(200).json({
            success: true,
            count: services.length,
            services
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch services",
            error: error.message
        });
    }
};


// ==========================================
// CREATE SERVICE
// POST /api/services
// ==========================================

export const createService = async (req, res) => {
    try {
        const { name, description, price, unit } = req.body;

        if (!name || !description) {
            return res.status(400).json({
                success: false,
                message: "Name and description are required"
            });
        }

        const service = await Service.create({
            name,
            description,
            price,
            unit
        });

        res.status(201).json({
            success: true,
            message: "Service created successfully",
            service
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create service",
            error: error.message
        });
    }
};


// ==========================================
// GET SERVICE BY ID
// GET /api/services/:id
// ==========================================

export const getServiceById = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found"
            });
        }

        res.status(200).json({
            success: true,
            service
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch service",
            error: error.message
        });
    }
};


// ==========================================
// UPDATE SERVICE
// PUT /api/services/:id
// ==========================================

export const updateService = async (req, res) => {
    try {
        const { name, description, price, unit } = req.body;

        const service = await Service.findByIdAndUpdate(
            req.params.id,
            {
                name,
                description,
                price,
                unit
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Service updated successfully",
            service
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update service",
            error: error.message
        });
    }
};


// ==========================================
// DELETE SERVICE
// DELETE /api/services/:id
// ==========================================

export const deleteService = async (req, res) => {
    try {
        const service = await Service.findByIdAndDelete(req.params.id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Service deleted successfully",
            service
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete service",
            error: error.message
        });
    }
};