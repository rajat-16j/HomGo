
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import servicesRoutes from "./routes/servicesRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import painterRoutes from "./routes/painterRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";
import enquiryRoutes from "./routes/enquiryRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

import connectDB from "./config/db.js";

dotenv.config();

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());

// Allow profile photo Base64 data URLs in JSON requests.
app.use(express.json({ limit: "10mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

// ==========================================
// DATABASE
// ==========================================

connectDB();

// ==========================================
// API ROUTES
// ==========================================

app.use("/api/services", servicesRoutes);

app.use("/api/bookings", bookingRoutes);

app.use("/api/painters", painterRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/users", userRoutes);

app.use("/api/notifications", notificationRoutes);

app.use("/api/support", supportRoutes);

app.use("/api/payments", paymentRoutes);

app.use("/api/reports", reportRoutes);

// Enquiry routes
app.use("/api/enquiries", enquiryRoutes);

// ==========================================
// TEST ROUTE
// ==========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "HomGo backend is running successfully",
  });
});

// ==========================================
// SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`HomGo backend running on port ${PORT}`);
});
