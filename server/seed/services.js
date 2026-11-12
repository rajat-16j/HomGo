import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Service from "../models/Service.js";

dotenv.config();

const services = [
    {
        name: "Interior Painting",
        description: "Professional interior painting for homes and rooms.",
        price: 8,
        unit: "sq.ft"
    },
    {
        name: "Exterior Painting",
        description: "Durable exterior painting for a fresh and long-lasting finish.",
        price: 8,
        unit: "sq.ft"
    },
    {
        name: "Texture Painting",
        description: "Premium wall textures to give your home a stylish look.",
        price: 25,
        unit: "sq.ft"
    },
    {
        name: "Waterproofing",
        description: "Professional waterproofing solutions for walls, roofs and terraces.",
        price: null,
        unit: "sq.ft"
    }
];

const seedServices = async () => {
    try {
        await connectDB();

        await Service.deleteMany();

        await Service.insertMany(services);

        console.log("Services inserted successfully");

        await mongoose.disconnect();

        process.exit(0);

    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exit(1);
    }
};

seedServices();